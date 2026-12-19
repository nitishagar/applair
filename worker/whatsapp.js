// GET /whatsapp: redirect to WhatsApp only for a click from our own page,
// using the WHATSAPP_NUMBER secret. Everyone else lands on /book/ instead.

const MESSAGE = "Hello AppLair, I'd like to talk about ";
const FALLBACK = "/book/";

/** True when Sec-Fetch-Site says same-origin, or (if absent) the Referer host is ours. */
function fromOwnPage(request) {
  const site = request.headers.get("sec-fetch-site");
  if (site !== null) return site.trim().toLowerCase() === "same-origin";
  const referer = request.headers.get("referer");
  if (!referer) return false;
  try {
    return new URL(referer).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

export function whatsappRedirect(request, env = {}) {
  const number = String(env.WHATSAPP_NUMBER ?? "").trim();
  const headers = {
    "Cache-Control": "no-store",
    "X-Robots-Tag": "noindex, nofollow",
  };
  if (/^\d{8,15}$/.test(number) && fromOwnPage(request)) {
    headers.Location = `https://wa.me/${number}?text=${encodeURIComponent(MESSAGE)}`;
  } else {
    headers.Location = FALLBACK;
  }
  return new Response(null, { status: 302, headers });
}
