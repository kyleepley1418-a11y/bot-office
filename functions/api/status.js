import { bearerOk, json, sessionOk } from "../_lib/auth.js";

const STATUSES = new Set(["working", "needs_kyle", "idle", "paused"]);

function validate(data) {
  if (!data || typeof data !== "object" || Array.isArray(data.bots) || !data.bots || typeof data.bots !== "object") {
    return { error: "expected {updated, bots}" };
  }
  const bots = {};
  for (const [name, row] of Object.entries(data.bots)) {
    if (!row || typeof row !== "object") return { error: "bad bot row" };
    if (!STATUSES.has(row.status)) return { error: "bad status" };
    const bot = {
      status: row.status,
      note: typeof row.note === "string" ? row.note.slice(0, 120) : "",
    };
    if (typeof row.question === "string" && row.question) bot.question = row.question.slice(0, 600);
    bots[String(name).slice(0, 80)] = bot;
  }
  return {
    updated: typeof data.updated === "string" && data.updated ? data.updated.slice(0, 40) : new Date().toISOString(),
    bots,
  };
}

async function readStatus(env) {
  const stored = await env.STATUS_KV.get("status");
  if (!stored) return { updated: null, bots: {} };
  try {
    const data = JSON.parse(stored);
    if (!data || typeof data !== "object" || !data.bots || typeof data.bots !== "object") return { updated: null, bots: {} };
    return data;
  } catch {
    return { updated: null, bots: {} };
  }
}

export async function onRequest(context) {
  const { request, env } = context;
  if (!env.STATUS_KV) return json({ error: "STATUS_KV is not bound" }, 500);

  if (request.method === "GET") {
    if (!(await sessionOk(request, env))) return json({ locked: true }, 401);
    return json(await readStatus(env), 200);
  }

  if (request.method === "POST" || request.method === "PUT") {
    if (!bearerOk(request, env)) return json({ error: "unauthorized" }, 401);
    let data;
    try {
      data = await request.json();
    } catch {
      return json({ error: "invalid json" }, 400);
    }
    const cleaned = validate(data);
    if (cleaned.error) return json(cleaned, 400);
    await env.STATUS_KV.put("status", JSON.stringify(cleaned));
    return json({ ok: true }, 200);
  }

  return new Response("Method not allowed", { status: 405, headers: { "cache-control": "no-store" } });
}
