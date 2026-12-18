// Cloudflare Pages Function entry for /api/*.
// Used only if the site is deployed as a Pages project. On Workers with
// static assets, worker/index.js handles /api/* instead. Same handler.
import { handleApi } from "../../worker/index.js";

export const onRequest = (ctx) => handleApi(ctx.request, ctx.env);
