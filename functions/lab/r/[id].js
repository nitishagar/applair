// Cloudflare Pages Function for saved website-check reports.
import { reportPage } from "../../../worker/reports.js";

export const onRequest = (ctx) => reportPage(ctx.env, ctx.params.id);
