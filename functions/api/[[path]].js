// Cloudflare Pages Function for /api/*. The code lives in worker/.
import { handleApi } from "../../worker/index.js";

export const onRequest = (ctx) => handleApi(ctx.request, ctx.env);
