// Cloudflare Pages Function for the WhatsApp button redirect.
import { whatsappRedirect } from "../worker/whatsapp.js";

export const onRequestGet = ({ request, env }) => whatsappRedirect(request, env);
