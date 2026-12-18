var WA = "255613122700";
var SZ = { nguo: ["S", "M", "L", "XL", "XXL"], suruali: ["28", "30", "32", "34", "36", "38"], viatu: ["36", "37", "38", "39", "40", "41", "42", "43", "44"], moja: ["Saizi moja"] };
// [picha, jina, kundi (inaonekana), tags za kuchuja, aina ya saizi]
var ITEMS = [
  ["seti-maua", "Seti ya maua: crop na sketi midi", "Wanawake, seti", "wanawake seti", "nguo"],
  ["denim-nyeusi", "Denim nyeusi, slim fit", "Wanaume", "wanaume", "suruali"],
  ["raba-nyeupe", "Raba chunky, nyeupe", "Raba za kike", "viatu wanawake", "viatu"],
  ["gauni-caramel", "Gauni la bodycon, caramel", "Wanawake", "wanawake", "nguo"],
  ["seti-kijani", "Seti ya shati na suruali, kijani", "Wanaume, seti", "wanaume seti", "nguo"],
  ["seti-machungwa", "Seti ya mkanda, machungwa", "Wanawake, seti", "wanawake seti", "nguo"],
  ["raba-nyeusi", "Raba nyeusi, soli ya trail", "Raba", "viatu", "viatu"],
  ["kaftani-bluu", "Kaftani ya bluu, mapambo ya kijiometri", "Wanawake", "wanawake", "moja"],
  ["suruali-rangi", "Suruali za kitambaa, rangi 6", "Wanaume", "wanaume", "suruali"],
  ["seti-krimu", "Seti ya knit, krimu", "Wanawake, seti", "wanawake seti", "nguo"],
  ["shati-nyeusi", "Shati nyeusi ya kitambaa", "Wanaume", "wanaume", "nguo"],
  ["seti-nyekundu", "Seti ya michezo, nyekundu", "Wanawake, seti", "wanawake seti", "nguo"],
  ["seti-mistari", "Seti ya mistari, machungwa", "Wanawake, seti", "wanawake seti", "nguo"],
  ["blauzi-chiffon", "Blauzi ya chiffon, machungwa", "Wanawake", "wanawake", "nguo"],
  ["gauni-halter", "Gauni la halter, jeusi na jeupe", "Wanawake", "wanawake", "nguo"]
];
var BY = {}; ITEMS.forEach(function (it) { BY[it[0]] = it; });
function waLink(t) { return "https://wa.me/" + WA + "?text=" + encodeURIComponent(t); }
function $(id) { return document.getElementById(id); }
document.querySelectorAll("[data-wa]").forEach(function (a) { a.href = waLink(a.getAttribute("data-wa")); a.target = "_blank"; a.rel = "noopener"; });

/* ---------- rafu ---------- */
var track = $("track");
if (track) {
  track.innerHTML = ITEMS.map(function (it) {
    return '<figure class="item" data-tags="' + it[3] + '"><button class="ph" data-open="' + it[0] + '" aria-label="Angalia ' + it[1] + '"><img src="img/' + it[0] + '.jpg" alt="' + it[1] + '" loading="lazy"></button>' +
      '<h3>' + it[1] + '</h3><p class="cat">' + it[2] + '</p><button class="ask" data-open="' + it[0] + '">Chagua saizi na uagize</button></figure>';
  }).join("");
  document.querySelectorAll(".filters button").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll(".filters button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      var f = b.getAttribute("data-f");
      track.querySelectorAll(".item").forEach(function (el) { el.hidden = f !== "zote" && el.getAttribute("data-tags").split(" ").indexOf(f) < 0; });
      track.scrollTo({ left: 0 });
    });
  });
  document.querySelectorAll(".railnav button").forEach(function (b) {
    b.addEventListener("click", function () { track.scrollBy({ left: Number(b.getAttribute("data-dir")) * track.clientWidth * 0.8, behavior: "smooth" }); });
  });
}

/* ---------- dirisha la kuangalia na kuagiza ---------- */
var qv = $("qv"), cur = null, size = "";
function setWa() {
  if (!cur) return;
  $("qv-wa").href = waLink("Habari EA DOCKXS! 👋 Nataka: " + cur[1] + (size ? "\nSaizi: " + size : "") + "\nBei gani, na rangi zipi zipo?");
  $("qv-wa").textContent = size ? "Agiza saizi " + size + " WhatsApp" : "Agiza WhatsApp";
}
function openItem(key) {
  var it = BY[key]; if (!it || !qv) return;
  cur = it; size = "";
  $("qv-img").src = "img/" + it[0] + ".jpg"; $("qv-img").alt = it[1];
  $("qv-name").textContent = it[1]; $("qv-cat").textContent = it[2];
  var s = SZ[it[4]] || SZ.nguo;
  $("qv-sizes").innerHTML = s.length > 1 ? s.map(function (z) { return '<button type="button" aria-pressed="false">' + z + "</button>"; }).join("") : "";
  setWa();
  if (qv.showModal) qv.showModal(); else qv.setAttribute("open", "");
}
document.addEventListener("click", function (e) {
  var o = e.target.closest("[data-open]"); if (o) { e.preventDefault(); openItem(o.getAttribute("data-open")); return; }
  var z = e.target.closest("#qv-sizes button");
  if (z) { size = z.getAttribute("aria-pressed") === "true" ? "" : z.textContent; $("qv-sizes").querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.textContent === size ? "true" : "false"); }); setWa(); return; }
  if (e.target.closest(".qv-x") || e.target === qv) qv.close();
});

/* ---------- kadi inageuka kidogo ukiigusa (inafuata kidole/kipanya) ---------- */
var card = $("lcard");
if (card && matchMedia("(hover:hover) and (prefers-reduced-motion:no-preference)").matches) {
  card.addEventListener("pointermove", function (e) {
    var r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = "perspective(900px) rotateY(" + (x * 10) + "deg) rotateX(" + (-y * 8) + "deg)";
    card.style.setProperty("--sh", (x * 120) + "%");
  });
  card.addEventListener("pointerleave", function () { card.style.transform = ""; card.style.setProperty("--sh", "-60%"); });
}

/* ---------- code ya rafiki inajijaza yenyewe kutoka link (?ref=EA-XXXXX) ---------- */
var ref = (new URLSearchParams(location.search).get("ref") || "").toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 12);
if (ref && $("jr")) {
  $("jr").value = ref;
  var n = $("refnote"); n.hidden = false;
  n.textContent = "🤝 Umealikwa na rafiki. Code " + ref + " imewekwa: utapata punguzo la 5% kwenye manunuzi yako ya kwanza.";
  if (!location.hash && $("rafu")) setTimeout(function () { $("kadi").scrollIntoView(); }, 300);
}
if ($("join")) $("join").addEventListener("submit", function (e) {
  e.preventDefault();
  var nm = $("jn").value.trim(), rc = $("jr").value.trim().toUpperCase();
  window.open(waLink("Habari EA DOCKXS! 👋 Nataka kujiunga na Kadi ya Uaminifu.\nJina: " + nm + (rc ? "\nCode ya rafiki: " + rc : "")), "_blank");
});
