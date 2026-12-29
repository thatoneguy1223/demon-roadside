// Cloudflare Worker. Secrets to set: BREVO_API_KEY, TO_EMAIL, FROM_EMAIL, SITE_ORIGIN
const FIELDS = ["Need", "Location", "Vehicle", "VIN", "Problem", "Contact"];
export default {
  async fetch(req, env) {
    const cors = { "Access-Control-Allow-Origin": env.SITE_ORIGIN, "Access-Control-Allow-Methods": "POST", Vary: "Origin" };
    const reply = (success, status) => Response.json({ success }, { status, headers: cors });
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (req.method !== "POST" || req.headers.get("Origin") !== env.SITE_ORIGIN) return reply(false, 403);
    let data;
    try { data = await req.formData(); } catch { return reply(false, 400); }
    if (data.get("_honey")) return reply(true, 200);
    const get = k => String(data.get(k) || "").trim().slice(0, 1000);
    if (["Location", "Vehicle", "Problem", "Contact"].some(k => !get(k))) return reply(false, 400);
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": env.BREVO_API_KEY, "content-type": "application/json" },
      body: JSON.stringify({
        sender: { name: "Mobile Demon website", email: env.FROM_EMAIL },
        to: [{ email: env.TO_EMAIL }],
        subject: "Mobile Demon request: " + get("Need").replace(/\s+/g, " ").slice(0, 80),
        textContent: FIELDS.filter(get).map(k => k + ": " + get(k)).join("\n")
      })
    });
    if (!res.ok) console.log(res.status, await res.text());
    return reply(res.ok, res.ok ? 200 : 502);
  }
};
