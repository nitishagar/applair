// One place that talks to Workers AI. Callers must take a budget first.
// Set AI_GATEWAY_ID to route calls through an AI Gateway (caching, rate limit).

// Small and cheap: 1,542 input / 10,158 output neurons per million tokens.
export const SMALL_MODEL = "@cf/ibm-granite/granite-4.0-h-micro";
// Used only for writing SQL, where a small model makes too many mistakes.
export const SQL_MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";

export async function runModel(env, model, input) {
  const opts = env.AI_GATEWAY_ID ? { gateway: { id: env.AI_GATEWAY_ID, cacheTtl: 3600 } } : undefined;
  const r = await env.AI.run(model, input, opts);
  // Models answer in one of two shapes: { response } or OpenAI-style choices.
  const out = r && (r.response ?? (r.choices && r.choices[0] && r.choices[0].message && r.choices[0].message.content));
  return (typeof out === "string" ? out : out ? JSON.stringify(out) : "").trim();
}
