/* =====================================================================
   🎟️ KADI YA UAMINIFU — duka la mitindo (industry "mitindo"), mf. EA DOCKXS
   1) Stempu: kila manunuzi ya TSh 20,000+ yenye namba ya simu = stempu 1.
      Stempu 5 = punguzo la 10% kwenye manunuzi yanayofuata.
   2) Mlete rafiki: mteja mpya akitumia code ya rafiki anapata 5% siku ya kwanza,
      na aliyemleta anapata stempu 1 ya ziada.
   3) Kumrudisha mteja: asiyekuja siku 60+ anaonekana kwenye orodha, na kitufe
      cha WhatsApp chenye ujumbe tayari.
   Kadi ya mteja (kadi.html) inasoma hati ya umma kadi/{duka}_{kadi} — jina la
   kwanza na stempu tu, hakuna namba ya simu wala mauzo.
   ===================================================================== */
const KD = { MIN: 20000, GOAL: 5, PCT: 10, REF_PCT: 5, WINBACK_DAYS: 60, RENUDGE_DAYS: 30 };

function kdOn() { return typeof fashionMode === "function" && fashionMode() && typeof SHOP !== "undefined" && !!SHOP; }
function kdPhone(v) {
  let d = String(v || "").replace(/\D/g, "");
  if (d.length === 10 && d[0] === "0") d = "255" + d.slice(1);
  else if (d.length === 9 && /^[67]/.test(d)) d = "255" + d;
  return /^255[67]\d{8}$/.test(d) ? d : "";
}
function kdShowPhone(p) { return p ? "0" + p.slice(3, 6) + " " + p.slice(6, 9) + " " + p.slice(9) : ""; }
// hash fupi ya kudumu (cyrb53) — kadi haiwezi kubuniwa kutoka namba ya simu bila "chumvi" ya siri ya duka
function kdHash(str, seed) {
  let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < str.length; i++) { const ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, "0") + (h1 >>> 0).toString(16).padStart(8, "0");
}
function kdSalt() {
  if (!STATE.settings.kadiSalt) {
    const a = new Uint8Array(12); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach((_, i) => (a[i] = Math.random() * 256));
    STATE.settings = { ...STATE.settings, kadiSalt: Array.from(a).map((b) => b.toString(16).padStart(2, "0")).join("") };
    try { saveSettings(); } catch (e) {}
  }
  return STATE.settings.kadiSalt;
}
function kdCardId(phone) { return kdHash(kdSalt() + ":" + phone, 7); }
function kdRefCode(phone) {
  const pre = (String(SHOP.name || "EA").replace(/[^A-Za-z]/g, "").slice(0, 2) || "EA").toUpperCase();
  const n = parseInt(kdHash("ref:" + kdSalt() + ":" + phone, 3).slice(0, 10), 16).toString(36).toUpperCase().replace(/[O0I1]/g, "X");
  return pre + "-" + n.slice(-5).padStart(5, "X");
}
function kdBase() { return location.origin + location.pathname.replace(/[^/]*$/, ""); }
/* data ya kadi inabebwa pia NDANI ya link (d=…) — kadi inafunguka hata kama hati ya umma haipatikani */
function kdPack(o) { try { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); } catch (e) { return ""; } }
function kdShopPhone() { return kdPhone((STATE.settings || {}).kadiPhone) || kdPhone(SHOP.phone) || ""; }
function kdCardData(phone, extra) {
  const c = kdCustomer(phone, extra); if (!c) return null;
  return { n: kdFirst(c.name), s: c.progress, g: KD.GOAL, w: c.available, p: KD.PCT, rp: KD.REF_PCT, m: KD.MIN, r: kdRefCode(phone), t: phone.slice(-3), v: c.count, sn: SHOP.name || "", ph: kdShopPhone(), u: todayStr() };
}
function kdCardLink(phone, extra) { const d = kdCardData(phone, extra); return kdBase() + "kadi.html?duka=" + SHOP.code + "&k=" + kdCardId(phone) + (d ? "&d=" + kdPack(d) : ""); }
function kdJoinLink() { return kdBase() + "kadi.html?duka=" + SHOP.code + "&d=" + kdPack({ sn: SHOP.name || "", ph: kdShopPhone(), g: KD.GOAL, p: KD.PCT, rp: KD.REF_PCT, m: KD.MIN, l: SHOP.location || "" }); }
function kdSetShopPhone(v) {
  const p = kdPhone(v);
  if (v && !p) { UI.toastMsg = "⚠️ Namba si sahihi — mf. 0613 122 700"; return rerender(); }
  STATE.settings = { ...STATE.settings, kadiPhone: p };
  try { saveSettings(); } catch (e) {}
  kdPublishInfo.done = null; UI.toastMsg = "✅ Namba ya WhatsApp ya duka imehifadhiwa"; rerender();
}
function kdFirst(name) { return String(name || "").trim().split(/\s+/)[0] || "Mteja"; }
function kdDaysAgo(ds) { const t = Date.parse((ds || "") + "T12:00:00"); return isNaN(t) ? 9999 : Math.floor((Date.now() - t) / 864e5); }

/* ---------- wateja wote wa kadi, kutoka mauzo (Sales + POS) ---------- */
function kdCustomers(extra) {
  const map = {};
  let sales = STATE.sales || [];
  if (extra && extra.length) { const have = new Set(sales.map((s) => s.id)); sales = sales.concat(extra.filter((s) => !have.has(s.id))); }
  const get = (p) => (map[p] = map[p] || { phone: p, name: "", visits: {}, bonus: 0 });
  sales.forEach((s) => {
    const p = s.kdPhone; if (!p) return;
    const c = get(p), key = s.kdVisit || s.id;
    const v = c.visits[key] || (c.visits[key] = { key, date: s.date, ts: s.createdAt || 0, stamp: !!s.kdStamp, reward: s.kdReward || 0, refBy: s.kdRefBy || "" });
    if ((s.createdAt || 0) > v.ts) v.ts = s.createdAt;
    if (s.customer && (!c.name || (s.createdAt || 0) >= (c._nameTs || 0))) { c.name = s.customer; c._nameTs = s.createdAt || 0; }
  });
  (STATE.posSales || []).forEach((s) => {
    if (s.deleted) return;
    const p = kdPhone(s.phone); if (!p) return;
    const c = get(p);
    c.visits["pos_" + s.id] = { key: "pos_" + s.id, date: s.date, ts: s.createdAt || 0, stamp: (Number(s.total) || 0) >= KD.MIN, reward: 0, refBy: "" };
    if (s.customer && (s.createdAt || 0) >= (c._nameTs || 0)) { c.name = s.customer; c._nameTs = s.createdAt || 0; }
  });
  const list = Object.values(map);
  list.forEach((c) => { Object.values(c.visits).forEach((v) => { if (v.refBy && map[v.refBy] && v.refBy !== c.phone) map[v.refBy].bonus++; }); });
  list.forEach((c) => {
    const vs = Object.values(c.visits);
    c.count = vs.length;
    c.stamps = vs.filter((v) => v.stamp).length + c.bonus;
    c.used = vs.filter((v) => v.reward && !v.refBy).length;
    c.earned = Math.floor(c.stamps / KD.GOAL);
    c.available = Math.max(0, c.earned - c.used);
    c.progress = c.stamps - c.earned * KD.GOAL;
    if (c.available > 0 && c.progress === 0) c.progress = KD.GOAL;   // kadi imejaa — inasubiri zawadi
    c.last = vs.reduce((m, v) => (v.date > m ? v.date : m), "");
    c.name = c.name || "Mteja";
  });
  return list;
}
function kdCustomer(phone, extra) { return kdCustomers(extra).find((c) => c.phone === phone) || null; }
function kdByRef(code) {
  const k = String(code || "").trim().toUpperCase(); if (!k) return null;
  return kdCustomers().find((c) => kdRefCode(c.phone) === k) || null;
}

/* ---------- hati ya umma ya kadi (inasomwa na kadi.html) ---------- */
function kdPublish(phone, extra) {
  try {
    if (!kdOn() || !phone || typeof db === "undefined") return;
    const c = kdCustomer(phone, extra); if (!c) return;
    db.collection("kadi").doc(SHOP.code + "_" + kdCardId(phone)).set({
      shop: SHOP.code, shopName: SHOP.name || "", name: kdFirst(c.name), stamps: c.progress, goal: KD.GOAL,
      rewards: c.available, pct: KD.PCT, refPct: KD.REF_PCT, min: KD.MIN, ref: kdRefCode(phone),
      tail: phone.slice(-3), visits: c.count, updatedAt: Date.now(),
    }).catch(() => {});
  } catch (e) {}
}
function kdPublishInfo() {
  try {
    if (!kdOn() || typeof db === "undefined") return;
    const sig = [SHOP.name, kdShopPhone(), SHOP.location].join("|");
    if (kdPublishInfo.done === sig) return; kdPublishInfo.done = sig;
    db.collection("kadi").doc(SHOP.code + "_info").set({
      shop: SHOP.code, shopName: SHOP.name || "", phone: kdShopPhone(), location: SHOP.location || "",
      goal: KD.GOAL, pct: KD.PCT, refPct: KD.REF_PCT, min: KD.MIN, updatedAt: Date.now(),
    }).catch(() => {});
  } catch (e) {}
}

/* ---------- kisanduku cha kadi kwenye fomu ya Sales ---------- */
function kdSaleBox() {
  const f = UI.saleForm || {};
  const p = kdPhone(f.phone);
  const c = p ? kdCustomer(p) : null;
  let status = "";
  if (f.phone && !p) status = `<div class="kd-note kd-bad">⚠️ Namba si sahihi — andika mf. 0754 123 456</div>`;
  else if (c) {
    status = `<div class="kd-note">⭐ <b>${esc(c.name)}</b> · stempu <b>${c.progress}/${KD.GOAL}</b> ${kdDots(c.progress)} · amekuja mara ${c.count}</div>`;
    if (c.available > 0) status += f.kdDisc
      ? `<div class="kd-note kd-ok">✅ Punguzo la ${f.kdDisc.pct}% litakatwa ukibonyeza Record Sale. <button type="button" class="btn btn-sm btn-ghost" onclick="kdUseDisc(null)">Ondoa</button></div>`
      : `<div class="kd-note kd-gift">🎁 Ana zawadi: punguzo la ${KD.PCT}% (stempu ${KD.GOAL} zimetimia). <button type="button" class="btn btn-sm btn-primary" onclick="kdUseDisc('reward')">Tumia punguzo ${KD.PCT}%</button></div>`;
  } else if (p) {
    status = `<div class="kd-note">🆕 Mteja mpya — atapata kadi yake baada ya kuuza.</div>
      <input id="kd-ref" class="field field-sm" style="max-width:220px;margin-top:6px" placeholder="Code ya rafiki (kama ameletwa)" value="${esc(f.kdRef || "")}" oninput="UI.saleForm.kdRef=this.value" onchange="kdCheckRef()">`;
    if (f.kdRef) {
      const r = kdByRef(f.kdRef);
      status += r
        ? (f.kdDisc ? `<div class="kd-note kd-ok">✅ Ameletwa na <b>${esc(r.name)}</b> — punguzo la ${KD.REF_PCT}% litakatwa, na ${esc(kdFirst(r.name))} atapata stempu 1 ya ziada. <button type="button" class="btn btn-sm btn-ghost" onclick="kdUseDisc(null)">Ondoa</button></div>`
          : `<div class="kd-note kd-gift">🤝 Code ya <b>${esc(r.name)}</b>. <button type="button" class="btn btn-sm btn-primary" onclick="kdUseDisc('ref')">Tumia punguzo ${KD.REF_PCT}%</button></div>`)
        : `<div class="kd-note kd-bad">⚠️ Code "${esc(f.kdRef)}" haijulikani.</div>`;
    }
  }
  return `<div class="kd-box">
    <div class="kd-title">🎟️ Kadi ya Uaminifu <span>· stempu 1 kwa manunuzi ya ${fmt(KD.MIN)}+</span></div>
    <input id="kd-phone" class="field field-sm" type="tel" inputmode="tel" autocomplete="off" style="max-width:260px" placeholder="📱 Namba ya simu ya mteja" value="${esc(f.phone || "")}" oninput="UI.saleForm.phone=this.value" onchange="kdPhoneChanged()">
    ${status}
  </div>`;
}
function kdDots(n) { let s = ""; for (let i = 0; i < KD.GOAL; i++) s += i < n ? "●" : "○"; return `<span class="kd-dots">${s}</span>`; }
function kdPhoneChanged() {
  const f = UI.saleForm; if (!f) return;
  f.kdDisc = null;
  const p = kdPhone(f.phone), c = p ? kdCustomer(p) : null;
  if (c && !(f.customer || "").trim()) f.customer = c.name;
  rerender();
}
function kdCheckRef() { if (UI.saleForm) UI.saleForm.kdDisc = null; rerender(); }
function kdUseDisc(kind) {
  const f = UI.saleForm; if (!f) return;
  if (!kind) f.kdDisc = null;
  else if (kind === "reward") f.kdDisc = { kind, pct: KD.PCT };
  else { const r = kdByRef(f.kdRef); f.kdDisc = r ? { kind, pct: KD.REF_PCT, refBy: r.phone } : null; }
  rerender();
}

/* ---------- kuuza: stempu, zawadi na rafiki ---------- */
if (typeof submitSale === "function") {
  const _kdSubmit = submitSale;
  submitSale = function () {
    const f = UI.saleForm;
    if (!kdOn() || !f) return _kdSubmit.apply(this, arguments);
    const p = kdPhone(f.phone);
    if (f.phone && !p) { UI.saleMsg = { ok: false, text: "Namba ya simu ya kadi si sahihi — irekebishe au ifute." }; return rerender(); }
    // hakiki zawadi tena wakati wa kuuza (mtu asitumie zawadi mara mbili)
    let disc = null;
    if (p && f.kdDisc) {
      const c = kdCustomer(p);
      if (f.kdDisc.kind === "reward" && c && c.available > 0) disc = { kind: "reward", pct: KD.PCT };
      if (f.kdDisc.kind === "ref" && !c) { const r = kdByRef(f.kdRef); if (r && r.phone !== p) disc = { kind: "ref", pct: KD.REF_PCT, refBy: r.phone }; }
    }
    const valid = f.rows.filter((r) => String(r.itemName || "").trim() && Number(r.price) > 0 && Number(r.qty) > 0);
    const gross = valid.reduce((a, r) => a + Number(r.price) * Number(r.qty), 0);
    const orig = f.rows.map((r) => r.price);
    if (disc) f.rows.forEach((r) => { if (Number(r.price) > 0) r.price = String(Math.round((Number(r.price) * (100 - disc.pct)) / 100)); });
    const known = p ? kdCustomer(p) : null;
    if (p && known && known.name !== "Mteja" && !(f.customer || "").trim()) f.customer = known.name;
    const visit = uid(), stamp = gross >= KD.MIN ? 1 : 0, added = [];
    const tags = p ? { kdPhone: p, kdVisit: visit, kdStamp: stamp, kdGross: gross } : null;
    if (tags && disc) { tags.kdReward = disc.pct; if (disc.refBy) tags.kdRefBy = disc.refBy; }
    // alama za kadi zinaingia kwenye mauzo YENYEWE kabla hayajahifadhiwa (save moja tu)
    const arr = STATE.sales, push = arr.push;
    arr.push = function () { const items = [].slice.call(arguments); items.forEach((o) => { if (tags && o && typeof o === "object") Object.assign(o, tags); added.push(o); }); return push.apply(this, items); };
    try { _kdSubmit.apply(this, arguments); } finally { delete arr.push; }
    if (!added.length) {   // haikuuzwa (stock haitoshi n.k.) — rudisha bei
      if (disc && UI.saleForm === f) { f.rows.forEach((r, i) => (r.price = orig[i])); rerender(); }
      return;
    }
    if (!p) return;
    const c = kdCustomer(p, added);
    kdPublish(p, added); if (disc && disc.refBy) kdPublish(disc.refBy, added);
    if (c && UI.saleMsg && UI.saleMsg.ok) {
      UI.saleMsg = { ok: true, text: UI.saleMsg.text + ` 🎟️ ${kdFirst(c.name)}: stempu ${c.progress}/${KD.GOAL}` + (c.available ? ` · 🎁 ana punguzo la ${KD.PCT}%!` : stamp ? "" : ` (manunuzi chini ya ${fmt(KD.MIN)} — hakuna stempu)`) };
      UI.kdLastCard = { phone: p, isNew: !known };
    }
    rerender();
  };
}

/* ---------- WhatsApp ---------- */
function kdWa(phone, text) { window.open("https://wa.me/" + phone + "?text=" + encodeURIComponent(text), "_blank"); }
function kdSendCard(phone) {
  const c = kdCustomer(phone); if (!c) return;
  kdPublish(phone);
  kdWa(phone, `Habari ${kdFirst(c.name)}! 🖤✨ Karibu ${SHOP.name}.\n\nHii ni kadi yako ya uaminifu — una stempu ${c.progress}/${KD.GOAL}. Ukifikisha ${KD.GOAL} unapata punguzo la ${KD.PCT}%.\n\n🎟️ ${kdCardLink(phone)}\n\nMlete rafiki kwa code yako ${kdRefCode(phone)}: yeye anapata ${KD.REF_PCT}% na wewe stempu 1 ya ziada!`);
  UI.kdLastCard = null; rerender();
}
function kdWinBack(phone) {
  const c = kdCustomer(phone); if (!c) return;
  kdPublish(phone);
  kdWa(phone, `Habari ${kdFirst(c.name)}! 👋 Tumekumiss ${SHOP.name} 🖤✨\n\nMzigo mpya wa mitindo umeingia — njoo uone kabla haujaisha.${c.available ? `\n\n🎁 Bado una punguzo la ${KD.PCT}% linakusubiri!` : `\n\nUna stempu ${c.progress}/${KD.GOAL} — ${KD.GOAL - c.progress} tu zimebaki upate punguzo la ${KD.PCT}%.`}\n\n🎟️ Kadi yako: ${kdCardLink(phone)}`);
  const n = { ...(STATE.settings.kadiNudged || {}) }; n[phone] = todayStr();
  STATE.settings = { ...STATE.settings, kadiNudged: n };
  try { saveSettings(); } catch (e) {}
  rerender();
}

/* ---------- ukurasa wa 🎟️ Kadi & Wateja ---------- */
function kdQrSvg(text, size) {
  if (typeof qrcode !== "function") return `<div style="font-size:12px;color:#8290a4">QR inapakia… (inahitaji internet)</div>`;
  const q = qrcode(0, "M"); q.addData(text); q.make();
  return q.createSvgTag({ cellSize: Math.max(2, Math.floor(size / (q.getModuleCount() + 8))), margin: 4, scalable: true }).replace("<svg ", `<svg style="width:${size}px;height:${size}px;background:#fff" `);
}
function kdPrintPoster() {
  const w = window.open("", "_blank"); if (!w) return;
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(SHOP.name)} — Kadi ya Uaminifu</title>
  <style>body{margin:0;font-family:system-ui,sans-serif;background:#0b0b0c;color:#f5e9cf;display:flex;justify-content:center}
  .p{width:148mm;min-height:200mm;padding:14mm;text-align:center;border:3px solid #c9a45c;box-sizing:border-box}
  h1{font-size:30px;letter-spacing:.08em;margin:0 0 4px;color:#c9a45c}h2{font-size:20px;margin:0 0 16px;font-weight:600}
  .q{display:inline-block;background:#fff;padding:10px;border-radius:12px}.s{font-size:16px;line-height:1.6;margin-top:16px}
  b{color:#c9a45c}@media print{body{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body><div class="p">
  <h1>${esc(SHOP.name)}</h1><h2>🎟️ Kadi ya Uaminifu</h2><div class="q">${kdQrSvg(kdJoinLink(), 300)}</div>
  <div class="s">📱 <b>Scan</b> ujiunge bure<br>🛍️ Kila manunuzi ya <b>${fmt(KD.MIN)}+</b> = stempu 1<br>🎁 Stempu <b>${KD.GOAL}</b> = punguzo la <b>${KD.PCT}%</b><br>🤝 Mlete rafiki: yeye <b>${KD.REF_PCT}%</b>, wewe stempu 1 ya ziada</div>
  </div><script>setTimeout(function(){print()},400)<\/script></body></html>`);
  w.document.close();
}
function renderKadiPage() {
  kdPublishInfo();
  const all = kdCustomers();
  const q = (UI.kdQ || "").trim().toLowerCase();
  const nudged = STATE.settings.kadiNudged || {};
  const lost = all.filter((c) => kdDaysAgo(c.last) >= KD.WINBACK_DAYS && kdDaysAgo(nudged[c.phone]) >= KD.RENUDGE_DAYS).sort((a, b) => (a.last < b.last ? 1 : -1));
  const list = all.filter((c) => !q || (c.name + " " + c.phone + " " + kdShowPhone(c.phone) + " " + kdRefCode(c.phone)).toLowerCase().includes(q))
    .sort((a, b) => b.available - a.available || (a.last < b.last ? 1 : -1));
  const back = all.filter((c) => c.count >= 2).length;
  const gifts = all.reduce((a, c) => a + c.available, 0);
  const kpi = (ic, label, val, sub) => `<div class="kd-kpi"><div class="kd-kpi-ic">${ic}</div><div><div class="kd-kpi-v">${val}</div><div class="kd-kpi-l">${label}</div>${sub ? `<div class="kd-kpi-s">${sub}</div>` : ""}</div></div>`;
  return `
  <div class="kd-kpis">
    ${kpi("👥", "Wateja wa kadi", all.length.toLocaleString("en-US"), "")}
    ${kpi("🔁", "Wamerudi (mara 2+)", back.toLocaleString("en-US"), all.length ? Math.round((back / all.length) * 100) + "% ya wateja" : "")}
    ${kpi("🎁", "Zawadi zinazosubiri", gifts.toLocaleString("en-US"), `punguzo ${KD.PCT}%`)}
    ${kpi("📲", "Wa kurudishwa", lost.length.toLocaleString("en-US"), `siku ${KD.WINBACK_DAYS}+ bila kuja`)}
  </div>

  <div class="panel kd-rules">
    <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:center">
      <div class="kd-qr">${kdQrSvg(kdJoinLink(), 150)}</div>
      <div style="flex:1;min-width:220px">
        <h3 style="margin:0 0 6px">📱 QR ya kaunta</h3>
        <p style="font-size:13px;margin:0 0 8px;line-height:1.6">Mteja anascan, anajiunga kupitia WhatsApp. Ukiuza, andika namba yake ya simu kwenye <b>Sales</b> — stempu inaingia yenyewe.<br>
        🛍️ ${fmt(KD.MIN)}+ = stempu 1 · 🎁 stempu ${KD.GOAL} = punguzo ${KD.PCT}% · 🤝 rafiki: ${KD.REF_PCT}% + stempu 1 kwa aliyemleta</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 10px">
          <span style="font-size:12.5px">📲 WhatsApp ya duka:</span>
          <input id="kd-shop-phone" class="field field-sm" type="tel" inputmode="tel" style="max-width:180px;margin:0" placeholder="mf. 0613 122 700" value="${esc(kdShowPhone(kdShopPhone()))}" onchange="kdSetShopPhone(this.value)">
          ${kdShopPhone() ? "" : `<span style="font-size:11.5px;color:#b91c1c">⚠️ Weka namba — wateja wajiunge kupitia WhatsApp</span>`}
        </div>
        <button class="btn btn-sm btn-primary" onclick="kdPrintPoster()">🖨️ Chapisha bango la QR</button>
        <button class="btn btn-sm btn-ghost" onclick="kdCopy('${kdJoinLink()}')">🔗 Nakili link</button>
      </div>
    </div>
  </div>

  <div class="panel" style="margin-top:16px">
    <h3 style="margin:0 0 4px">📲 Warudishe wateja (${lost.length})</h3>
    <p style="font-size:12px;color:#8290a4;margin:0 0 10px">Hawajaja siku ${KD.WINBACK_DAYS} au zaidi. Bonyeza WhatsApp — ujumbe uko tayari, unaweza kuubadilisha kabla ya kutuma. Ukishamtumia, anaondoka hapa kwa siku ${KD.RENUDGE_DAYS}.</p>
    ${lost.length ? `<table class="recent-table" style="width:100%"><tbody>${lost.slice(0, 50).map((c) => `<tr>
      <td style="padding:8px 6px"><b>${esc(c.name)}</b><div style="font-size:11px;color:#8290a4">${kdShowPhone(c.phone)}</div></td>
      <td style="padding:8px 6px;font-size:12px">Mara ya mwisho: ${esc(c.last)}<div style="font-size:11px;color:#8290a4">siku ${kdDaysAgo(c.last)} · ${kdDots(c.progress)}</div></td>
      <td style="padding:8px 6px;text-align:right"><button class="btn btn-sm btn-primary" onclick="kdWinBack('${c.phone}')">📲 WhatsApp</button></td></tr>`).join("")}</tbody></table>`
      : `<p class="empty-note">✅ Hakuna mteja aliyepotea kwa sasa.</p>`}
  </div>

  <div class="panel" style="margin-top:16px">
    <h3 style="margin:0 0 10px">🎟️ Wateja wa kadi (${all.length})</h3>
    <input id="kd-q" class="field field-sm" type="search" autocomplete="off" style="max-width:280px;margin-bottom:10px" placeholder="🔍 Tafuta jina, simu au code…" value="${esc(UI.kdQ || "")}" oninput="UI.kdQ=this.value;softRerender();">
    ${list.length ? `<table class="recent-table" style="width:100%"><tbody>${list.slice(0, UI.kdShown || 50).map((c) => `<tr>
      <td style="padding:8px 6px"><b>${esc(c.name)}</b><div style="font-size:11px;color:#8290a4">${kdShowPhone(c.phone)} · code ${kdRefCode(c.phone)}</div></td>
      <td style="padding:8px 6px">${kdDots(c.progress)} <span style="font-size:12px">${c.progress}/${KD.GOAL}</span>${c.available ? ` <span class="kd-badge">🎁 ${c.available > 1 ? c.available + " × " : ""}${KD.PCT}%</span>` : ""}
        <div style="font-size:11px;color:#8290a4">amekuja mara ${c.count}${c.bonus ? ` · amewaleta ${c.bonus}` : ""} · ${esc(c.last)}</div></td>
      <td style="padding:8px 6px;text-align:right;white-space:nowrap"><button class="btn btn-sm btn-ghost" onclick="kdSendCard('${c.phone}')">📲 Tuma kadi</button></td></tr>`).join("")}</tbody></table>
      ${list.length > (UI.kdShown || 50) ? `<button class="btn btn-ghost" style="width:100%;margin-top:6px" onclick="UI.kdShown=(UI.kdShown||50)+50;rerender();">⬇️ Onyesha zaidi</button>` : ""}`
      : `<p class="empty-note">${q ? "Hakuna anayelingana." : "Bado hakuna mteja wa kadi. Ukiuza kwenye Sales, andika namba ya simu ya mteja."}</p>`}
  </div>`;
}
function kdCopy(t) { try { navigator.clipboard.writeText(t); UI.toastMsg = "🔗 Link imenakiliwa"; } catch (e) { prompt("Nakili link:", t); } rerender(); }

/* ---------- unganisha kwenye ukurasa wa Sales ---------- */
if (typeof renderPage === "function") {
  const _kdRenderPage = renderPage;
  renderPage = function (page) {
    if (page === "kadi") return kdOn() ? renderKadiPage() : _kdRenderPage("dashboard");
    let html = _kdRenderPage.apply(this, arguments);
    if (page === "sales" && kdOn() && UI.saleForm) {
      html = html.replace(/(<input id="sl-customer"[^>]*>)/, "$1" + kdSaleBox());
      if (UI.kdLastCard && UI.saleMsg && UI.saleMsg.ok) {
        const lc = UI.kdLastCard;
        html = html.replace(/(<p class="settings-msg ok">[\s\S]*?<\/p>)/, `$1<div class="kd-note kd-gift" style="margin-top:6px">${lc.isNew ? "🆕 Mteja mpya wa kadi! " : ""}Mtumie kadi yake: <button type="button" class="btn btn-sm btn-primary" onclick="kdSendCard('${lc.phone}')">📲 Tuma kadi WhatsApp</button></div>`);
      }
    }
    return html;
  };
}

(function kdStyles() {
  const css = `.kd-box{margin:8px 0 10px;padding:10px 12px;border:1px dashed #c9a45c;border-radius:10px;background:rgba(201,164,92,.07)}
  .kd-title{font-weight:700;font-size:13.5px;margin-bottom:6px}.kd-title span{font-weight:400;font-size:11.5px;color:#8290a4}
  .kd-note{font-size:12.5px;margin-top:6px;line-height:1.6}.kd-note .btn{margin-left:4px}.kd-bad{color:#b91c1c}.kd-ok{color:#047857}
  .kd-gift{background:rgba(201,164,92,.14);border-radius:8px;padding:6px 8px}
  .kd-dots{color:#c9a45c;letter-spacing:2px;font-size:13px}.kd-badge{display:inline-block;font-size:11px;font-weight:700;padding:2px 8px;border-radius:20px;background:#c9a45c;color:#111}
  .kd-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin-bottom:16px}
  .kd-kpi{display:flex;gap:10px;align-items:center;padding:14px;border-radius:12px;background:var(--paper,#fff);border:1px solid var(--line,#e5e7eb)}
  .kd-kpi-ic{font-size:24px}.kd-kpi-v{font-size:20px;font-weight:800}.kd-kpi-l{font-size:12px;color:#8290a4}.kd-kpi-s{font-size:11px;color:#c9a45c}
  .kd-qr{background:#fff;padding:6px;border-radius:10px;border:2px solid #c9a45c;line-height:0}`;
  const s = document.createElement("style"); s.id = "kd-css"; s.textContent = css; document.head.appendChild(s);
})();
