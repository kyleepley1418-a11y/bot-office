import { clearSessionCookie, json } from "../_lib/auth.js";

export async function onRequest(context) {
  if (context.request.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: { "cache-control": "no-store" } });
  }
  return json({ ok: true }, 200, { "set-cookie": clearSessionCookie() });
}
