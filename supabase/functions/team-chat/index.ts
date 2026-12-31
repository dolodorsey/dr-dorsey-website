import "jsr:@supabase/functions-js/edge-runtime.d.ts";
// Team chat (Dr. Dorsey, Dec 31 2026). The only way a teammate's dashboard reaches the chat.
// A page proves who it is with its own private link. Newer pages (/my/...) are checked with the website, which knows which
// links are on; older ones (#t=...) are checked by the database. The database then limits every read and send to the rooms
// that person is in (team_chat_v1). No other table or function is reachable from here.
const URL_ = Deno.env.get("SUPABASE_URL") || "", KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const SITE = "https://thekollectivehospitality.com";
const HOME = new Set([SITE, "https://www.thekollectivehospitality.com"]);
const SOS = new Set(["https://superherosonstandby.com", "https://www.superherosonstandby.com", "https://thesuperherosonstandby.com", "https://www.thesuperherosonstandby.com", "https://sosatl.com", "https://www.sosatl.com"]);
const LATER = "Chat could not load. Try again in a minute.";
const cors = (o: string) => { const h: Record<string, string> = { "cache-control": "no-store", "x-robots-tag": "noindex, nofollow", "referrer-policy": "no-referrer", vary: "Origin" }; if (HOME.has(o) || SOS.has(o)) { h["access-control-allow-origin"] = o; h["access-control-allow-methods"] = "POST, OPTIONS"; h["access-control-allow-headers"] = "content-type"; h["access-control-max-age"] = "86400"; } return h; };
async function rpc(fn: string, params: unknown) {
  const r = await fetch(`${URL_}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "content-type": "application/json" }, body: JSON.stringify(params), signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error("db " + r.status);
  const t = await r.text(); return t ? JSON.parse(t) : null;
}
const sha = async (s: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map(x => x.toString(16).padStart(2, "0")).join("");
Deno.serve(async (req) => {
  const o = req.headers.get("origin") || "", say = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { "content-type": "application/json", ...cors(o) } });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(o) });
  if (o && !HOME.has(o) && !SOS.has(o)) return say({ ok: false, error: "Open chat from your own dashboard." }, 403);
  if (req.method !== "POST") return say({ ok: false, error: "Not allowed." }, 405);
  const text = await req.text(); if (text.length > 20000) return say({ ok: false, error: "That is too long to send." }, 413);
  let b: Record<string, unknown>; try { b = JSON.parse(text); if (!b || typeof b !== "object") throw 0; } catch { return say({ ok: false, error: "Not understood." }, 400); }
  const s = (v: unknown) => String(v ?? ""), action = s(b.action), link = s(b.link).toLowerCase(), id = s(b.id), token = s(b.token);
  if (!["home", "count", "open", "send", "remove", "texts"].includes(action)) return say({ ok: false, error: "Not understood." }, 400);
  const old = /^[0-9a-f]{48}$/.test(link), page = /^[0-9a-f]{32}$/.test(id) && /^[0-9a-f]{64}$/.test(token);
  if (!old && !page) return say({ ok: false, error: "This link does not work." }, 401);
  try {
    const p = { p_link: old ? link : null, p_id: old ? null : id, p_print: old ? null : await sha(token), p_action: action, p_data: b.data && typeof b.data === "object" ? b.data : {}, p_only: SOS.has(o) ? "sos" : null };
    let r = await rpc("team_chat_v1", p);
    if (r?.code === "check" && !old) {
      const w = await fetch(SITE + "/api/my/sign", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "who", id, token }), signal: AbortSignal.timeout(15000) });
      const who = await w.json().catch(() => null);
      if (w.status === 403) return say({ ok: false, error: "This link does not work." }, 401);
      if (!w.ok || !who || who.id !== id) return say({ ok: false, error: LATER }, 503);
      await rpc("team_chat_trust", { p_id: id, p_print: p.p_print, p_owner: who.owner === true });
      r = await rpc("team_chat_v1", p);
    }
    return say(r, r && r.ok === false ? 403 : 200);
  } catch (e) { console.error("team chat", (e as Error)?.message); return say({ ok: false, error: LATER }, 503); }
});
