// Cloudflare Worker: keeps your Anthropic API key off the public page.
// Settings > Variables: ANTHROPIC_API_KEY (secret), ALLOWED_ORIGIN (e.g. https://your-name.github.io)
export default {
  async fetch(req, env) {
    const origin = req.headers.get("Origin") || "";
    const allowed = (env.ALLOWED_ORIGIN || "").split(",").map(s => s.trim()).filter(Boolean);
    const ok = allowed.includes(origin);
    const cors = {
      "Access-Control-Allow-Origin": ok ? origin : "null",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "content-type",
      "Vary": "Origin"
    };
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (!ok || req.method !== "POST") return reply({ error: "Not allowed" }, 403, cors);

    let body;
    try { body = await req.json(); } catch { return reply({ error: "Bad request" }, 400, cors); }
    const prompt = String(body.prompt || "");
    if (!prompt || prompt.length > 4000) return reply({ error: "Prompt missing or too long" }, 400, cors);

    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: "claude-haiku-5-5",
        max_tokens: 1000,
        messages: [{ role: "user", content: prompt }]
      })
    });
    if (!r.ok) return reply({ error: "The model request failed. Try again." }, 502, cors);
    const d = await r.json();
    const text = (d.content || []).filter(c => c.type === "text").map(c => c.text).join("");
    return reply({ text }, 200, cors);
  }
};
function reply(obj, status, headers) {
  return new Response(JSON.stringify(obj), { status, headers: { ...headers, "content-type": "application/json" } });
}
