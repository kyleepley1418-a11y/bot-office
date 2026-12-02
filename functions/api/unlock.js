import {
  clearTries,
  hexToBytes,
  iterationsTooHigh,
  json,
  noteBadTry,
  passcodeRecordOk,
  pbkdf2Sha256,
  sessionCookie,
  timingSafeEqual,
  tooManyTries,
} from "../_lib/auth.js";

export async function onRequest(context) {
  const { request, env } = context;
  if (request.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: { "cache-control": "no-store" } });
  }
  if (!env.STATUS_KV) return json({ error: "STATUS_KV is not bound" }, 500);
  if (await tooManyTries(env, request)) return json({ error: "too many attempts" }, 429);

  let body;
  try {
    body = await request.json();
  } catch {
    body = {};
  }
  const passcode = body && typeof body.passcode === "string" ? body.passcode : "";
  if (!passcode || passcode.length > 128) {
    if (await noteBadTry(env, request)) return json({ error: "too many attempts" }, 429);
    return json({ error: "invalid passcode" }, 401);
  }

  let record = null;
  try {
    const raw = await env.STATUS_KV.get("passcode_hash");
    record = raw ? JSON.parse(raw) : null;
  } catch {
    record = null;
  }

  if (record && iterationsTooHigh(record.iterations)) {
    return json({ error: "stored passcode hash uses more than 100000 PBKDF2 iterations" }, 400);
  }

  const storedOk = passcodeRecordOk(record);
  const salt = storedOk ? hexToBytes(record.salt) : new Uint8Array(16);
  const iterations = storedOk ? record.iterations : 100000;
  const derived = await pbkdf2Sha256(passcode, salt, iterations);
  const expected = storedOk ? hexToBytes(record.hash) : new Uint8Array(32);
  const matches = storedOk && expected && timingSafeEqual(derived, expected);

  if (!matches) {
    if (await noteBadTry(env, request)) return json({ error: "too many attempts" }, 429);
    return json({ error: "invalid passcode" }, 401);
  }

  const cookie = await sessionCookie(env);
  if (!cookie) return json({ error: "not configured" }, 500);
  await clearTries(env, request);
  return json({ ok: true }, 200, { "set-cookie": cookie });
}
