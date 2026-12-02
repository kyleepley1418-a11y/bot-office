import { bearerOk, iterationsTooHigh, json, passcodeRecordOk } from "../_lib/auth.js";

export async function onRequest(context) {
  const { request, env } = context;
  if (request.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: { "cache-control": "no-store" } });
  }
  if (!env.STATUS_KV) return json({ error: "STATUS_KV is not bound" }, 500);
  if (!bearerOk(request, env)) return json({ error: "unauthorized" }, 401);

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "invalid json" }, 400);
  }
  const record = {
    salt: typeof body.salt === "string" ? body.salt.toLowerCase() : "",
    iterations: body.iterations,
    hash: typeof body.hash === "string" ? body.hash.toLowerCase() : "",
  };
  if (iterationsTooHigh(record.iterations)) {
    return json({ error: "PBKDF2 iterations must be at most 100000" }, 400);
  }
  if (!passcodeRecordOk(record)) {
    return json({ error: "expected {salt, iterations, hash} with PBKDF2-SHA256, dklen 32, iterations must be 100000" }, 400);
  }
  await env.STATUS_KV.put("passcode_hash", JSON.stringify(record));
  return json({ ok: true }, 200);
}
