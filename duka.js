/* =====================================================================
   MSANGO MADUKA — kiini cha pamoja (core)  · duka.js v6
   Kurasa 4 zinasoma faili hili:
     index.html  → Wadai na Stock ya mteja        (?duka=CODE)
     pos.html    → POS ya mteja                     (?duka=CODE)
     kiwanda.html→ Kiwanda: tengeneza/badilisha mifumo (msimamizi)
     ofisi.html  → Ofisi: kumbukumbu za wateja + malipo (msimamizi)
   Data (Firestore, project msango--maduka-a-town):
     shops/{code}            → mfumo wa mteja: vipengele, chapa, muda wa malipo
     shops/{code}/data/*     → data ya duka lenyewe (bidhaa, madeni, mauzo…)
     brands/{code}           → jina na rangi (inaonekana kabla ya kuingia)
     clients/{id}            → kumbukumbu za Ofisi (CRM)
     settings/public         → namba ya malipo, n.k. (wateja wanaisoma)
     settings/crm            → mipangilio ya Ofisi (msimamizi tu)
   ===================================================================== */
const firebaseConfig = {
  apiKey: "AIzaSyDE4CyCyhI2dFUvkIJNXB0Fz5oBpGLRA4Y",
  authDomain: "msango--maduka-a-town.firebaseapp.com",
  projectId: "msango--maduka-a-town",
  storageBucket: "msango--maduka-a-town.firebasestorage.app",
  messagingSenderId: "357014773049",
  appId: "1:357014773049:web:7a2097fd707cca9aa19ce8",
};
const ADMIN_EMAIL = "ericemmanuelmsango2004@gmail.com";
const DAY = 864e5;

/* ---------- vipengele (features) ambavyo kila mfumo unaweza kuwa navyo ---------- */
const FEATURES = [
  // [key, jina, kundi]
  ["owed", "Wadaiwa — wateja wanaokudai", "Wadai"],
  ["owe", "Wadai — wasambazaji unaowadai", "Wadai"],
  ["products", "Bidhaa na bei", "Wadai"],
  ["mainstore", "Stock ya dukani", "Wadai"],
  ["godown", "Godown / stoo ya pili", "Wadai"],
  ["sales", "Mauzo (ndani ya Wadai)", "Wadai"],
  ["reports", "Ripoti", "Wadai"],
  ["ripotiMteja", "Ripoti ya mteja — kwa siku, kwa mteja, History na PDF", "Wadai"],
  ["mauzoFolda", "Mauzo kwa folda — siku → faili la kila mteja (Print, PDF, Futa)", "Wadai"],
  ["ripotiMpya", "Ripoti mpya — folda za siku zenye faida/hasara, Kila Bidhaa, tafuta mteja", "Wadai"],
  ["futaKabisa", "Kufuta mauzo kabisa (andika FUTA) — hakuna History wala Rudisha", "Wadai"],
  ["vifaaNet", "Vifaa vinavyotumia mfumo + onyo la internet dhaifu", "Wadai"],
  ["haririMzigo", "Hariri mzigo uliopokelewa na stock (Dukani + Godown) — jina, idadi, buying price", "Wadai"],
  ["ripotiStock", "Ripoti ya stock — thamani ya stock iliyopo + historia ya mizigo (Print, PDF, Excel)", "Wadai"],
  ["alerts", "Tahadhari (madeni + stock ndogo)", "Wadai"],
  ["pos", "POS ya mauzo", "POS"],
  ["jumla", "Bei za jumla kwenye POS", "POS"],
  ["posMadeni", "Madeni kwenye POS", "POS"],
  ["matumizi", "Matumizi (expenses)", "POS"],
  ["funga", "Kufunga siku", "POS"],
  ["whatsapp", "Risiti kwa WhatsApp", "POS"],
  ["ripoti", "Ripoti za faida (POS)", "POS"],
];
const BASE_F = ["owed", "owe", "products", "mainstore", "reports", "alerts", "ripotiStock"];   // ripotiStock: imewashwa kwa maduka yote; inaweza kuzimwa Kiwandani
const OPT_IN_F = ["ripotiMteja", "mauzoFolda", "ripotiMpya", "futaKabisa", "vifaaNet", "haririMzigo"];   // never switched on by an edition — the owner turns it on in Kiwanda for clients who want it
const EDITIONS = {
  mali:  { name: "Mali Yangu", price: 15000, users: 1,   f: BASE_F },
  duka:  { name: "DukaSmart",  price: 30000, users: 3,   f: BASE_F.concat(["sales", "pos", "posMadeni", "matumizi", "funga", "whatsapp"]) },
  stoki: { name: "StokiPesa",  price: 45000, users: 6,   f: BASE_F.concat(["sales", "pos", "posMadeni", "matumizi", "funga", "whatsapp", "godown", "jumla"]) },
  pro:   { name: "Hesabu Pro", price: 60000, users: 999, f: FEATURES.map((x) => x[0]).filter((k) => !OPT_IN_F.includes(k)) },
};
function presetFeatures(edition) { const e = EDITIONS[edition] || EDITIONS.duka; const o = {}; FEATURES.forEach(([k]) => (o[k] = e.f.includes(k))); return o; }

/* ---------- 🎨 MIUNDO (themes) — Katalogi, Kiwanda na mifumo ya wateja zinasoma hapa ---------- */
const THEMES = {
  asili:    { name: "Asili", tier: "msingi", mood: "Safi na rahisi — kwa kila biashara", dark: false,
              bg: "#f3f6fa", surface: "#ffffff", ink: "#172033", muted: "#6b7280", line: "#dfe4ec", side: "#0b1b30", accent: "#1677ff", accent2: "#08b66c", fd: "Archivo", fb: "IBM Plex Sans" },
  dhahabu:  { name: "Usiku wa Dhahabu", tier: "premium", mood: "Kifahari cha usiku — hoteli, vito, boutique za hadhi", dark: true,
              bg: "#121110", surface: "#1c1a17", ink: "#f3ede1", muted: "#a99f8c", line: "#2e2a23", side: "#0a0908", accent: "#c9a45c", accent2: "#e8d3a2", fd: "Cormorant Garamond", fb: "Manrope" },
  zumaridi: { name: "Zumaridi", tier: "premium", mood: "Kijani cha heshima na krimu — famasia, kliniki, maduka makubwa", dark: false,
              bg: "#f4efe4", surface: "#fffdf8", ink: "#16302a", muted: "#5f6e66", line: "#e2d9c6", side: "#0f3d33", accent: "#0f6b55", accent2: "#c8a24a", fd: "Fraunces", fb: "Manrope" },
  kifalme:  { name: "Kifalme", tier: "premium", mood: "Zambarau ya kifalme na shampeni — saluni, spa, urembo", dark: false,
              bg: "#f6f1f4", surface: "#ffffff", ink: "#2a1328", muted: "#74606f", line: "#e7dbe3", side: "#3b1f3a", accent: "#7b2f6e", accent2: "#d8b26e", fd: "Playfair Display", fb: "DM Sans" },
  bahari:   { name: "Bahari", tier: "premium", mood: "Bluu ya kina na mchanga — wasambazaji, logistics, kampuni", dark: false,
              bg: "#eef3f7", surface: "#ffffff", ink: "#0b2033", muted: "#5a6b7c", line: "#d9e3ec", side: "#0b2a4a", accent: "#1d5f99", accent2: "#e0b77a", fd: "Archivo", fb: "IBM Plex Sans" },
  waridi:   { name: "Waridi", tier: "premium", mood: "Rose gold laini — boutique, mavazi, vipodozi", dark: false,
              bg: "#fbf3f1", surface: "#ffffff", ink: "#3a2a2e", muted: "#86717a", line: "#efdfdb", side: "#4a2f35", accent: "#b76e79", accent2: "#e7c3b8", fd: "Marcellus", fb: "Nunito Sans" },
  theluji:  { name: "Theluji", tier: "premium", mood: "Nyeupe ya kisasa na grafiti — electronics, ofisi, maduka ya kisasa", dark: false,
              bg: "#fafaf7", surface: "#ffffff", ink: "#1e1e1e", muted: "#6e6e68", line: "#e6e6e0", side: "#1e1e1e", accent: "#1e1e1e", accent2: "#b8b8b0", fd: "DM Serif Display", fb: "Karla" },
  kitenge:  { name: "Kitenge", tier: "premium", mood: "Rangi za Kiafrika — mgahawa, utalii, biashara zenye nguvu", dark: false,
              bg: "#f7efe3", surface: "#fffaf2", ink: "#2b1a10", muted: "#7a6352", line: "#eadbc4", side: "#2d2a6e", accent: "#c4572a", accent2: "#e3a72f", fd: "Bricolage Grotesque", fb: "Work Sans" },
  mkaa:     { name: "Mkaa na Moto", tier: "premium", mood: "Giza la kitaalamu na kaharabu — supermarket za usiku, bar, lounge", dark: true,
              bg: "#15171a", surface: "#1f2226", ink: "#e8eaed", muted: "#9aa1a9", line: "#2c3036", side: "#0f1113", accent: "#f59e0b", accent2: "#fbbf24", fd: "Sora", fb: "Manrope" },
};
/* ---------- 🎨 SETI ZA RANGI 3 — kanuni ya 60‑30‑10 ----------
   60% mandhari (rangi nyepesi), 30% rangi kuu (pembeni, juu, kadi za takwimu), 10% msisitizo (vitufe, ikoni, chati).
   [key, jina, rangi ya 1, rangi ya 2, msisitizo, inafaa kwa] */
const PALETTES = [
  ["gari", "Built Differently", "#1C1C1E", "#1F4D3A", "#C1121F", "spea, magari, gereji"],
  ["studio", "Creative Studio", "#2B2B2B", "#F4E04D", "#8B5CF6", "studio, matangazo, vijana"],
  ["amani", "Inner Peace", "#4E342E", "#E6C98F", "#C2410C", "kahawa, mgahawa, samani"],
  ["neon", "Human Next", "#0B0B0F", "#1E88C9", "#FF2E88", "simu, electronics, tech"],
  ["polepole", "Slow Power", "#3B1D3A", "#E6E9EF", "#F2A900", "boutique, vipodozi, sanaa"],
  ["dansi", "Choreo Class", "#5B4033", "#D6D6DC", "#B9A3E3", "saluni, spa, mitindo"],
  ["kasi", "Creative Momentum", "#2D2A5A", "#C4B5FD", "#E53935", "shule, matukio, burudani"],
  ["sauti", "Sound Waves", "#0B0B0F", "#D4FF3A", "#FF2BB5", "muziki, bar, vijana"],
  ["mtazamo", "Change of Perspective", "#14532D", "#F5EEDC", "#E23D28", "maduka makubwa, kilimo"],
  ["ishara", "Signal Red", "#2E3238", "#C9CED6", "#E10600", "vifaa, hardware, karakana"],
  ["urembo", "Deeper Beauty", "#0B0B12", "#5B21B6", "#22D3EE", "urembo, vito, premium"],
  ["hai", "Spaces Alive", "#4A3527", "#8BAE7C", "#D98E04", "nyumba, hoteli, lodge"],
  ["bustani", "Orchard Market", "#2F5D2B", "#F7D9C4", "#C62828", "matunda, supermarket, chakula"],
  ["lotus", "Lotus", "#1E3B30", "#EDE3D1", "#B39DDB", "famasia, kliniki, afya"],
  ["krimu", "Cream", "#4A1E3A", "#D9A5B3", "#C8553D", "mikate, ice cream, keki"],
];
function dukaPaletteKeys() { return PALETTES.map((p) => p[0]); }
function hexRgb(h) { const n = parseInt(String(h).slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function hexMix(a, b, t) { const x = hexRgb(a), y = hexRgb(b); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join(""); }
function hexLum(h) { const c = hexRgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
/* seti → muundo kamili (kama THEMES) */
function paletteTheme(key) {
  const p = PALETTES.find((x) => x[0] === key); if (!p) return null;
  const [, name, c1, c2, acc] = p;
  let side = hexLum(c1) <= hexLum(c2) ? c1 : c2; const other = side === c1 ? c2 : c1;
  if (hexLum(side) > 0.12) side = hexMix(side, "#000000", 0.45);           // pembeni pawe na giza la kutosha kwa maandishi meupe
  return { name, tier: "palette", palette: key, dark: false, bg: hexMix(other, "#ffffff", 0.9), surface: "#ffffff", ink: "#172033", muted: "#6b7280",
    line: hexMix(other, "#ffffff", 0.7), side, accent: acc, accent2: other, accentInk: hexLum(acc) > 0.42 ? "#111111" : "#ffffff", fd: "Archivo", fb: "IBM Plex Sans", c: [c1, c2, acc] };
}
function themeFonts(t) { return [t.fd, t.fb].filter((v, i, a) => v && a.indexOf(v) === i); }
function fontHref(fams) { return "https://fonts.googleapis.com/css2?" + fams.map((f) => "family=" + f.replace(/ /g, "+") + ":wght@400;500;600;700").join("&") + "&display=swap"; }
function shade(hex, amt) { const n = parseInt(hex.slice(1), 16); const c = (x) => Math.max(0, Math.min(255, x + amt)); return "#" + [c(n >> 16), c((n >> 8) & 255), c(n & 255)].map((v) => v.toString(16).padStart(2, "0")).join(""); }
/* Paka muundo kwenye Wadai (app="wadai") au POS (app="pos") */
function applyTheme(key, color, obj) {
  const t = obj || THEMES[key]; if (!t) return false;
  const side = color && /^#[0-9a-f]{6}$/i.test(color) && key === "asili" ? color : t.side;
  let link = document.getElementById("ms-theme-font");
  if (!link) { link = document.createElement("link"); link.id = "ms-theme-font"; link.rel = "stylesheet"; document.head.appendChild(link); }
  link.href = fontHref(themeFonts(t));
  if (t.dark) document.documentElement.setAttribute("data-theme", "dark");
  const fb = `'${t.fb}',system-ui,-apple-system,'Segoe UI',sans-serif`, fd = `'${t.fd}',Georgia,serif`;
  const css = `
  :root{--navy:${side};--navy2:${shade(side, 18)};--blue:${t.accent};--teal:${t.accent};--teal-d:${shade(t.accent, -24)};--amber:${t.accent2}}
  ${t.dark ? "" : `:root{--paper:${t.bg};--paper-alt:${shade(t.bg, -6)};--bg:${t.bg};--card:${t.surface};--ink:${t.ink};--line:${t.line};--mute:${t.muted}}`}
  ${t.dark ? `html[data-theme="dark"]{--paper:${t.bg};--paper-alt:${t.surface};--bg:${t.bg};--card:${t.surface};--ink:${t.ink};--line:${t.line};--mute:${t.muted}}
  html[data-theme="dark"] .login-card,html[data-theme="dark"] .panel,html[data-theme="dark"] .column,html[data-theme="dark"] .card,html[data-theme="dark"] .field,html[data-theme="dark"] .entry-form,html[data-theme="dark"] [style*="background:#fff"]{background:${t.surface}!important;border-color:${t.line}!important}` : ""}
  *{font-family:${fb}}
  h1,h2,.logo,.logo h2,.login-card h1,.login-card h2,.top .t,.kpi b,.stat b{font-family:${fd}!important;letter-spacing:.01em}
  .btn-primary,.btn-p,.menu li.active,.menu li:hover{background:${t.accent}!important;color:${t.accentInk || (t.dark || key === "theluji" ? (t.dark ? "#111" : "#fff") : "#fff")}!important}
  .sidebar,.top,.topbar,.login-wrap{background:${side}!important}
  ${t.palette ? `/* 60‑30‑10: kadi za takwimu = rangi kuu, vitufe/ikoni/chati = msisitizo */
  .db{--dbacc:${t.accent};--dbb1:${hexMix(t.accent, "#ffffff", 0.72)};--dbb2:${t.accent}}
  .db-kc{background:linear-gradient(135deg,${side},${hexMix(side, t.accent2, 0.28)})!important}
  .db-kc.orange,.db-kc.purple{background:linear-gradient(135deg,${hexMix(side, "#000000", 0.15)},${side})!important}
  .db-kt{background:${hexMix(t.accent, side, 0.55)}!important}
  .db-btn.pri,.db-ed{background:${t.accent}!important;border-color:${t.accent}!important;color:${t.accentInk}!important}
  .db-hbbar i,.db-meter i{background:${t.accent}!important}
  .db-ai.blue{background:${side}!important}.db-ai.purple{background:${hexMix(side, t.accent, 0.4)}!important}` : ""}`;
  let st = document.getElementById("ms-theme-css");
  if (!st) { st = document.createElement("style"); st.id = "ms-theme-css"; document.head.appendChild(st); }
  st.textContent = css;
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", side);
  return true;
}

/* ---------- 🏢 AINA ZA BIASHARA (industries) ---------- */
const INDUSTRIES = {
  spea:      { name: "Spea & Hardware", status: "ipo", theme: "asili", nav: ["Uza", "Spea", "Stock", "Madeni", "Ripoti"], kpi: [["Mauzo leo", "1,240,000"], ["Madeni", "3,450,000"], ["Stock ndogo", "12"]], list: ["Brake pad Boxer", "Chain set TVS", "Plug NGK"], extra: ["Bei za jumla na rejareja", "Godown", "Madeni ya mafundi"] },
  supermarket:{ name: "Supermarket & Mini market", status: "ipo", theme: "mkaa", nav: ["Kaunta", "Bidhaa", "Zamu", "Wasambazaji", "Ripoti"], kpi: [["Mauzo leo", "2,860,000"], ["Risiti", "184"], ["Zinazoisha", "23"]], list: ["Sukari 1kg", "Mafuta 3L", "Mchele 5kg"], extra: ["Kaunta ya haraka + barcode", "Zamu na droo ya pesa", "Wasambazaji na manunuzi"] },
  hoteli:    { name: "Hoteli & Lodge", status: "ipo", theme: "dhahabu", nav: ["Vyumba", "Booking", "Wageni", "Bili", "Ripoti"], kpi: [["Vyumba vyenye wageni", "18/24"], ["Wanaoingia leo", "6"], ["Mapato leo", "1,450,000"]], list: ["Chumba 104 · Deluxe · John M.", "Chumba 207 · Single · Wazi", "Chumba 301 · Suite · Usafi"], extra: ["Ramani ya vyumba", "Booking na check-in/out", "Folio ya mgeni", "Usafi (housekeeping)"] },
  mgahawa:   { name: "Mgahawa & Bar", status: "ipo", theme: "kitenge", nav: ["Meza", "Oda", "Jikoni", "Menyu", "Ripoti"], kpi: [["Oda wazi", "8"], ["Mauzo leo", "940,000"], ["Meza zenye watu", "6/14"]], list: ["Meza 4 · Pilau x2", "Meza 7 · Chips kuku", "Take-away · Chai"], extra: ["Oda kwa meza", "Skrini ya jikoni na bar", "Menyu na bei", "Bili kugawanywa"] },
  famasia:   { name: "Famasia & Duka la dawa", status: "ipo", theme: "zumaridi", nav: ["Uza", "Dawa", "Zinaisha muda", "Vyeti", "Ripoti"], kpi: [["Mauzo leo", "680,000"], ["Zinaisha ≤ siku 90", "9"], ["Stock ndogo", "14"]], list: ["Amoxicillin 500mg", "Paracetamol", "ORS"], extra: ["Batch na tarehe ya kuisha (FEFO)", "Tahadhari ya dawa kuisha muda", "Dawa za cheti (prescription)"] },
  saluni:    { name: "Saluni, Spa & Urembo", status: "ipo", theme: "kifalme", nav: ["Miadi", "Kaunta", "Huduma", "Wateja", "Ripoti"], kpi: [["Miadi leo", "15"], ["Mapato leo", "420,000"], ["Kamisheni", "84,000"]], list: ["10:00 · Rasta · Neema", "11:30 · Manicure · Asha", "13:00 · Kunyoa · Juma"], extra: ["Kalenda ya miadi kwa kila mhudumu", "Kamisheni ya kila mhudumu", "Kumbukumbu za wateja"] },
  mitindo:   { name: "Mitindo & Mavazi (Wadai)", status: "ipo", theme: "dhahabu", nav: ["Dashboard", "Debtors", "Products", "Dukani", "Sales"], kpi: [["Mauzo leo", "860,000"], ["Vipande", "1,240"], ["Madeni", "420,000"]], list: ["Jeans Slim · Wanaume", "Gauni la Harusi · Wanawake", "Raba Air · Viatu & Raba"], extra: ["Mfumo kamili wa Wadai (Debtors, Creditors, Dukani, Godown, Sales, Matumizi, Ripoti)", "Makundi ya mitindo: Wanaume, Wanawake, Viatu & Raba, Boys, Girls, Watoto, Accessories", "Muundo wa kifahari nyeusi na dhahabu"] },
  boutique:  { name: "Boutique & Mavazi", status: "ipo", theme: "waridi", nav: ["Uza", "Mavazi", "Wateja", "Marejesho", "Ripoti"], kpi: [["Mauzo leo", "760,000"], ["Vipande", "1,240"], ["Wateja wa kudumu", "86"]], list: ["Gauni · M · Nyekundu", "Suti · 42 · Nyeusi", "Viatu · 39 · Kahawia"], extra: ["Saizi na rangi kwa kila bidhaa", "Pointi za wateja", "Kubadilisha (exchange)"] },
  simu:      { name: "Simu & Electronics", status: "ipo", theme: "theluji", nav: ["Uza", "Bidhaa", "IMEI", "Matengenezo", "Ripoti"], kpi: [["Mauzo leo", "3,900,000"], ["Simu stock", "48"], ["Warranty hai", "131"]], list: ["Samsung A15 · IMEI 35…21", "Tecno Spark 20", "Earphones JBL"], extra: ["IMEI / serial kwa kila kipande", "Warranty na marejesho", "Matengenezo (repair tickets)"] },
  msambazaji:{ name: "Msambazaji / Wholesale", status: "ipo", theme: "bahari", nav: ["Oda", "Maduka", "Njia", "Ankara", "Ripoti"], kpi: [["Oda leo", "37"], ["Madeni ya maduka", "18,200,000"], ["Njia hai", "5"]], list: ["Duka la Mama Neema", "Kirumba Traders", "Igoma Shop"], extra: ["Mikopo kwa maduka", "Njia na wauzaji", "Ankara (invoice)"] },
};
/* biashara isiyo spea inatumia pakiti yake (pakiti.html) */
/* biashara zinazotumia mfumo wa Wadai (index.html) badala ya pakiti */
const WADAI_INDUSTRIES = ["spea", "mitindo"];
function isPackShop(s) { s = s || SHOP; return !!(s && s.industry && !WADAI_INDUSTRIES.includes(s.industry) && INDUSTRIES[s.industry]); }
/* duka la mitindo (nguo, viatu, raba…) kwenye mfumo wa Wadai */
function isFashionShop(s) { s = s || SHOP || PRE_BRAND; return !!(s && s.industry === "mitindo"); }
function packRedirect() { if (isPackShop() && !/pakiti\.html/.test(location.pathname)) { location.replace("pakiti.html?duka=" + SHOP.code); return true; } return false; }

/* ---------- 💎 VIPENGELE VYA ZIADA (premium / enterprise) — bei ni mapendekezo ---------- */
const ADDONS = [
  // [key, jina, tier, bei/mwezi, hali]
  ["theme", "Muundo wa kifahari (rangi, fonti, nembo)", "premium", 15000, "ipo"],
  ["barcode", "Kusoma barcode kwa kamera ya simu", "premium", 10000, "inajengwa"],
  ["printer", "Risiti kwa printer ndogo ya Bluetooth (58mm)", "premium", 5000, "inajengwa"],
  ["sms", "SMS za kukumbusha madeni (+ gharama ya SMS)", "premium", 10000, "inajengwa"],
  ["loyalty", "Pointi za wateja (loyalty)", "premium", 10000, "inajengwa"],
  ["matawi", "Matawi mengi + ripoti ya pamoja (kwa tawi)", "enterprise", 30000, "inajengwa"],
  ["roles", "Ruhusa za kina kwa kila mfanyakazi", "enterprise", 10000, "inajengwa"],
  ["domain", "Link yake mwenyewe (mf. dukalake.co.tz)", "enterprise", 15000, "inajengwa"],
  ["ai", "Msaidizi wa AI — uchambuzi wa mauzo kwa Kiswahili", "enterprise", 25000, "inajengwa"],
];

/* ---------- 🚀 HUDUMA ZA KIPEKEE (AI + chapa) — zinauzwa kutoka Kiwanda, bei ni mapendekezo ----------
   [key, jina, aina ("once" = mara moja | "month" = kila mwezi), bei, skill ya Claude inayoifanya] */
const SERVICES = [
  ["brandkit", "🎨 Brand kit: majina, logo 6 za kuchagua, rangi, kadi ya biashara", "once", 100000, "brand-kit-duka"],
  ["picha", "📸 Picha za bidhaa za kitaalamu (bidhaa 20)", "once", 40000, "studio-picha-bidhaa"],
  ["video", "🎬 Video ya tangazo la duka (sek 45, wima, Kiswahili)", "once", 25000, ""],
  ["msaidiziSetup", "🤖 Kuweka Msaidizi wa AI (seva, SMS, simu, dashboard)", "once", 150000, "msaidizi-deploy"],
  ["msaidiziSms", "💬 Msaidizi wa SMS: ripoti ya asubuhi, kumbusho la madeni", "month", 20000, "msaidizi-deploy"],
  ["msaidiziKamili", "📞 Msaidizi Kamili: + simu za sauti, oda kwa msambazaji", "month", 70000, "msaidizi-deploy"],
  ["matangazo", "📣 Matangazo ya mitandao kila wiki (reels 2)", "month", 30000, "studio-picha-bidhaa"],
  ["mafunzo", "🎓 Mafunzo ya ziada ya wafanyakazi (saa 1)", "once", 20000, "warsha-ai-mwanza"],
];

/* ---------- hali ya ukurasa huu ---------- */
let SHOP = null;            // mfumo unaofanyiwa kazi
let IS_ADMIN = false;
let IS_STAFF = false;       // mfanyakazi wa Kiwanda (settings/staff): anaona na kutengeneza, hagusi bei, muda wala kufuta
let SHOP_VIA_ADMIN = false; // msimamizi anaangalia mfumo wa mteja (tab yake)
let SHOP_MISSING = false;
let PUBLIC = {};            // settings/public (namba ya malipo…)
const DUKA_HOOK = { rerender: null, pri: "btn btn-primary", ghost: "btn btn-ghost", panel: "panel" };
const URL_SHOP = (() => { const m = location.search.match(/[?&]duka=([a-z0-9-]+)/i); return m ? m[1].toLowerCase() : ""; })();
const CLIENT_MODE = true;

function ed() {
  if (!SHOP) { const all = {}; FEATURES.forEach(([k]) => (all[k] = true)); return { name: "E.E.MSANGO", users: 999, f: all, pos: true, jumla: true, stores: true, profit: true, price: 0 }; }
  const base = EDITIONS[SHOP.edition] || EDITIONS.duka;
  const f = { ...presetFeatures(SHOP.edition), ...(SHOP.features || {}) };
  return { name: base.name, price: SHOP.monthly || base.price, users: SHOP.users || base.users, f,
    pos: !!f.pos, jumla: !!f.jumla, stores: !!f.godown, profit: !!f.ripoti };
}
function has(k) { return !!ed().f[k]; }
function bizName() { return SHOP ? (SHOP.name || "") : "MSANGO MADUKA"; }
/* email ya kuingia: ondoa nafasi (hata katikati — simu huziongeza), herufi ndogo, koma → nukta */
function dukaEmail(s) { return String(s || "").replace(/\s+/g, "").toLowerCase().replace(/,/g, ".").replace(/\.+$/, ""); }
function dukaEmailOk(s) { return /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(s); }
const DUKA_EMAIL_BAD = "Email si sahihi — iandike kama jina@gmail.com (bila nafasi, iwe na @ na .com).";
function dukaEsc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function dukaRerender() { if (DUKA_HOOK.rerender) DUKA_HOOK.rerender(); }
function dukaSlug(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 30); }
function fmtDate(ms) { if (!ms) return "—"; const d = new Date(ms); return d.toLocaleDateString("sw-TZ", { day: "numeric", month: "short", year: "numeric" }); }
function daysLeft(s) { s = s || SHOP; if (!s || !s.paidUntil) return null; return Math.ceil((s.paidUntil - Date.now()) / DAY); }
function isExpired(s) { s = s || SHOP; return !!s && !(s.paidUntil > Date.now()); }
function baseUrl() { return location.origin + location.pathname.replace(/[^/]*$/, ""); }
function shopLink(code, page) { return baseUrl() + (page || "") + "?duka=" + code; }
/* link kuu ya mfumo wa mteja: pakiti kwa biashara zenye pakiti, Wadai kwa spea */
function systemLink(s) { return shopLink(s.code, isPackShop(s) ? "pakiti.html" : ""); }
/* keep ?duka=CODE when moving between Wadai and POS */
function dukaHref(page) { const code = (SHOP && SHOP.code) || URL_SHOP; return (page || "./") + (code ? "?duka=" + code : ""); }

/* ---------- chapa (brand): jina + rangi ---------- */
let PRE_BRAND = null;  // brands/{URL_SHOP} — before login
function loadPreBrand() {
  if (!URL_SHOP) return Promise.resolve(null);
  return db.collection("brands").doc(URL_SHOP).get().then((d) => { PRE_BRAND = d.exists ? d.data() : null; if (PRE_BRAND && PRE_BRAND.industry && !WADAI_INDUSTRIES.includes(PRE_BRAND.industry) && INDUSTRIES[PRE_BRAND.industry] && !/pakiti\.html/.test(location.pathname)) { location.replace("pakiti.html?duka=" + URL_SHOP); return PRE_BRAND; } applyBrand(PRE_BRAND); dukaRerender(); return PRE_BRAND; }).catch(() => null);
}
function applyBrand(b) {
  b = b || (SHOP && SHOP.brand) || null;
  // duka la mitindo: nyeusi na dhahabu kama halijachagua muundo mwingine wa kifahari
  if (isFashionShop(SHOP || b) && !(b && b.palette) && (!b || !b.theme || b.theme === "asili" || b.theme === "waridi")) b = { ...(b || {}), theme: "dhahabu" };
  const color = b && b.color;
  const pal = b && b.palette && paletteTheme(b.palette);
  if (pal) {
    applyTheme("palette", null, pal);
    const name = (b && b.name) || (SHOP && SHOP.name);
    if (name && DUKA_HOOK.titleSuffix != null) document.title = name + DUKA_HOOK.titleSuffix;
    return;
  }
  const premium = b && b.theme && b.theme !== "asili" && THEMES[b.theme];
  if (premium) applyTheme(b.theme, color);
  else if (b && b.theme === "asili") applyTheme("asili", color);
  fashionCss(isFashionShop(SHOP || b) && premium ? THEMES[b.theme] : null);
  if (!premium && color && /^#[0-9a-f]{6}$/i.test(color)) {
    document.documentElement.style.setProperty("--navy", color);
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", color);
  }
  const name = (b && b.name) || (SHOP && SHOP.name);
  if (name && DUKA_HOOK.titleSuffix != null) document.title = name + DUKA_HOOK.titleSuffix;
}
/* 👗 Duka la mitindo: kadi, vitufe na tabo zote kwa rangi za muundo (dhahabu) — si bluu/kijani/zambarau za spea */
function fashionCss(t) {
  let st = document.getElementById("ms-fashion-css");
  if (!t) { if (st) st.remove(); return; }
  if (!st) { st = document.createElement("style"); st.id = "ms-fashion-css"; document.head.appendChild(st); }
  const a = t.accent, a2 = t.accent2, sf = t.surface, ln = t.line, ink = t.dark ? "#111" : "#fff";
  st.textContent = `
  html .db,html[data-theme="dark"] .db{--dbp:${sf};--dbp2:${shade(sf, t.dark ? 8 : -6)};--dbl:${ln};--dbl2:${ln};--dbm:${t.muted};--dbi:${t.ink};--dba:${a};--dbacc:${a};--dbb1:${a2};--dbb2:${a}}
  html .db-btn.pri,html[data-theme="dark"] .db-btn.pri{color:${ink}!important}
  .db-kc{background:linear-gradient(135deg,${sf},${shade(sf, 14)})!important;border:1px solid ${ln}!important;box-shadow:none!important}
  .db-kc .db-kl,.db-kc .db-ks{color:${t.muted}!important}.db-kc .db-kv{color:${a2}!important}
  .db-kt{background:${a}!important;color:${ink}!important}
  .db-btn.pri,.db-ed,.mode-btn.active,html[data-theme="dark"] .mode-btn.active,.chip-btn.active,html[data-theme="dark"] .chip-btn.active{background:${a}!important;border-color:${a}!important;color:${ink}!important}
  .icon-btn[style*="1677ff"]{color:${a}!important}
  .pk-price,.tc-qty{color:${a2}!important}
  .pick-tile{border-color:${ln}!important}.pick-tile.on{border-color:${a}!important;box-shadow:0 0 0 2px ${a}55!important}
  .history-toggle,.panel h3{letter-spacing:.02em}`;
}
/* Logo ya mteja: aliyoweka Kiwanda (brand.logo); bila hiyo, herufi za mwanzo za jina lake kwa rangi yake.
   Haionyeshi kamwe nembo ya E.E.MSANGO kwenye mfumo wa mteja. "" = hakuna duka (mfumo wa Eric mwenyewe). */
function dukaLogoHtml(size, src) {
  const b = src ? src.brand || {} : (SHOP && SHOP.brand) || PRE_BRAND || null, name = src ? src.name || "" : (SHOP && SHOP.name) || (PRE_BRAND && PRE_BRAND.name) || "";
  if (!b && !name) return "";
  const sz = size ? `width:${size}px;height:${size}px;` : "";
  const logo = (b && (b.logo || "")) || "";
  if (/^data:image\/(png|jpeg|webp);base64,/.test(logo)) return `<img src="${logo}" alt="" style="${sz}object-fit:contain">`;
  const ini = name.replace(/[^\p{L}\p{N} ]/gu, " ").trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "•";
  const fashion = isFashionShop(src || SHOP || PRE_BRAND) && !(b && b.palette) && (!b || !b.theme || b.theme === "asili" || b.theme === "waridi");
  const t = (b && b.palette && paletteTheme(b.palette)) || (fashion && THEMES.dhahabu) || (b && b.theme && b.theme !== "asili" && THEMES[b.theme]);
  const col = (t && (fashion ? t.accent : t.side)) || (b && /^#[0-9a-f]{6}$/i.test(b.color || "") ? b.color : "#0d6a5b");
  return `<svg viewBox="0 0 100 100" style="${sz}" role="img" aria-label="${dukaEsc(name)}"><circle cx="50" cy="50" r="48" fill="${col}"/><text x="50" y="${ini.length > 1 ? 61 : 64}" font-family="Arial,Helvetica,sans-serif" font-size="${ini.length > 1 ? 34 : 44}" font-weight="700" fill="#fff" text-anchor="middle">${dukaEsc(ini)}</text></svg>`;
}
/* Picha ya logo → data URL ndogo (upande mrefu 256px). PNG inabaki na uwazi; ikiwa kubwa sana → JPEG juu ya nyeupe. */
function dukaShrinkLogo(file) {
  return new Promise((ok, bad) => {
    if (!file || !/^image\//.test(file.type)) return bad(new Error("Chagua picha (PNG au JPG)."));
    const r = new FileReader();
    r.onerror = () => bad(new Error("Picha haisomeki"));
    r.onload = () => { const im = new Image(); im.onerror = () => bad(new Error("Picha haisomeki")); im.onload = () => {
      const k = Math.min(1, 256 / Math.max(im.width, im.height)), w = Math.max(1, Math.round(im.width * k)), h = Math.max(1, Math.round(im.height * k));
      const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.drawImage(im, 0, 0, w, h);
      let out = c.toDataURL("image/png");
      if (out.length > 150000) { x.globalCompositeOperation = "destination-over"; x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); out = c.toDataURL("image/jpeg", 0.88); }
      ok(out); }; im.src = r.result; };
    r.readAsDataURL(file);
  });
}
function brandName() { return (SHOP && SHOP.name) || (PRE_BRAND && PRE_BRAND.name) || "Msango Maduka"; }

/* ---------- mfumo huu ni wa duka gani? ---------- */
async function resolveShop(user) {
  SHOP = null; IS_ADMIN = false; IS_STAFF = false; SHOP_VIA_ADMIN = false; SHOP_MISSING = false;
  if (!user || user.isAnonymous) return null;
  const email = (user.email || "").toLowerCase();
  db.collection("settings").doc("public").get().then((d) => { PUBLIC = (d.exists && d.data()) || {}; }).catch(() => {});
  let staff = false;
  if (email !== ADMIN_EMAIL.toLowerCase()) {
    try { const sd = await db.collection("settings").doc("staff").get(); staff = sd.exists && ((sd.data() || {}).emails || []).map((x) => String(x).toLowerCase()).includes(email); } catch (e) {}
  }
  if (email === ADMIN_EMAIL.toLowerCase() || staff) {
    IS_ADMIN = true; IS_STAFF = staff;
    if (URL_SHOP) {
      try { const d = await db.collection("shops").doc(URL_SHOP).get(); if (d.exists) { SHOP = { code: URL_SHOP, ...d.data() }; SHOP_VIA_ADMIN = true; } } catch (e) {}
    }
    if (SHOP) applyBrand();
    return SHOP;
  }
  try {
    const q = await db.collection("shops").where("members", "array-contains", email).get();
    if (!q.empty) {
      const docs = q.docs.map((d) => ({ code: d.id, ...d.data() }));
      SHOP = docs.find((s) => s.code === URL_SHOP) || docs[0];
      try { await db.collection("settings").doc("public").get().then((d) => { PUBLIC = (d.exists && d.data()) || {}; }); } catch (e) {}
      applyBrand();
      return SHOP;
    }
  } catch (e) {}
  SHOP_MISSING = true;
  return null;
}
function dataCollection() { return db.collection("shops").doc(SHOP.code).collection("data"); }
function adminHome() { return IS_ADMIN && !SHOP; }
function shopBlocked() { return SHOP_MISSING || (SHOP && !SHOP_VIA_ADMIN && (SHOP.active === false || isExpired())); }

/* ---------- skrini za mteja ---------- */
function dukaCenter(inner) { return `<div style="min-height:80vh;display:grid;place-items:center;padding:20px"><div style="max-width:400px;text-align:center;display:grid;gap:12px">${inner}</div></div>`; }
function dukaPayBox() {
  const p = PUBLIC || {};
  return `<div style="text-align:left;background:rgba(127,127,127,.08);border-radius:10px;padding:12px;font-size:14px;display:grid;gap:4px">
    <b>Jinsi ya kulipa</b>
    ${p.lipaNumber ? `<div>📱 ${dukaEsc(p.lipaMethod || "Lipa namba")}: <b>${dukaEsc(p.lipaNumber)}</b>${p.lipaName ? " (" + dukaEsc(p.lipaName) + ")" : ""}</div>` : ""}
    <div>💰 Kiasi: <b>TZS ${Number(ed().price || 0).toLocaleString("en-US")}</b> kwa mwezi</div>
    <div>🧾 Kumbukumbu (reference): <b>${dukaEsc(SHOP ? SHOP.code : "")}</b></div>
    ${p.phone ? `<div>📞 Ukishalipa, tuma ujumbe: <b>${dukaEsc(p.phone)}</b></div>` : ""}
    <div style="opacity:.7;font-size:12.5px">Malipo yakithibitishwa, mfumo unajifungua wenyewe — fungua ukurasa upya.</div></div>`;
}
function dukaBlockedView() {
  if (SHOP_MISSING) {
    const em = auth.currentUser && auth.currentUser.email;
    return dukaCenter(`<div style="font-size:40px">🏪</div><h2 style="margin:0">Email hii haijaunganishwa na mfumo</h2>
      <p style="margin:0;opacity:.75;font-size:14px">${dukaEsc(em)} haina mfumo wowote. Wasiliana na E.E.Msango, au ingia kwa email nyingine.</p>
      <button class="${DUKA_HOOK.pri}" onclick="auth.signOut().then(()=>location.reload())">Ingia kwa email nyingine</button>`);
  }
  if (SHOP.active === false) {
    return dukaCenter(`<div style="font-size:40px">⏸️</div><h2 style="margin:0">Mfumo umesimamishwa</h2>
      <p style="margin:0;opacity:.75;font-size:14px">Mfumo wa ${dukaEsc(SHOP.name)} umesimamishwa na E.E.Msango. Data yako iko salama. Wasiliana nasi.</p>${PUBLIC.phone ? `<b>📞 ${dukaEsc(PUBLIC.phone)}</b>` : ""}`);
  }
  return dukaCenter(`<div style="font-size:40px">⏳</div><h2 style="margin:0">Muda wa malipo umeisha</h2>
    <p style="margin:0;opacity:.75;font-size:14px">Mfumo wa <b>${dukaEsc(SHOP.name)}</b> ulilipiwa hadi <b>${fmtDate(SHOP.paidUntil)}</b>. Data yako yote iko salama — lipia kuendelea.</p>
    ${dukaPayBox()}
    <button class="${DUKA_HOOK.pri}" onclick="location.reload()">Nimeshalipa — fungua tena</button>`);
}
function dukaAdminBanner() {
  if (!SHOP_VIA_ADMIN) return "";
  const dl = daysLeft();
  const st = SHOP.active === false ? "IMESIMAMISHWA" : isExpired() ? "MUDA UMEISHA" : dl != null ? "siku " + dl + " zimebaki" : "";
  return `<div style="position:sticky;top:0;z-index:50;background:#7c2d12;color:#fff;padding:8px 12px;font-size:13px;display:flex;gap:10px;align-items:center;flex-wrap:wrap">
    <b>👁️ Msimamizi ndani ya ${dukaEsc(SHOP.name)}</b> <span style="opacity:.85">${dukaEsc(ed().name)} · ${st}</span>
    <a href="kiwanda.html#${SHOP.code}" style="margin-left:auto;background:#fff;color:#7c2d12;border-radius:6px;padding:5px 10px;font-weight:700;text-decoration:none">🏭 Kiwanda</a></div>`;
}
function dukaExpiryBanner() {
  if (!SHOP || SHOP_VIA_ADMIN) return "";
  const dl = daysLeft(); if (dl == null || dl > 5) return "";
  return `<div style="background:#fef3c7;color:#78350f;padding:8px 12px;font-size:13px;text-align:center">⏳ Malipo ya mfumo yanaisha <b>${fmtDate(SHOP.paidUntil)}</b> (siku ${dl}). Lipa mapema ili usikatizwe${PUBLIC.lipaNumber ? " — " + dukaEsc(PUBLIC.lipaMethod || "Lipa namba") + " <b>" + dukaEsc(PUBLIC.lipaNumber) + "</b>, kumbukumbu <b>" + dukaEsc(SHOP.code) + "</b>" : ""}.</div>`;
}
function dukaAdminRedirect() {
  return dukaCenter(`<div style="font-size:40px">🏭</div><h2 style="margin:0">Wewe ni msimamizi</h2>
    <p style="margin:0;opacity:.75;font-size:14px">Ukurasa huu ni wa wateja. Nenda Kiwanda kuona na kufungua mifumo yote.</p>
    <a class="${DUKA_HOOK.pri}" href="kiwanda.html" style="text-decoration:none">🏭 Fungua Kiwanda</a>
    <a class="${DUKA_HOOK.ghost}" href="ofisi.html" style="text-decoration:none">📋 Fungua Ofisi</a>`);
}
function dukaSignOutButton() {
  const u = auth.currentUser; if (!u) return "";
  const dl = daysLeft();
  return `<div class="${DUKA_HOOK.panel}" style="margin-top:16px"><h3 style="margin-top:0">🔐 Mfumo wako</h3>
    ${SHOP ? `<p style="font-size:13px;margin:4px 0">📦 Mpango: <b>${dukaEsc(ed().name)}</b> · TZS ${Number(ed().price || 0).toLocaleString("en-US")}/mwezi</p>
    <p style="font-size:13px;margin:4px 0">⏳ Umelipiwa hadi: <b>${fmtDate(SHOP.paidUntil)}</b>${dl != null ? " (siku " + Math.max(dl, 0) + ")" : ""}</p>` : ""}
    <p style="font-size:13px;margin:4px 0">Kifaa hiki kimeingia kwa <b>${dukaEsc(u.email)}</b>.</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="${DUKA_HOOK.ghost}" onclick="dukaReport()">🆘 Ripoti tatizo</button>
    ${IS_ADMIN ? "" : `<button class="${DUKA_HOOK.ghost}" onclick="if(confirm('Toa kifaa hiki? Utahitaji email na password kuingia tena.'))auth.signOut().then(()=>location.reload())">Toa kifaa hiki</button>`}</div></div>`;
}
function dukaForgot(email) {
  email = (email || "").trim();
  if (!email) return alert("Andika email yako kwanza kwenye kisanduku cha email, kisha bonyeza tena.");
  auth.sendPasswordResetEmail(email).then(() => alert("📧 Tumekutumia link ya kubadilisha password kwenye " + email + ". Angalia Inbox (na Spam)."))
    .catch((e) => alert(((e && e.code) || "").includes("user-not-found") ? "Email hii haijasajiliwa." : "Haikutumwa: " + ((e && e.message) || "")));
}

/* =====================================================================
   ADMIN API — inatumiwa na Kiwanda na Ofisi (msimamizi tu; rules zinalinda)
   ===================================================================== */
function dukaApp(name) { return firebase.apps.find((a) => a.name === name) || firebase.initializeApp(firebaseConfig, name); }
function shopPublic(s) { return { name: s.name, color: (s.brand && s.brand.color) || "", tagline: (s.brand && s.brand.tagline) || "", theme: (s.brand && s.brand.theme) || "", logo: (s.brand && s.brand.logo) || "", palette: (s.brand && s.brand.palette) || "", industry: s.industry || "spea" }; }
/* Tengeneza mfumo mpya. opts: {name, code, edition, features, users, monthly, brand:{color,tagline}, email, pw, phone, location, trialDays, notes, clientId} */
async function adminCreateShop(o) {
  const name = (o.name || "").trim(), code = dukaSlug(o.code || o.name), email = (o.email || "").trim().toLowerCase(), pw = o.pw || "";
  if (!name) throw new Error("Andika jina la duka.");
  if (code.length < 3) throw new Error("Code ya duka iwe na herufi 3 au zaidi.");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error("Andika email sahihi ya mteja.");
  if (email === ADMIN_EMAIL.toLowerCase()) throw new Error("Hii ni email yako ya msimamizi — mteja anahitaji email yake.");
  if (pw.length < 6) throw new Error("Password iwe na herufi 6 au zaidi.");
  const ref = db.collection("shops").doc(code);
  if ((await ref.get()).exists) throw new Error("Code \"" + code + "\" tayari inatumika. Chagua nyingine.");
  const sec = dukaApp("ee-create");
  let existed = false, exposed = false;
  try { await sec.auth().createUserWithEmailAndPassword(email, pw); }
  catch (e) { if (e && e.code === "auth/email-already-in-use") existed = true; else throw e; }
  const now = Date.now(), trial = Math.max(0, Number(o.trialDays == null ? 14 : o.trialDays));
  const shop = {
    name, edition: o.edition || "duka", features: o.features || presetFeatures(o.edition || "duka"),
    users: Number(o.users) || (EDITIONS[o.edition] || EDITIONS.duka).users,
    monthly: Number(o.monthly) || (EDITIONS[o.edition] || EDITIONS.duka).price,
    brand: { color: (o.brand && o.brand.color) || "", tagline: (o.brand && o.brand.tagline) || "", theme: (o.brand && o.brand.theme) || "", logo: (o.brand && o.brand.logo) || "", palette: (o.brand && o.brand.palette) || "" },
    industry: o.industry || "spea", addons: o.addons || [],
    members: [email], ownerEmail: email, phone: (o.phone || "").trim(), location: (o.location || "").trim(),
    active: true, paidUntil: now + trial * DAY, trialEnds: now + trial * DAY, createdAt: now,
    loginPw: existed ? "" : pw, notes: o.notes || "", clientId: o.clientId || "", referredBy: o.referredBy || "",
  };
  // Ofisi: rekodi ya mteja inajitengeneza (au inaunganishwa kama imetoka Ofisi)
  let clientId = o.clientId;
  if (!clientId) clientId = "c" + now.toString(36);
  shop.clientId = clientId;
  await ref.set(shop);
  await db.collection("brands").doc(code).set(shopPublic(shop));
  await ref.collection("data").doc("pos_settings").set({ shop: { name, line: shop.brand.tagline || "", tin: "", phone: shop.phone, address: shop.location, footer: "Asante kwa kutuamini! 🙏\nBidhaa bora kwa bei nzuri.\nKaribu tena — tunakuthamini sana." } }, { merge: true });
  const cref = db.collection("clients").doc(clientId);
  const cdoc = await cref.get();
  const crmPatch = { shopCode: code, edition: shop.edition, updatedAt: now };
  if (cdoc.exists) {
    const c = cdoc.data();
    if (!c.stage || c.stage === "lead" || c.stage === "demo") { crmPatch.stage = "trial"; crmPatch.trialAt = c.trialAt || new Date().toISOString().slice(0, 10); crmPatch.demoAt = c.demoAt || crmPatch.trialAt; }
    await cref.set(crmPatch, { merge: true });
  } else {
    const t = new Date().toISOString().slice(0, 10);
    await cref.set({ id: clientId, name, owner: o.owner || "", phone: shop.phone, location: shop.location, type: o.type || "Duka", helper: o.helper || "",
      stage: "trial", createdAt: t, demoAt: t, trialAt: t, needs: {}, addons: [], payments: [], onboard: {},
      setupFee: null, discount: 0, notes: o.notes || "", ...crmPatch });
  }
  if (!existed) {
    try { const all = await sec.firestore().collection("shops").get({ source: "server" }); exposed = all.size > 0; } catch (e) {}
    await sec.auth().signOut().catch(() => {});
  }
  return { code, name, email, pw: existed ? null : pw, existed, exposed, edition: shop.edition, clientId };
}
async function adminUpdateShop(code, patch) {
  const ref = db.collection("shops").doc(code);
  await ref.update(patch);
  if ("name" in patch || "brand" in patch || "industry" in patch) {
    const s = (await ref.get()).data();
    await db.collection("brands").doc(code).set(shopPublic(s));
  }
}
/* Malipo → mfumo unajiwasha: ongeza siku kuanzia leo au mwisho wa muda uliopo */
async function adminExtend(code, days) {
  const ref = db.collection("shops").doc(code);
  const s = (await ref.get()).data() || {};
  const from = Math.max(Date.now(), s.paidUntil || 0);
  const paidUntil = from + Math.round(days) * DAY;
  await ref.update({ paidUntil, active: true });
  return paidUntil;
}
/* Malipo yaliyorekodiwa kimakosa yakiondolewa → rudisha siku zake nyuma (haiwashi wala kuzima mfumo) */
async function adminShorten(code, days) {
  const ref = db.collection("shops").doc(code);
  const s = (await ref.get()).data() || {};
  if (!s.paidUntil) return s.paidUntil;
  const paidUntil = s.paidUntil - Math.round(days) * DAY;
  await ref.update({ paidUntil });
  return paidUntil;
}
async function adminDeleteShop(code) {
  const ref = db.collection("shops").doc(code);
  const s = (await ref.get()).data() || {};
  const docs = await ref.collection("data").get();
  for (const d of docs.docs) await d.ref.delete();
  await ref.delete();
  await db.collection("brands").doc(code).delete().catch(() => {});
  if (s.clientId) await db.collection("clients").doc(s.clientId).set({ shopCode: "" }, { merge: true }).catch(() => {});
}
async function dukaPinHash(userId, pin) {
  const data = new TextEncoder().encode("eepos:" + userId + ":" + pin);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
function dukaRules(adminEmail) {
  return `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function signedIn() { return request.auth != null && request.auth.token.email != null; }
    function isAdmin() { return signedIn() && request.auth.token.email == "${adminEmail || ADMIN_EMAIL}"; }
    // 🧑‍💼 wafanyakazi wa Kiwanda (orodha iko settings/staff) — wanaona na kutengeneza, hawagusi bei, muda wala kufuta
    function isStaff() { return signedIn() && exists(/databases/$(database)/documents/settings/staff)
      && request.auth.token.email in get(/databases/$(database)/documents/settings/staff).data.emails; }
    function shop(code) { return get(/databases/$(database)/documents/shops/$(code)).data; }
    function member(code) { return signedIn() && request.auth.token.email in shop(code).members; }
    // mfumo unafunguka tu ukiwa hai NA umelipiwa (muda unakaguliwa na seva, si simu)
    function paid(code) { return shop(code).active == true && shop(code).paidUntil > request.time.toMillis(); }
    function isDemo(code) { return shop(code).get('demo', false) == true; }

    match /shops/{code} {
      allow list, get: if isAdmin() || isStaff() || (signedIn() && request.auth.token.email in resource.data.members);
      allow create: if isAdmin() || (isStaff() && request.resource.data.get('demo', false) == false
        && request.resource.data.paidUntil <= request.time.toMillis() + 2678400000);
      allow update: if isAdmin() || (isStaff() && request.resource.data.diff(resource.data).affectedKeys()
        .hasOnly(['name', 'brand', 'phone', 'location', 'industry', 'notes', 'members', 'loginPw', 'clientId', 'referredBy']));
      allow delete: if isAdmin();
      match /data/{docId} {
        allow read: if isAdmin() || isStaff() || (member(code) && paid(code));
        allow write: if isAdmin() || (member(code) && paid(code)) || (isStaff() && (docId == 'pos_settings' || isDemo(code)));
      }
    }
    // 🎟️ kadi za uaminifu za wateja (kadi.html) — jina la kwanza na stempu tu; duka lenyewe ndilo linaandika
    match /kadi/{id} {
      allow read: if true;
      allow write: if isAdmin() || (member(id.split('_')[0]) && paid(id.split('_')[0]));
    }
    match /brands/{code} {
      allow read: if true;
      allow write: if isAdmin() || isStaff();
    }
    match /settings/public {
      allow read: if signedIn();
    }
    match /settings/staff {
      allow read: if signedIn() && request.auth.token.email in resource.data.emails;
    }
    match /settings/{doc} {
      allow read, write: if isAdmin();
    }
    match /clients/{id} {
      allow read, write: if isAdmin() || isStaff();
    }
    // 🐞 hitilafu na ripoti za matatizo kutoka kwa mifumo ya wateja
    match /errors/{id} {
      allow create: if signedIn() && request.resource.data.keys().size() < 20 && request.resource.data.msg is string && request.resource.data.msg.size() < 2000;
      allow read: if isAdmin() || isStaff();
      allow delete: if isAdmin();
    }
  }
}`;
}
/* ---------- 💓 dalili za uhai: Kiwanda kinaona mteja alifungua mfumo / kuuza lini (data/_hai) ---------- */
function dukaToday() { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function dukaPing(kind) {
  try {
    if (!SHOP || IS_ADMIN || SHOP_VIA_ADMIN || SHOP.demo || shopBlocked()) return;
    const now = Date.now(), user = firebase.auth().currentUser, d = { seen: now, who: (user && user.email) || "" };
    if (kind === "sale") { d.sale = now; d["s_" + dukaToday()] = firebase.firestore.FieldValue.increment(1); }
    else {
      const key = "duka_hai_" + SHOP.code; let last = 0;
      try { last = +localStorage.getItem(key) || 0; localStorage.setItem(key, String(now)); } catch (e) {}
      if (now - last < 30 * 60e3) return;   // mara moja kila dakika 30 inatosha
    }
    dataCollection().doc("_hai").set(d, { merge: true }).catch(() => {});
  } catch (e) {}
}
/* ---------- 🐞 kumbukumbu za hitilafu (zinaonekana Kiwanda → Hitilafu) ---------- */
const DUKA_VER = "v7.2";
const _errSeen = {}; let _errCount = 0;
function dukaLogError(type, msg, extra) {
  try {
    if (!window.firebase || !firebase.apps || !firebase.apps.length) return;
    const user = firebase.auth().currentUser; if (!user || !user.email) return;
    msg = String(msg || "").slice(0, 1800); const key = type + "|" + msg;
    if (type === "error") { if (_errSeen[key] || _errCount >= 10) return; _errSeen[key] = 1; _errCount++; }
    const pk = typeof PK !== "undefined" ? PK : null;
    const d = { type, msg, shop: (SHOP && SHOP.code) || URL_SHOP || "", shopName: (SHOP && SHOP.name) || "", industry: (SHOP && SHOP.industry) || "",
      page: location.pathname.split("/").pop() + (pk && pk.page ? "#" + pk.page : ""), who: user.email, staff: pk && pk.user ? pk.user.name : "",
      ua: navigator.userAgent.slice(0, 160), ver: DUKA_VER, at: Date.now(), ...(extra || {}) };
    Object.keys(d).forEach((k) => { if (typeof d[k] === "string") d[k] = d[k].slice(0, 1800); });
    return firebase.firestore().collection("errors").add(d).catch(() => {});
  } catch (e) {}
}
window.addEventListener("error", (e) => { if (!e || !e.message || /ResizeObserver|Script error/i.test(e.message)) return; dukaLogError("error", e.message, { src: ((e.filename || "").split("/").pop() || "") + ":" + (e.lineno || 0), stack: String((e.error && e.error.stack) || "").slice(0, 1500) }); });
window.addEventListener("unhandledrejection", (e) => { const r = e && e.reason; const m = (r && (r.message || r.code)) || String(r || ""); if (!m || /permission-denied|unavailable|network|offline/i.test(m)) return; dukaLogError("error", "Promise: " + m, { stack: String((r && r.stack) || "").slice(0, 1500) }); });
/* 🆘 mteja anaripoti tatizo (dirisha lake lenyewe, linafanya kazi kwenye kurasa zote) */
function dukaReport() {
  const old = document.getElementById("duka-rep"); if (old) old.remove();
  const ov = document.createElement("div"); ov.id = "duka-rep";
  ov.style.cssText = "position:fixed;inset:0;z-index:999;background:rgba(10,12,16,.55);display:grid;place-items:center;padding:16px;font-family:system-ui,sans-serif";
  ov.innerHTML = `<div style="background:#fff;color:#172033;border-radius:16px;padding:18px;width:min(460px,100%);display:grid;gap:10px">
    <b style="font-size:17px">🆘 Ripoti tatizo kwa E.E.Msango</b>
    <span style="font-size:13px;color:#555">Eleza kilichotokea: ulikuwa unafanya nini, ukurasa gani, na nini kilitokea. Tutapokea pamoja na taarifa za mfumo wako.</span>
    <textarea id="duka-rep-t" rows="5" style="width:100%;box-sizing:border-box;border:1px solid #ccd;border-radius:10px;padding:10px;font:inherit" placeholder="mf. Nikibonyeza Lipa, inakataa…"></textarea>
    <input id="duka-rep-p" style="border:1px solid #ccd;border-radius:10px;padding:10px;font:inherit" placeholder="Simu yako (tukupigie)">
    <div id="duka-rep-m" style="font-size:13px"></div>
    <div style="display:flex;gap:8px;justify-content:flex-end"><button id="duka-rep-x" style="padding:9px 14px;border-radius:9px;border:1px solid #ccd;background:#fff;cursor:pointer">Funga</button>
    <button id="duka-rep-s" style="padding:9px 14px;border-radius:9px;border:0;background:#172033;color:#fff;font-weight:700;cursor:pointer">Tuma</button></div></div>`;
  document.body.appendChild(ov);
  ov.querySelector("#duka-rep-x").onclick = () => ov.remove();
  ov.querySelector("#duka-rep-s").onclick = async () => {
    const t = ov.querySelector("#duka-rep-t").value.trim(), m = ov.querySelector("#duka-rep-m"); if (t.length < 5) { m.textContent = "Andika maelezo kidogo."; return; }
    m.textContent = "Inatuma…"; await dukaLogError("report", t, { phone: ov.querySelector("#duka-rep-p").value.trim() });
    m.innerHTML = "✅ Imetumwa. Tutawasiliana nawe hivi karibuni."; setTimeout(() => ov.remove(), 1600);
  };
  setTimeout(() => ov.querySelector("#duka-rep-t").focus(), 30);
}
/* Kitufe cha "Umesahau password?" + skrini ya kuingia yenye chapa ya mteja */
function dukaLoginHeader() {
  const b = PRE_BRAND;
  return b ? `<div style="font-size:12px;letter-spacing:.08em;text-transform:uppercase;opacity:.7">Mfumo wa</div><h2 style="margin:0">${dukaEsc(b.name)}</h2>${b.tagline ? `<div style="opacity:.7;font-size:13px">${dukaEsc(b.tagline)}</div>` : ""}`
    : `<h2 style="margin:0">Msango Maduka</h2>`;
}

/* =====================================================================
   🔄 SASISHA MWENYEWE — kifaa chochote (POS, Wadai, pakiti, Kiwanda, Ofisi) kilichoachwa wazi kwa siku nyingi
   kinapata toleo jipya. Zamani tab iliyobaki wazi iliendelea kutumia code ya ZAMANI milele — na code ya zamani
   iliandika orodha nzima juu ya kazi ya vifaa vingine (mauzo/stock "yanapotea"). Sasa kila dakika 3 (na kila
   tab inaporudi mbele) inasoma version.json; build ikiwa tofauti, inajifungua upya PALE TU ikiwa salama:
   tab haionekani, au hakuna mtu aliyegusa kwa dakika 2 na hakuna fomu/kikapu chenye kitu ndani.
   ⚠️ KILA UNAPOPELEKA (push) MABADILIKO: badilisha "build" kwenye version.json na DUKA_BUILD hapa chini ziwe sawa.
   ===================================================================== */
const DUKA_BUILD = "2026-12-08a";
let _dukaNewBuild = null, _dukaTouched = Date.now();
["pointerdown", "keydown", "touchstart", "input"].forEach((ev) => window.addEventListener(ev, () => { _dukaTouched = Date.now(); }, { passive: true, capture: true }));
function dukaBusy() {
  try {
    if (typeof U !== "undefined" && U && Array.isArray(U.cart) && U.cart.length) return true;          // POS: kikapu kina bidhaa
    if (typeof PK !== "undefined" && PK && PK.modalHtml) return true;                                  // pakiti: dirisha liko wazi
    if (document.getElementById("duka-rep")) return true;
    const fields = document.querySelectorAll("input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=color]):not([type=date]):not([type=month]):not([readonly]), textarea");
    for (const el of fields) if (el.offsetParent !== null && String(el.value || "").trim() !== "" && el.value !== el.defaultValue) return true;
  } catch (e) {}
  return false;
}
function dukaMaybeReload() {
  if (!_dukaNewBuild) return;
  const idle = Date.now() - _dukaTouched > 120e3;
  if (document.hidden || (idle && !dukaBusy())) { try { sessionStorage.setItem("duka_upd", _dukaNewBuild); } catch (e) {} location.reload(); }
  else if (!document.getElementById("duka-upd")) {
    const b = document.createElement("div"); b.id = "duka-upd";
    b.style.cssText = "position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:998;background:#172033;color:#fff;border-radius:12px;padding:10px 14px;font:600 13.5px system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.25);display:flex;gap:10px;align-items:center";
    b.innerHTML = `🔄 Toleo jipya la mfumo lipo <button style="border:0;border-radius:8px;padding:6px 10px;font:inherit;cursor:pointer;background:#08b66c;color:#fff">Sasisha sasa</button>`;
    b.querySelector("button").onclick = () => location.reload();
    document.body.appendChild(b);
  }
}
function dukaCheckBuild() {
  if (!/^https?:/.test(location.protocol) || !window.fetch) return;
  fetch("version.json?t=" + Date.now(), { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((v) => {
    if (v && v.build && v.build !== DUKA_BUILD) {
      // seva ikiendelea kutoa duka.js ya zamani (cache), usijifungue upya mfululizo: mara moja tu kwa build hiyo
      let tried = ""; try { tried = sessionStorage.getItem("duka_upd") || ""; } catch (e) {}
      if (tried === v.build) return;
      _dukaNewBuild = v.build; dukaMaybeReload();
    }
  }).catch(() => {});
}
setTimeout(dukaCheckBuild, window.__dukaBuildWait != null ? window.__dukaBuildWait : 20e3);
setInterval(() => { dukaCheckBuild(); dukaMaybeReload(); }, 180e3);
document.addEventListener("visibilitychange", () => { if (!document.hidden) dukaCheckBuild(); else dukaMaybeReload(); });
