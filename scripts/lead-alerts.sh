#!/bin/sh
# Poll applair.in for new enquiry alerts and run ALERT_CMD for each one.
# Usage: scripts/lead-alerts.sh /path/to/alerts.env
# The env file must be mode 600 and hold LEAD_POLL_TOKEN and ALERT_CMD.
set -eu
umask 077

BASE_URL="${ALERT_BASE_URL:-${APPLAIR_URL:-https://applair.in}}"

fail() { printf 'lead-alerts: %s\n' "$1" >&2; exit 1; }

if [ -n "${ALERT_STATE_DIR:-}" ]; then
  STATE_DIR=$ALERT_STATE_DIR
elif [ -n "${XDG_STATE_HOME:-}" ]; then
  STATE_DIR="$XDG_STATE_HOME/applair-lead-alerts"
elif [ -n "${HOME:-}" ]; then
  STATE_DIR="$HOME/.local/state/applair-lead-alerts"
else
  fail "HOME is not set; set ALERT_STATE_DIR"
fi
LOCK_FILE="${ALERT_LOCK_FILE:-$STATE_DIR/lead-alerts.lock}"
STATE_FILE="${ALERT_STATE_FILE:-$STATE_DIR/failures}"

[ "$#" -eq 1 ] || fail "usage: $0 /path/to/alerts.env"
ENV_FILE=$1
[ -f "$ENV_FILE" ] && [ -r "$ENV_FILE" ] || fail "cannot read the env file"
mode=$(stat -c '%a' "$ENV_FILE" 2>/dev/null || stat -f '%Lp' "$ENV_FILE" 2>/dev/null || printf '')
[ "$mode" = "600" ] || fail "the env file must have mode 600"

case $BASE_URL in
  https://*) ;;
  http://127.0.0.1) ;;
  http://127.0.0.1:*)
    portpart=${BASE_URL#http://127.0.0.1:}
    case $portpart in ''|*[!0-9]*) fail "invalid loopback base URL" ;; esac ;;
  http://localhost) ;;
  http://localhost:*)
    portpart=${BASE_URL#http://localhost:}
    case $portpart in ''|*[!0-9]*) fail "invalid loopback base URL" ;; esac ;;
  *) fail "the base URL must use https:// (http:// only on loopback)" ;;
esac
case $BASE_URL in
  *'"'*|*\\*|*'
'*) fail "invalid base URL" ;;
esac

LEAD_POLL_TOKEN=
ALERT_CMD=
CR=$(printf '\r')
while IFS= read -r line || [ -n "$line" ]; do
  line=${line%"$CR"}
  case $line in
    ''|\#*) continue ;;
    'export '*) line=${line#'export '} ;;
  esac
  case $line in
    *=*) ;;
    *) fail "malformed line in the env file" ;;
  esac
  key=${line%%=*}
  val=${line#*=}
  case $val in
    \"*) val=${val#\"}; val=${val%\"} ;;
    \'*) val=${val#\'}; val=${val%\'} ;;
  esac
  case $key in
    LEAD_POLL_TOKEN) LEAD_POLL_TOKEN=$val ;;
    ALERT_CMD) ALERT_CMD=$val ;;
    *) ;;
  esac
done < "$ENV_FILE"

[ -n "$LEAD_POLL_TOKEN" ] || fail "LEAD_POLL_TOKEN is missing from the env file"
[ -n "$ALERT_CMD" ] || fail "ALERT_CMD is missing from the env file"
case $LEAD_POLL_TOKEN in
  *[!A-Za-z0-9._~+/=-]*) fail "LEAD_POLL_TOKEN contains unexpected characters" ;;
esac

mkdir -p "$STATE_DIR" || fail "cannot create the state directory"
chmod 700 "$STATE_DIR" || fail "cannot secure the state directory"
exec 9>"$LOCK_FILE" || fail "cannot open the lock file"
flock -n 9 || exit 0

failures=0
unavailable_sent=0
if [ -f "$STATE_FILE" ]; then
  { IFS= read -r failures || true; IFS= read -r unavailable_sent || true; } < "$STATE_FILE"
fi
case $failures in ''|*[!0-9]*) failures=0 ;; esac
case $unavailable_sent in 0|1) ;; *) unavailable_sent=0 ;; esac

save_state() {
  tmp_state="$STATE_FILE.$$"
  printf '%s\n%s\n' "$failures" "$unavailable_sent" > "$tmp_state"
  chmod 600 "$tmp_state" 2>/dev/null || true
  mv "$tmp_state" "$STATE_FILE"
}

run_alert() {
  if command -v timeout >/dev/null 2>&1; then
    timeout 20 sh -c "exec $ALERT_CMD \"\$1\"" sh "$1" </dev/null
  else
    sh -c "exec $ALERT_CMD \"\$1\"" sh "$1" </dev/null
  fi
}

record_failure() {
  failures=$((failures + 1))
  if [ "$failures" -ge 30 ] && [ "$unavailable_sent" -eq 0 ]; then
    if run_alert "AppLair: can't reach applair.in"; then
      unavailable_sent=1
    fi
  fi
  save_state || true
  exit 1
}

TMPDIR_RUN=$(mktemp -d "${TMPDIR:-/tmp}/applair-leads.XXXXXX") || fail "cannot create a temp directory"
cleanup() { rm -rf "$TMPDIR_RUN"; }
trap cleanup EXIT INT TERM

fetch_pending() {
  out=$1
  code=$(
    {
      printf 'header = "Authorization: Bearer %s"\n' "$LEAD_POLL_TOKEN"
      printf 'url = "%s/api/leads/pending"\n' "$BASE_URL"
    } | curl -sS --max-time 20 -K - -o "$out" -w '%{http_code}'
  ) || return 1
  [ "$code" = "200" ]
}

ack_lead() {
  id=$1
  body=$(printf '{"ids":["%s"]}' "$id")
  code=$(
    {
      printf 'header = "Authorization: Bearer %s"\n' "$LEAD_POLL_TOKEN"
      printf 'url = "%s/api/leads/ack"\n' "$BASE_URL"
    } | curl -sS --max-time 20 -K - -H 'content-type: application/json' --data "$body" -o /dev/null -w '%{http_code}'
  ) || return 1
  [ "$code" = "200" ]
}

pending_file="$TMPDIR_RUN/pending.json"
leads_file="$TMPDIR_RUN/leads.tsv"
: > "$leads_file"

if ! fetch_pending "$pending_file"; then
  record_failure
fi

if ! python3 - "$pending_file" > "$leads_file" <<'PY'
import json, re, sys

ID = re.compile(r"\A[2-9a-z]{12}\Z")
try:
    with open(sys.argv[1], encoding="utf-8") as fh:
        data = json.load(fh)
except Exception:
    sys.exit(2)

leads = data.get("leads") if isinstance(data, dict) else None
if not isinstance(leads, list) or len(leads) > 20:
    sys.exit(2)

for item in leads:
    if not isinstance(item, dict):
        sys.exit(2)
    lead_id = item.get("id")
    kind = item.get("kind")
    report_id = item.get("report_id")
    if not isinstance(lead_id, str) or not ID.match(lead_id):
        sys.exit(2)
    if kind == "call":
        if report_id not in (None, ""):
            sys.exit(2)
        out = f"{lead_id}\tcall\t\n"
    elif kind == "report":
        if not isinstance(report_id, str) or not ID.match(report_id):
            sys.exit(2)
        out = f"{lead_id}\treport\t{report_id}\n"
    else:
        sys.exit(2)
    sys.stdout.write(out)
PY
then
  record_failure
fi

while IFS='	' read -r id kind report_id || [ -n "$id" ]; do
  [ -n "$id" ] || continue
  case $id in
    ''|*[!2-9a-z]*) record_failure ;;
  esac
  [ "${#id}" -eq 12 ] || record_failure
  case $kind in
    call)
      message="AppLair: new call request (lead $id). Read it on your stats page."
      ;;
    report)
      case $report_id in
        ''|*[!2-9a-z]*) record_failure ;;
      esac
      [ "${#report_id}" -eq 12 ] || record_failure
      message="AppLair: someone asked for report https://applair.in/lab/r/$report_id by email (lead $id)."
      ;;
    *) record_failure ;;
  esac
  if ! run_alert "$message"; then
    record_failure
  fi
  if ! ack_lead "$id"; then
    record_failure
  fi
done < "$leads_file"

failures=0
unavailable_sent=0
save_state || true
exit 0
