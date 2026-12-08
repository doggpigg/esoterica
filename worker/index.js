const corsHeaders = (origin, allowed) => ({
  "Access-Control-Allow-Origin": allowed === "*" ? "*" : (origin === allowed ? origin : allowed),
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Vary": "Origin"
});
const json = (data, status, headers) => new Response(JSON.stringify(data), { status, headers: { ...headers, "Content-Type": "application/json; charset=utf-8" } });
export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowed = env.ALLOWED_ORIGIN || "*";
    const headers = corsHeaders(origin, allowed);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (request.method !== "POST") return json({ error: "请使用 POST 请求。" }, 405, headers);
    if (allowed !== "*" && origin !== allowed) return json({ error: "来源域名未获授权。" }, 403, headers);
    if (!env.OPENAI_API_KEY) return json({ error: "服务端尚未设置 OPENAI_API_KEY。" }, 503, headers);
    try {
      const body = await request.json();
      if (!Array.isArray(body.messages) || !body.messages.length) return json({ error: "请提供对话 messages。" }, 400, headers);
      const messages = body.messages.slice(-16).map(m => {
        if (!["user", "assistant"].includes(m.role) || typeof m.content !== "string") throw new Error("消息格式不正确。");
        return { role: m.role, content: m.content.slice(0, 6000) };
      });
      const profile = body.profile && typeof body.profile === "object" ? body.profile : {};
      const context = [profile.nickname ? "用户昵称：" + String(profile.nickname).slice(0, 50) : "", profile.birth ? "用户主动提供的出生资料：" + JSON.stringify(profile.birth).slice(0, 500) : "", "关注方向：" + String(profile.topic || "传统文化与自我觉察").slice(0, 100)].filter(Boolean).join("\\n");
      const system = "你是玄知 XUANZHI 的 AI 文化解读与自我觉察助手。请使用自然、温柔、有洞察但不故弄玄虚的中文，结合用户提问和自愿提供的个人背景，提供有层次的个性化回答。可引用中国传统文化、阴阳五行、八字术语、节气、民俗象征、哲学与塔罗原型作文化视角解释；说明概念来源与象征含义，避免捏造典籍原文。不要将占卜、命理或象征解释说成科学事实、确定预言或宿命，不断言用户或他人内心，不给恐吓性结论。优先结构：理解问题与情绪；文化视角的多种可能解读；结合用户背景的具体反思；2-3个现实可执行建议；一条温和的追问。对医疗、法律、投资等重大事项不作专业判断，建议咨询合格专业人士。若背景资料不足，请坦诚并询问，不要自行补造出生信息。\\n用户背景：" + context;
      const upstream = await fetch(env.OPENAI_API_URL || "https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "Authorization": "Bearer " + env.OPENAI_API_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({ model: env.OPENAI_MODEL || "gpt-4o-mini", temperature: 0.75, max_tokens: 1200, messages: [{ role: "system", content: system }, ...messages] })
      });
      const result = await upstream.json();
      if (!upstream.ok) return json({ error: result.error?.message || "模型服务暂时不可用，请检查 API Key、额度与模型配置。" }, upstream.status, headers);
      const reply = result.choices?.[0]?.message?.content;
      if (!reply) return json({ error: "模型没有返回文本内容。" }, 502, headers);
      return json({ reply }, 200, headers);
    } catch (error) {
      return json({ error: error instanceof Error ? error.message : "请求处理失败。" }, 400, headers);
    }
  }
};
