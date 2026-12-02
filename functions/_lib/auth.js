// Passcode hash (must match Python hashlib.pbkdf2_hmac):
//   password: UTF-8 bytes of the passcode, no trimming and no added newline
//   salt: bytes from hex-decoding the "salt" string (not the hex text itself)
//   hash: SHA-256
//   iterations: integer, exactly 100000 (Workers WebCrypto PBKDF2 maximum)
//   dklen: 32 bytes (256 bits)
//   stored "hash" and "salt": lowercase hex
//
// Session cookie bo_session = "<unix-expiry>.<hmac-hex>"
// HMAC-SHA256 key is the REPORT_TOKEN secret as UTF-8.
// Signed message is the expiry decimal string as UTF-8.
// Lifetime is 180 days.

const SESSION_SECONDS = 180 * 24 * 60 * 60;
const FAIL_WINDOW_SECONDS = 15 * 60;
const FAIL_LIMIT = 5;
const MIN_ITERATIONS = 100000;
const MAX_ITERATIONS = 100000;

export function iterationsTooHigh(iterations) {
  return typeof iterations === "number" && iterations > MAX_ITERATIONS;
}

export function json(body, status, extraHeaders) {
  const headers = {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    ...(extraHeaders || {}),
  };
  return new Response(JSON.stringify(body), { status, headers });
}

export function bearerOk(request, env) {
  const token = env.REPORT_TOKEN || "";
  const header = request.headers.get("Authorization") || "";
  return Boolean(token) && header === `Bearer ${token}`;
}

export function bytesToHex(bytes) {
  let out = "";
  for (const byte of bytes) out += byte.toString(16).padStart(2, "0");
  return out;
}

export function hexToBytes(hex) {
  if (typeof hex !== "string" || hex.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(hex)) return null;
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i += 1) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}

export function timingSafeEqual(a, b) {
  const len = Math.max(a.length, b.length, 1);
  let diff = a.length === b.length ? 0 : 1;
  for (let i = 0; i < len; i += 1) diff |= (a[i] || 0) ^ (b[i] || 0);
  return diff === 0;
}

export async function pbkdf2Sha256(passcode, salt, iterations) {
  const material = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(passcode),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations },
    material,
    256
  );
  return new Uint8Array(bits);
}

function clientIp(request) {
  return request.headers.get("CF-Connecting-IP") || request.headers.get("x-forwarded-for") || "unknown";
}

export async function tooManyTries(env, request) {
  const raw = await env.STATUS_KV.get(`unlock_fail:${clientIp(request)}`);
  if (!raw) return false;
  try {
    const row = JSON.parse(raw);
    return (row.count || 0) >= FAIL_LIMIT && Date.now() < (row.resetAt || 0);
  } catch {
    return false;
  }
}

export async function noteBadTry(env, request) {
  const key = `unlock_fail:${clientIp(request)}`;
  const now = Date.now();
  let count = 0;
  let resetAt = now + FAIL_WINDOW_SECONDS * 1000;
  const raw = await env.STATUS_KV.get(key);
  if (raw) {
    try {
      const row = JSON.parse(raw);
      if (row.resetAt && now < row.resetAt) {
        count = row.count || 0;
        resetAt = row.resetAt;
      }
    } catch {
      /* start a fresh window */
    }
  }
  count += 1;
  const ttl = Math.max(60, Math.ceil((resetAt - now) / 1000));
  await env.STATUS_KV.put(key, JSON.stringify({ count, resetAt }), { expirationTtl: ttl });
  return count >= FAIL_LIMIT;
}

export async function clearTries(env, request) {
  await env.STATUS_KV.delete(`unlock_fail:${clientIp(request)}`);
}

export function passcodeRecordOk(record) {
  if (!record || typeof record !== "object") return false;
  const iterations = record.iterations;
  const salt = hexToBytes(record.salt);
  const hash = hexToBytes(record.hash);
  if (!Number.isInteger(iterations) || iterations < MIN_ITERATIONS || iterations > MAX_ITERATIONS) return false;
  if (!salt || salt.length < 8 || salt.length > 64) return false;
  if (!hash || hash.length !== 32) return false;
  return true;
}

async function hmacKey(env) {
  const token = env.REPORT_TOKEN || "";
  if (!token) return null;
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(token),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export async function sessionCookie(env) {
  const key = await hmacKey(env);
  if (!key) return null;
  const exp = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  const payload = String(exp);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload)));
  const value = `${payload}.${bytesToHex(sig)}`;
  return `bo_session=${value}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${SESSION_SECONDS}`;
}

export function clearSessionCookie() {
  return "bo_session=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0";
}

function readCookie(request, name) {
  const header = request.headers.get("Cookie") || "";
  for (const part of header.split(";")) {
    const piece = part.trim();
    const eq = piece.indexOf("=");
    if (eq === -1) continue;
    if (piece.slice(0, eq) === name) return piece.slice(eq + 1);
  }
  return "";
}

export async function sessionOk(request, env) {
  const value = readCookie(request, "bo_session");
  const dot = value.indexOf(".");
  if (dot <= 0) return false;
  const payload = value.slice(0, dot);
  const sigHex = value.slice(dot + 1);
  const exp = Number(payload);
  if (!Number.isFinite(exp)) return false;
  const sig = hexToBytes(sigHex);
  if (!sig || sig.length !== 32) return false;
  const key = await hmacKey(env);
  if (!key) return false;
  const valid = await crypto.subtle.verify("HMAC", key, sig, new TextEncoder().encode(payload));
  if (!valid) return false;
  return exp > Math.floor(Date.now() / 1000);
}
