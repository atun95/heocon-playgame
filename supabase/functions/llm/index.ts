// Proxy LLM cho game: giữ API key ở server, client chỉ gọi function này.
// Chủ game set secrets một lần (Supabase Dashboard → Edge Functions → Secrets):
//   LLM_BASE_URL  vd https://api.openai.com/v1  hoặc endpoint fine-tune
//   LLM_API_KEY   key của provider
//   LLM_MODEL     tên model, vd gpt-4o-mini hoặc ft:...
// Đổi model fine-tune mới chỉ cần đổi secrets, không cần sửa/deploy lại code.

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "POST only" }), { status: 405, headers: { ...cors, "Content-Type": "application/json" } });
  }

  const BASE = (Deno.env.get("LLM_BASE_URL") || "https://api.openai.com/v1").replace(/\/+$/, "");
  const KEY = Deno.env.get("LLM_API_KEY") || "";
  const MODEL = Deno.env.get("LLM_MODEL") || "gpt-4o-mini";

  try {
    const body = await req.json();
    const messages = Array.isArray(body?.messages) ? body.messages.slice(-20) : null;
    if (!messages || !messages.length) {
      return new Response(JSON.stringify({ error: "messages required" }), { status: 400, headers: { ...cors, "Content-Type": "application/json" } });
    }
    const url = /\/chat\/completions$/.test(BASE) ? BASE : BASE + "/chat/completions";
    const headers = { "Content-Type": "application/json" };
    if (KEY) headers["Authorization"] = "Bearer " + KEY;
    const r = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({ model: MODEL, temperature: 0.9, messages })
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      return new Response(JSON.stringify({ error: data.error?.message || ("llm " + r.status) }), { status: r.status, headers: { ...cors, "Content-Type": "application/json" } });
    }
    const text = data.choices?.[0]?.message?.content || "";
    return new Response(JSON.stringify({ text }), { headers: { ...cors, "Content-Type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...cors, "Content-Type": "application/json" } });
  }
});
