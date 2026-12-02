const STATUSES = new Set(["working", "needs_kyle", "idle", "paused"]);

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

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

export async function onRequest(context) {
  const { request, env } = context;
  if (!env.STATUS_KV) return json({ error: "STATUS_KV is not bound" }, 500);

  if (request.method === "GET") {
    const stored = await env.STATUS_KV.get("status");
    if (!stored) return json({ updated: null, bots: {} }, 200);
    try {
      return json(JSON.parse(stored), 200);
    } catch {
      return json({ updated: null, bots: {} }, 200);
    }
  }

  if (request.method === "POST" || request.method === "PUT") {
    const header = request.headers.get("Authorization") || "";
    const token = env.REPORT_TOKEN || "";
    if (!token || header !== `Bearer ${token}`) return json({ error: "unauthorized" }, 401);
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
