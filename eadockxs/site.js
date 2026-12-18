var WA = "255613122700";
var ITEMS = [
  ["seti-maua", "Seti ya maua: crop na sketi midi", "Wanawake, seti", "wanawake seti"],
  ["denim-nyeusi", "Denim nyeusi, slim fit", "Wanaume", "wanaume"],
  ["raba-nyeupe", "Raba chunky, nyeupe", "Raba za kike", "viatu wanawake"],
  ["gauni-caramel", "Gauni la bodycon, caramel", "Wanawake", "wanawake"],
  ["seti-kijani", "Seti ya shati na suruali, kijani", "Wanaume, seti", "wanaume seti"],
  ["seti-machungwa", "Seti ya mkanda, machungwa", "Wanawake, seti", "wanawake seti"],
  ["raba-nyeusi", "Raba nyeusi, soli ya trail", "Raba", "viatu"],
  ["kaftani-bluu", "Kaftani ya bluu, mapambo ya kijiometri", "Wanawake", "wanawake"],
  ["suruali-rangi", "Suruali za kitambaa, rangi 6", "Wanaume", "wanaume"],
  ["seti-krimu", "Seti ya knit, krimu", "Wanawake, seti", "wanawake seti"],
  ["shati-nyeusi", "Shati nyeusi ya kitambaa", "Wanaume", "wanaume"],
  ["seti-nyekundu", "Seti ya michezo, nyekundu", "Wanawake, seti", "wanawake seti"],
  ["seti-mistari", "Seti ya mistari, machungwa", "Wanawake, seti", "wanawake seti"],
  ["blauzi-chiffon", "Blauzi ya chiffon, machungwa", "Wanawake", "wanawake"],
  ["gauni-halter", "Gauni la halter, jeusi na jeupe", "Wanawake", "wanawake"]
];
function waLink(t) { return "https://wa.me/" + WA + "?text=" + encodeURIComponent(t); }
document.querySelectorAll("[data-wa]").forEach(function (a) { a.href = waLink(a.getAttribute("data-wa")); a.target = "_blank"; a.rel = "noopener"; });
var track = document.getElementById("track");
if (track) track.innerHTML = ITEMS.map(function (it) {
  return '<figure class="item" data-tags="' + it[3] + '"><div class="ph"><img src="img/' + it[0] + '.jpg" alt="' + it[1] + '" loading="lazy"></div>' +
    '<h3>' + it[1] + '</h3><p class="cat">' + it[2] + '</p>' +
    '<a target="_blank" rel="noopener" href="' + waLink("Habari EA DOCKXS! 👋 Naulizia: " + it[1] + ". Bei gani, na saizi gani zipo?") + '">Uliza bei</a></figure>';
}).join("");
if (track) document.querySelectorAll(".filters button").forEach(function (b) {
  b.addEventListener("click", function () {
    if (track) document.querySelectorAll(".filters button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
    var f = b.getAttribute("data-f");
    track.querySelectorAll(".item").forEach(function (el) { el.hidden = f !== "zote" && el.getAttribute("data-tags").split(" ").indexOf(f) < 0; });
    track.scrollTo({ left: 0 });
  });
});
document.querySelectorAll(".railnav button").forEach(function (b) {
  b.addEventListener("click", function () { track.scrollBy({ left: Number(b.getAttribute("data-dir")) * track.clientWidth * 0.8, behavior: "smooth" }); });
});
// code ya rafiki inajijaza yenyewe kutoka link (?ref=EA-XXXXX)
var ref = (new URLSearchParams(location.search).get("ref") || "").toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 12);
if (ref) {
  document.getElementById("jr").value = ref;
  var n = document.getElementById("refnote"); n.hidden = false;
  n.textContent = "🤝 Umealikwa na rafiki. Code " + ref + " imewekwa: utapata punguzo la 5% kwenye manunuzi yako ya kwanza.";
  if (!location.hash && document.getElementById("rafu")) setTimeout(function () { document.getElementById("kadi").scrollIntoView(); }, 300);
}
document.getElementById("join").addEventListener("submit", function (e) {
  e.preventDefault();
  var nm = document.getElementById("jn").value.trim(), rc = document.getElementById("jr").value.trim().toUpperCase();
  window.open(waLink("Habari EA DOCKXS! 👋 Nataka kujiunga na Kadi ya Uaminifu.\nJina: " + nm + (rc ? "\nCode ya rafiki: " + rc : "")), "_blank");
});
