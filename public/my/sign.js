/* The sign-up step on a private teammate page: info, clothing sizes, then read and sign. Loaded only when it is needed.
   Nothing here holds anyone's data. What people type goes to /api/my/sign and private storage. */
(function () {
"use strict";
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));
const when = t => new Date(t).toLocaleString("en-US", { month: "long", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "America/New_York" }) + " Eastern";
const date = t => new Date(t).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "America/New_York" });
const css = document.createElement("style");
css.textContent = `
.ks{max-width:820px;margin:0 auto;width:100%;display:grid;gap:16px}
.ks-top{display:grid;grid-template-columns:auto minmax(0,1fr);gap:16px;align-items:center;background:linear-gradient(110deg,rgba(242,185,59,.26),rgba(242,185,59,.05) 60%,transparent);border:1px solid rgba(242,185,59,.5);border-radius:16px;padding:16px 18px}
.ks-top img{width:52px;height:68px;object-fit:contain}.ks-top h1{margin:0;font:800 clamp(25px,6vw,36px)/1.08 var(--font);color:#ffd984;letter-spacing:-.02em}.ks-top p{margin:6px 0 0;font-size:16px;color:#dfe4ec}
.ks-steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:0;padding:0;list-style:none}
.ks-steps li{border:1px solid var(--line);border-top:4px solid var(--c);border-radius:11px;background:var(--panel);padding:9px 12px;color:var(--mute);font-size:13.5px}.ks-steps b{display:block;color:var(--c);font:700 15.5px/1.25 var(--font)}
.ks-steps li.on{background:color-mix(in srgb,var(--c) 18%,var(--panel));border-color:var(--c);color:var(--ink)}.ks-steps li.on b{color:var(--ink)}
.ks .pn>h2{font-size:23px}.ks .form{gap:14px;margin-top:10px}.ks .form label{font-size:14.5px;color:var(--ink);font-weight:650}.ks .form label small{font-weight:500;color:var(--mute);font-size:13px}
.ks .three{display:grid;grid-template-columns:2fr 1fr 1fr;gap:12px}
.ks .form h3{margin:10px 0 0;font:700 17px/1.2 var(--font);color:var(--c)}
.ks-set{border:0;margin:0;padding:0}.ks-set legend{padding:0;margin-bottom:7px;font-size:14.5px;font-weight:650}
.ks-pick{display:flex;flex-wrap:wrap;gap:7px}.ks-pick label{margin:0!important;cursor:pointer}.ks-pick input{position:absolute;opacity:0;width:1px;height:1px;min-height:0}
.ks-pick span{display:grid;place-items:center;min-width:54px;min-height:46px;padding:0 13px;border:1px solid var(--line2);border-radius:10px;background:#0a0c10;font-weight:650;font-size:15.5px}
.ks-pick input:checked+span{background:var(--gold,#f2b93b);border-color:var(--gold,#f2b93b);color:#1a1204}.ks-pick input:focus-visible+span{outline:2px solid #ffd984;outline-offset:2px}
.ks-go{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}.ks-go .btn{flex:1 1 220px;min-height:52px;font-size:17px}.ks-go .opt{min-height:52px;font-size:16px;padding:0 18px}
.ks-err{background:rgba(248,113,113,.14);border:1px solid rgba(248,113,113,.6);border-radius:11px;padding:12px 14px;font-size:15.5px;font-weight:600;margin-top:12px}
.ks-doc{background:#fbfaf7;color:#16181d;border-radius:12px;padding:clamp(18px,4vw,40px);font-size:16px;line-height:1.55}
.ks-doc h1{font:800 clamp(22px,5vw,28px)/1.15 var(--font);margin:0 0 4px}.ks-doc h2{font:750 17.5px/1.3 var(--font);margin:20px 0 6px}.ks-doc p{margin:0 0 9px}.ks-doc p.li{padding-left:20px;text-indent:-16px}.ks-doc .v{color:#5a606c;font-size:14px;margin-bottom:16px}
.ks-sigs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px;margin-top:26px;border-top:1px solid #cfccc4;padding-top:18px}.ks-sigs img{display:block;width:100%;max-width:280px;height:88px;object-fit:contain;object-position:left bottom;border-bottom:1.5px solid #16181d;margin-bottom:7px}.ks-sigs .blank{height:88px;border-bottom:1.5px solid #16181d;margin-bottom:7px;max-width:280px;display:grid;align-items:end;color:#6a6f7a;font-size:14px;padding-bottom:4px}.ks-sigs p{margin:0 0 3px;font-size:14.5px}
.ks-check{display:flex!important;gap:12px;align-items:flex-start;font-size:16px;font-weight:600!important;cursor:pointer;margin:0!important}.ks-check input{width:26px!important;height:26px;min-height:0!important;flex:none;accent-color:#f2b93b;margin:0}
.ks-pad{background:#fff;border-radius:12px;position:relative;touch-action:none;border:2px solid #f2b93b}.ks-pad canvas{display:block;width:100%;height:190px;touch-action:none;cursor:crosshair;border-radius:10px}.ks-pad i{position:absolute;left:18px;right:18px;bottom:44px;border-bottom:1.5px solid #c9c5bb;pointer-events:none}.ks-pad em{position:absolute;left:20px;bottom:16px;color:#6a6f7a;font-style:normal;font-size:14px;pointer-events:none}
.ks-over{position:fixed;inset:0;z-index:30;background:#1a1c21;overflow:auto;padding:14px;-webkit-overflow-scrolling:touch}.ks-over .ks-bar{max-width:820px;margin:0 auto 12px;display:flex;gap:10px;justify-content:space-between;position:sticky;top:0;z-index:1}.ks-over .ks-doc{max-width:820px;margin:0 auto}
.ks-kv{display:grid;grid-template-columns:auto minmax(0,1fr);gap:5px 14px;margin:10px 0;font-size:15px}.ks-kv dt{color:var(--mute)}.ks-kv dd{margin:0;font-weight:600}
@media (max-width:620px){.ks-steps small{display:none}.ks-steps li{padding:8px 9px}.ks-steps b{font-size:14px}.ks .three{grid-template-columns:repeat(2,minmax(0,1fr))}.ks .three>div:first-child{grid-column:1/-1}.ks-sigs{grid-template-columns:minmax(0,1fr)}.ks-top{gap:12px;padding:13px 14px}.ks-top img{width:42px;height:56px}}
.ks .opt,.su-r .opt,.pn .opt{line-height:1.25}
@page{margin:.7in}
@media print{body>*:not(.ks-over){display:none!important}html,body{background:#fff!important}.ks-over{position:static;padding:0;background:#fff;overflow:visible}.ks-bar{display:none!important}.ks-doc{padding:0!important;font-size:11.5pt;border-radius:0}.ks-doc h2{break-after:avoid}.ks-sigs{break-inside:avoid;grid-template-columns:1fr 1fr!important}}`;
document.head.appendChild(css);

/* ---------- the agreement ---------- */
const para = t => `<p${/^(•|\d+\.) /.test(t) ? ' class="li"' : ""}>${esc(t)}</p>`;
const docHTML = d => `<h1>${esc(d.title)}</h1><p class="v">Version: ${esc(d.version)}</p>${d.intro.map(para).join("")}${d.sections.map((s, i) => `<h2>${i + 1}. ${esc(s.h)}</h2>${s.p.map(para).join("")}`).join("")}`;
const pic = s => /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(s || "") ? s : "";
const signedHTML = (r, c) => docHTML(r.doc) + `<div class="ks-sigs"><div><p><b>Disclosing Party</b></p>${c ? `<img src="${pic(c.signature)}" alt="Signature of ${esc(c.name)}">` : `<div class="blank">Waiting for Dr. Dorsey's signature</div>`}<p>${esc(r.doc.from)}</p><p>${esc(r.doc.fromTitle)}</p>${c ? `<p>Signed ${esc(when(c.at))}</p>` : ""}</div>
  <div><p><b>Receiving Party</b></p><img src="${pic(r.signature)}" alt="Signature of ${esc(r.name)}"><p>${esc(r.name)}</p>${r.title ? `<p>${esc(r.title)}</p>` : ""}<p>${esc(r.email)}</p><p>${esc(r.phone)}</p><p>Signed ${esc(when(r.at))}</p></div></div>
  <p style="margin-top:18px;color:#5a606c;font-size:13px">${c ? `Effective Date: ${esc(date(c.at > r.at ? c.at : r.at))}. ` : ""}Signed electronically. Agreement fingerprint: ${esc(r.doc.hash.slice(0, 16))}</p>`;
function copy(r, c) {
  const o = document.createElement("div"), back = document.activeElement; o.className = "ks-over"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Signed agreement");
  o.innerHTML = `<div class="ks-bar"><button type="button" class="btn" data-x>Close</button><button type="button" class="btn" data-pr>Print or save as PDF</button></div><div class="ks-doc">${signedHTML(r, c)}</div>`;
  const shut = () => { o.remove(); document.body.style.overflow = ""; document.removeEventListener("keydown", key); if (back && back.focus) back.focus(); }, key = e => { if (e.key === "Escape") shut(); };
  o.querySelector("[data-x]").onclick = shut; o.querySelector("[data-pr]").onclick = () => window.print();
  document.addEventListener("keydown", key); document.body.appendChild(o); document.body.style.overflow = "hidden"; o.querySelector("[data-x]").focus();
}

/* ---------- the signature box ---------- */
function pad(host, name) {
  host.innerHTML = `<div class="ks-pad"><canvas role="img" aria-label="Signature box. Draw your signature here, or use the button below to type it."></canvas><i></i><em>Sign above the line</em></div><div class="btns" style="margin-top:8px"><button type="button" class="opt" data-clear>Clear and redo</button><button type="button" class="opt" data-type>Type it instead</button></div>`;
  const cv = host.querySelector("canvas"), x = cv.getContext("2d"), hint = host.querySelector("em"); let on = false, len = 0, how = "drawn", last = null, w = 0;
  const size = () => { const r = cv.getBoundingClientRect(); if (!r.width || Math.abs(r.width - w) < 1) return; const old = len ? cv.toDataURL() : null, ow = w; w = r.width; cv.width = w * 2; cv.height = 380; x.setTransform(2, 0, 0, 2, 0, 0); x.lineWidth = 2.6; x.lineCap = x.lineJoin = "round"; x.strokeStyle = x.fillStyle = "#10151f"; if (old) { const m = new Image(); m.onload = () => { const k = Math.min(1, w / ow); x.drawImage(m, 0, 190 - 190 * k, ow * k, 190 * k); }; m.src = old; } };
  const clear = () => { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); x.restore(); len = 0; how = "drawn"; hint.hidden = false; };
  const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  size(); if (window.ResizeObserver) new ResizeObserver(size).observe(cv);
  cv.addEventListener("pointerdown", e => { if (e.button) return; e.preventDefault(); if (how === "typed") clear(); size(); on = true; last = at(e); try { cv.setPointerCapture(e.pointerId); } catch (_) {} x.beginPath(); x.arc(last[0], last[1], 1.2, 0, 7); x.fill(); hint.hidden = true; });
  cv.addEventListener("pointermove", e => { if (!on) return; const es = e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]; es.forEach(v => { const p = at(v); x.beginPath(); x.moveTo(last[0], last[1]); x.lineTo(p[0], p[1]); x.stroke(); len += Math.hypot(p[0] - last[0], p[1] - last[1]); last = p; }); });
  ["pointerup", "pointercancel"].forEach(t => cv.addEventListener(t, () => { on = false; }));
  host.querySelector("[data-clear]").onclick = clear;
  host.querySelector("[data-type]").onclick = () => { const n = name(); if (!n) { hint.hidden = false; hint.textContent = "Type your name first, then tap this again"; return; } clear(); size(); let s = 50; do { x.font = `italic ${s}px "Snell Roundhand","Brush Script MT","Segoe Script",cursive`; s -= 2; } while (x.measureText(n).width > w - 44 && s > 14); x.fillText(n, 22, 138); len = 999; how = "typed"; hint.hidden = true; };
  return { get: () => len > 40 ? cv.toDataURL("image/png") : "", how: () => how };
}

/* ---------- the form pieces ---------- */
const field = (k, l, v, a = "", small = "") => `<div><label for="ks-${k}">${l}${small ? ` <small>${small}</small>` : ""}</label><input id="ks-${k}" data-i="${k}" value="${esc(v)}" ${a}></div>`;
const infoHTML = i => `<div class="form">${field("name", "Full legal name", i.name, 'autocomplete="name" maxlength="120"', "first and last, like on your ID")}
  <div class="split">${field("phone", "Phone number", i.phone, 'type="tel" autocomplete="tel" maxlength="30"')}${field("email", "Email", i.email, 'type="email" autocomplete="email" maxlength="200"')}</div>
  ${field("street", "Street address", i.street, 'autocomplete="street-address" maxlength="160"', "where we can mail your gear")}
  <div class="three">${field("city", "City", i.city, 'autocomplete="address-level2" maxlength="80"')}${field("state", "State", i.state, 'autocomplete="address-level1" maxlength="40"')}${field("zip", "ZIP code", i.zip, 'inputmode="numeric" autocomplete="postal-code" maxlength="10"')}</div>
  <div class="split">${field("birthday", "Birthday", i.birthday, 'type="date" autocomplete="bday" min="1920-01-01"')}${field("instagram", "Instagram name", i.instagram, 'autocapitalize="none" maxlength="60"', "optional")}</div>
  <h3>Emergency contact</h3><div class="split">${field("emName", "Their name", i.emName, 'autocomplete="off" maxlength="120"')}${field("emPhone", "Their phone number", i.emPhone, 'type="tel" autocomplete="off" maxlength="30"')}</div></div>`;
const LABEL = { cut: "Shirts and hoodies: which cut?", shirt: "T-shirt size", hoodie: "Hoodie size", pants: "Pants and shorts size", shoeCut: "Shoes: which sizing?", shoe: "Shoe size", hat: "Hat size" };
const sizesHTML = (S, z) => `<div class="form">${Object.keys(LABEL).map(k => k === "shoe" || k === "hat" ? `<div><label for="ks-z-${k}">${LABEL[k]}</label><select id="ks-z-${k}" data-z="${k}"><option value="">Pick one</option>${S[k].map(v => `<option ${z[k] === v ? "selected" : ""}>${esc(v)}</option>`).join("")}</select></div>` : `<fieldset class="ks-set"><legend>${LABEL[k]}</legend><div class="ks-pick">${S[k].map(v => `<label><input type="radio" name="ks-${k}" data-z="${k}" value="${esc(v)}" ${z[k] === v ? "checked" : ""}><span>${esc(v)}</span></label>`).join("")}</div></fieldset>`).join("")}<div><label for="ks-note">Anything we should know about your fit? <small>optional</small></label><input id="ks-note" data-z="note" maxlength="300" value="${esc(z.note)}"></div></div>`;
const take = (root, st) => { root.querySelectorAll("[data-i]").forEach(e => { st.info[e.dataset.i] = e.value.trim(); }); root.querySelectorAll("[data-z]").forEach(e => { if (e.type !== "radio" || e.checked) st.sizes[e.dataset.z] = e.value.trim(); }); };
const num = s => String(s || "").replace(/\D/g, "").length;
function checkInfo(i) {
  if (!/\S+\s+\S+/.test(i.name || "")) return ["name", "Write your full legal name, first and last."];
  if (num(i.phone) < 10) return ["phone", "Write your phone number with the area code."];
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.email || "")) return ["email", "Check your email address."];
  for (const [k, l] of [["street", "street address"], ["city", "city"], ["state", "state"]]) if (!i[k]) return [k, "Add your " + l + "."];
  if (!/^\d{5}(-\d{4})?$/.test(i.zip || "")) return ["zip", "Write your 5-number ZIP code."];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(i.birthday || "")) return ["birthday", "Add your birthday."];
  if (!i.emName) return ["emName", "Add your emergency contact's name."];
  if (num(i.emPhone) < 10) return ["emPhone", "Add your emergency contact's phone number with the area code."];
}
const sizeMiss = z => { for (const k of Object.keys(LABEL)) if (!z[k]) return [k, k === "cut" ? "Pick men's or women's for shirts and hoodies." : k === "shoeCut" ? "Pick men's or women's for shoes." : "Pick your " + LABEL[k].toLowerCase() + "."]; };
function fail(root, m, k) { const e = root.querySelector(".ks-err"); e.textContent = m; e.hidden = false; const f = k && (root.querySelector("#ks-" + k) || root.querySelector("#ks-z-" + k) || root.querySelector(`[name="ks-${k}"]`)); if (f) { f.focus({ preventScroll: true }); (f.closest("fieldset") || f).scrollIntoView({ block: "center" }); } else e.scrollIntoView({ block: "center" }); }

/* ---------- the three steps ---------- */
const STEPS = [["Your info", "How we reach you", "#38bdf8"], ["Your sizes", "For your team gear", "#34d399"], ["Read and sign", "Your agreement", "#fb923c"]];
function gate(app, who, S, done) {
  const me = S.me, p = me.profile || {}, st = { info: Object.assign({}, p.info), sizes: Object.assign({}, p.sizes) }; let step = 0, sig = null, busy = false;
  const draw = () => {
    const c = STEPS[step][2];
    app.innerHTML = `<main class="ks"><header class="ks-top"><img src="/my/logo.png" alt="The Kollective"><div><h1>Welcome, ${esc(who)}</h1><p>${step === 2 ? "Last step. Your dashboard opens as soon as you sign." : "Three quick steps, then your dashboard opens."}</p></div></header>
      <ol class="ks-steps">${STEPS.map((s, i) => `<li class="${i === step ? "on" : ""}" style="--c:${s[2]}" ${i === step ? 'aria-current="step"' : ""}><b>${i < step ? "✓ " : i + 1 + ". "}${s[0]}</b><small>${s[1]}</small></li>`).join("")}</ol>
      <section class="pn" style="--c:${c}"><h2>${STEPS[step][0]}</h2>
      ${step === 0 ? `<p class="hint">Only Dr. Dorsey can see what you put here. It is used for your paperwork, your gear and emergencies.</p>` + infoHTML(st.info) : step === 1 ? `<p class="hint">Pick the sizes you like to wear.</p>` + sizesHTML(me.sizes, st.sizes) : `<p class="hint">Read the whole agreement. You can talk to your own lawyer before you sign.</p><div class="ks-doc">${docHTML(me.doc)}</div>
        <div class="form"><h3>Sign here</h3>${field("typed", "Type your full legal name", "", 'autocomplete="off" maxlength="120"')}${field("title", "Title or company", "", 'autocomplete="off" maxlength="120"', "optional")}<div id="ks-sig"></div>
        <label class="ks-check"><input type="checkbox" id="ks-read"><span>I read the whole agreement and I agree to it.</span></label><label class="ks-check"><input type="checkbox" id="ks-el"><span>I agree to sign electronically. My signature here counts the same as signing on paper.</span></label></div>`}
      <div class="ks-err" role="alert" hidden></div><div class="ks-go">${step ? '<button type="button" class="opt" data-back>Back</button>' : ""}<button type="button" class="btn" data-next>${step === 2 ? "Sign and open my dashboard" : "Next"}</button></div></section></main>`;
    const root = app.firstElementChild, bk = root.querySelector("[data-back]"), nx = root.querySelector("[data-next]");
    root.addEventListener("input", () => { root.querySelector(".ks-err").hidden = true; });
    if (step === 2) sig = pad(root.querySelector("#ks-sig"), () => root.querySelector("#ks-typed").value.trim());
    if (bk) bk.onclick = () => { if (busy) return; take(root, st); step--; draw(); window.scrollTo(0, 0); };
    nx.onclick = async () => {
      if (busy) return;
      if (step < 2) { take(root, st); const m = step ? sizeMiss(st.sizes) : checkInfo(st.info); if (m) return fail(root, m[1], m[0]); step++; draw(); window.scrollTo(0, 0); return; }
      const typed = root.querySelector("#ks-typed").value.trim(), n = s => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
      if (n(typed) !== n(st.info.name)) return fail(root, "Type your name the same way as in step 1: " + st.info.name, "typed");
      const signature = sig.get(); if (!signature) return fail(root, "Sign in the white box, or tap Type it instead.");
      if (!root.querySelector("#ks-read").checked) return fail(root, "Check the box that says you read and agree.", "read");
      if (!root.querySelector("#ks-el").checked) return fail(root, "Check the box that says you agree to sign electronically.", "el");
      busy = true; nx.disabled = true; nx.textContent = "Saving your signature…"; root.querySelector(".ks-err").hidden = true;
      try { const r = await S.ask({ action: "sign", hash: me.doc.hash, info: st.info, sizes: st.sizes, typed, title: root.querySelector("#ks-title").value.trim(), signature, how: sig.how(), read: true, electronic: true }); me.signed = r.signed; me.counter = null; me.profile = r.profile; me.need = false; }
      catch (e) { busy = false; nx.disabled = false; nx.textContent = "Sign and open my dashboard"; return fail(root, e.message); }
      app.innerHTML = `<main class="ks"><header class="ks-top"><img src="/my/logo.png" alt="The Kollective"><div><h1>You're in, ${esc(who)}</h1><p>Your agreement is signed and your sizes are saved.</p></div></header><section class="pn" style="--c:#34d399"><h2>All done</h2><p class="hint">Keep a copy of what you signed. You can get it again any time under Links and paperwork.</p><div class="ks-go"><button type="button" class="btn" data-in>Open my dashboard</button><button type="button" class="opt" data-cp>See my signed copy</button></div></section></main>`;
      window.scrollTo(0, 0); app.querySelector("[data-in]").onclick = done; app.querySelector("[data-cp]").onclick = () => copy(me.signed, me.counter); app.querySelector("[data-in]").focus();
    };
  };
  draw(); window.scrollTo(0, 0);
}

/* ---------- later, inside the dashboard ---------- */
const sizeLine = z => [["T-shirt", z.shirt + ", " + z.cut], ["Hoodie", z.hoodie + ", " + z.cut], ["Pants", z.pants], ["Shoes", z.shoe + ", " + z.shoeCut], ["Hat", z.hat]];
const panel = me => `<div class="nda" style="margin-top:8px"><div class="big yes">✓</div><div><b>${esc(me.signed.doc.title)}</b><div class="hint" style="margin:3px 0 0">Signed ${esc(date(me.signed.at))}${me.counter ? ". Dr. Dorsey signed " + esc(date(me.counter.at)) : ""}</div></div></div><div class="btns" style="margin-top:10px"><button type="button" class="btn sm" data-ksign="copy">See my signed copy</button></div>${me.profile ? `<dl class="ks-kv">${sizeLine(me.profile.sizes).map(r => `<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join("")}</dl><button type="button" class="opt" data-ksign="edit">Update my info or sizes</button>` : ""}`;
function act(a, S, redraw) {
  if (a === "copy") return copy(S.me.signed, S.me.counter);
  const st = { info: Object.assign({}, S.me.profile.info), sizes: Object.assign({}, S.me.profile.sizes) }, o = document.createElement("div"); o.className = "ks-over";
  o.innerHTML = `<div class="ks"><section class="pn" style="--c:#38bdf8"><h2>Your info</h2>${infoHTML(st.info)}</section><section class="pn" style="--c:#34d399"><h2>Your sizes</h2>${sizesHTML(S.me.sizes, st.sizes)}<div class="ks-err" role="alert" hidden></div><div class="ks-go"><button type="button" class="opt" data-x>Cancel</button><button type="button" class="btn" data-s>Save</button></div></section></div>`;
  document.body.appendChild(o); document.body.style.overflow = "hidden"; const shut = () => { o.remove(); document.body.style.overflow = ""; }; o.querySelector("[data-x]").onclick = shut;
  o.querySelector("[data-s]").onclick = async ev => { take(o, st); const m = checkInfo(st.info) || sizeMiss(st.sizes); if (m) return fail(o, m[1], m[0]); ev.target.disabled = true; try { S.me.profile = (await S.ask({ action: "profile", info: st.info, sizes: st.sizes })).profile; shut(); redraw(); } catch (e) { ev.target.disabled = false; fail(o, e.message); } };
}
window.KSign = { gate, copy, pad, panel, act, esc, when, date, docHTML };
})();
