(function () {
  "use strict";

  var mid = function (l) { return l.ask ? (l.ask[0] + l.ask[1]) / 2 : null; };
  var rupee = function (n) { return n == null ? "No data" : "₹" + Math.round(n).toLocaleString("en-IN"); };
  var lakh = function (n) { return "₹" + (n / 100000).toFixed(2) + " lakh"; };
  var ALL_IN_DUTY = 0.075;

  function allIn(l, size, rate) {
    var price = size * rate;
    var dutiable = l.guideRep ? Math.max(price, l.guideRep * size) : price;
    return { price: price, duty: dutiable * ALL_IN_DUTY, onGuidance: l.guideRep && l.guideRep * size > price };
  }

  /* ---------- Map ---------- */
  var BINS = [
    { max: 12000, color: "#1f6f5c", label: "Under ₹12,000" },
    { max: 18000, color: "#7fae4f", label: "₹12,000 to ₹18,000" },
    { max: 24000, color: "#e8b93a", label: "₹18,000 to ₹24,000" },
    { max: 30000, color: "#e2703a", label: "₹24,000 to ₹30,000" },
    { max: Infinity, color: "#b3261e", label: "Over ₹30,000" }
  ];
  var RATIO = [
    { max: 1.5, color: "#1f6f5c", label: "Up to 1.5 times guidance" },
    { max: 3, color: "#e8b93a", label: "1.5 to 3 times guidance" },
    { max: Infinity, color: "#b3261e", label: "Over 3 times guidance" }
  ];
  var NO_DATA = "#5b6470";

  function colorFor(l, mode) {
    if (mode === "tier") return TIERS[l.tier].color;
    if (mode === "ask") {
      var m = mid(l);
      if (m == null) return NO_DATA;
      for (var i = 0; i < BINS.length; i++) if (m < BINS[i].max) return BINS[i].color;
    }
    var r = mid(l) && l.guideRep ? mid(l) / l.guideRep : null;
    if (r == null) return NO_DATA;
    for (var j = 0; j < RATIO.length; j++) if (r < RATIO[j].max) return RATIO[j].color;
    return NO_DATA;
  }

  var map = L.map("map", { scrollWheelZoom: false }).setView([16.34, 80.46], 11);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19, attribution: "© <a href=\"https://www.openstreetmap.org/copyright\">OpenStreetMap</a> contributors"
  }).addTo(map);

  var selected = null;
  var mode = "ask";
  var markers = {};

  function drawMarkers() {
    Object.keys(markers).forEach(function (k) { map.removeLayer(markers[k]); });
    markers = {};
    LOCALITIES.forEach(function (l) {
      var m = L.circleMarker([l.lat, l.lon], {
        radius: selected === l.id ? 13 : 9, color: "#16191d", weight: 1.5,
        fillColor: colorFor(l, mode), fillOpacity: 0.92, alt: l.name
      });
      m.bindTooltip(l.name + (mid(l) ? "<br>" + rupee(l.ask[0]) + " to " + rupee(l.ask[1]) + " per sq yd" : ""), { direction: "top", offset: [0, -8] });
      m.on("click", function () { select(l.id); });
      m.addTo(map);
      markers[l.id] = m;
    });
  }

  function drawLegend() {
    var keys = mode === "tier" ? Object.keys(TIERS).map(function (k) { return { color: TIERS[k].color, label: "Tier " + k + ": " + TIERS[k].label }; })
      : mode === "ask" ? BINS : RATIO;
    keys.push({ color: NO_DATA, label: "No price evidence" });
    document.getElementById("legend").innerHTML = keys.map(function (k) {
      return '<span class="key"><span class="sw" style="background:' + k.color + '"></span>' + k.label + "</span>";
    }).join("");
  }

  function select(id) {
    selected = id;
    var l = LOCALITIES.filter(function (x) { return x.id === id; })[0];
    drawMarkers();
    document.querySelectorAll("#list button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.id === id)); });
    var c = allIn(l, 150, l.ask ? l.ask[0] : 0);
    var ratio = mid(l) && l.guideRep ? (mid(l) / l.guideRep).toFixed(1) + " times" : "Not comparable";
    var rows = [
      ["Locality", l.area],
      ["Asking price", l.ask ? rupee(l.ask[0]) + " to " + rupee(l.ask[1]) : "No asking evidence"],
      ["Price sources", l.askSrc],
      ["Guidance value", l.guide ? rupee(l.guide[0]) + (l.guide[0] !== l.guide[1] ? " to " + rupee(l.guide[1]) : "") : "Not found"],
      ["Asking against guidance", ratio],
      ["Listings", l.listNote],
      ["Portal trend, 1 year", l.trend ? (l.trend.c1y == null ? "Quarterly rises of 1 to 2 per cent" : (l.trend.c1y > 0 ? "+" : "") + l.trend.c1y + " per cent (asking prices)") : "No series found"],
      ["Flood area", l.flood ? "On a state or news list of flood-affected areas" : "Not on the lists found"],
      ["Approval risk", l.risk || "None reported"],
      ["Read this", l.note]
    ];
    if (l.ask) rows.push(["All-in at the lowest asking price, 150 sq yd", lakh(c.price + c.duty + 75000) + (c.onGuidance ? " (duty is charged on the guidance value)" : "")]);
    document.getElementById("detail").innerHTML = "<h3>" + l.name + "</h3><dl>" +
      rows.map(function (r) { return "<dt>" + r[0] + "</dt><dd>" + r[1] + "</dd>"; }).join("") + "</dl>";
  }

  document.querySelectorAll(".reveal").forEach(function (el) {
    if (!("IntersectionObserver" in window)) { el.classList.add("in"); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.08 });
    io.observe(el);
  });

  document.querySelectorAll(".controls button").forEach(function (b) {
    b.addEventListener("click", function () {
      mode = b.dataset.mode;
      document.querySelectorAll(".controls button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      drawMarkers(); drawLegend();
    });
  });
  document.getElementById("list").innerHTML = LOCALITIES.map(function (l) {
    return '<button type="button" role="listitem" data-id="' + l.id + '" aria-pressed="false"><span class="sw" style="background:' + TIERS[l.tier].color + '"></span>' + l.name + "</button>";
  }).join("");
  document.querySelectorAll("#list button").forEach(function (b) { b.addEventListener("click", function () { select(b.dataset.id); }); });
  drawMarkers(); drawLegend(); select("gorantla");
  var bounds = L.latLngBounds(LOCALITIES.map(function (l) { return [l.lat, l.lon]; }));
  map.fitBounds(bounds, { padding: [24, 24] });

  /* ---------- Price table ---------- */
  var t = "";
  LOCALITIES.forEach(function (l) {
    var c = l.ask ? allIn(l, 150, l.ask[0]) : null;
    var total = c ? c.price + c.duty + 75000 : null;
    var ratio = mid(l) && l.guideRep ? (mid(l) / l.guideRep).toFixed(1) + " times" : "Not comparable";
    t += "<tr><td>" + l.name + "</td><td><span class=\"tag tier-" + l.tier.toLowerCase() + "\">Tier " + l.tier + "</span></td>" +
      "<td class=\"num\">" + rupee(l.ask ? l.ask[0] : null) + "</td><td class=\"num\">" + rupee(l.ask ? l.ask[1] : null) + "</td>" +
      "<td class=\"num\">" + (l.guide ? rupee(l.guide[0]) + (l.guide[0] !== l.guide[1] ? " to " + rupee(l.guide[1]) : "") : "Not found") + "</td>" +
      "<td class=\"num\">" + ratio + "</td>" +
      "<td class=\"num\">" + (total ? "<span class=\"" + (total > 4000000 ? "over" : "under") + "\">" + lakh(total) + (c.onGuidance ? "<br>charged on guidance" : "") + "</span>" : "No asking price") + "</td>" +
      "<td>" + l.listNote + (l.trend ? ". " + (l.trend.c1y == null ? "Quarterly rises of 1 to 2 per cent" : l.trend.c1y + " per cent in a year") + " (" + l.trend.src + ")" : "") + "</td></tr>";
  });
  document.querySelector("#price-table tbody").innerHTML = t;

  /* ---------- Tiers ---------- */
  document.getElementById("tiers").innerHTML = Object.keys(TIERS).map(function (k) {
    var names = LOCALITIES.filter(function (l) { return l.tier === k; }).map(function (l) { return "<li>" + l.name + "</li>"; }).join("");
    return "<div class=\"tier-card\" style=\"--c:" + TIERS[k].color + "\"><h3>Tier " + k + ": " + TIERS[k].label + "</h3><p>" + TIERS[k].why + "</p><ul>" + names + "</ul></div>";
  }).join("");

  /* ---------- Infrastructure ---------- */
  var STATUS_COLOR = { DONE: "#1f6f5c", UC: "#1a5fa8", TENDER: "#b3671b", ANN: "#5b6470" };
  var STATUS_LABEL = { DONE: "Built and in use", UC: "Under construction", TENDER: "Tender invited", ANN: "Announced only" };
  document.querySelector("#infra-table tbody").innerHTML = INFRA.map(function (r) {
    return "<tr><td>" + r.name + "</td><td><span class=\"tag\" style=\"background:" + STATUS_COLOR[r.status] + "\">" + STATUS_LABEL[r.status] + "</span></td><td>" + r.detail + "</td>" +
      "<td><a href=\"" + r.src + "\" target=\"_blank\" rel=\"noopener\">" + r.srcName + "</a></td></tr>";
  }).join("");

  /* ---------- Leads and auctions ---------- */
  document.querySelector("#leads-table tbody").innerHTML = LEADS.map(function (r) {
    var phones = r.phone.length ? r.phone.map(function (p) { return '<a href="tel:+91' + p.replace(/\s/g, "") + '">' + p + "</a>"; }).join("<br>") : "Not published";
    return "<tr><td>" + r.project + "</td><td>" + r.place + "</td><td>" + r.size + "<br>" + r.price + "</td><td>" + r.approval + "<br><strong>" + r.status + "</strong></td><td><strong>" + r.who + "</strong><br>" + phones + "<br><a href=\"" + r.src + "\" target=\"_blank\" rel=\"noopener\">" + r.srcName + "</a></td><td>" + r.caution + "</td></tr>";
  }).join("");
  document.querySelector("#auction-table tbody").innerHTML = AUCTIONS.map(function (r) {
    return "<tr><td>" + r.lender + "</td><td>" + r.place + "</td><td>" + r.size + "</td><td class=\"num\">" + r.reserve + "</td><td class=\"num\">" + rupee(r.rate) + "</td><td>" + r.date + "</td></tr>";
  }).join("");

  /* ---------- Calculator ---------- */
  var sel = document.getElementById("c-loc");
  sel.innerHTML = LOCALITIES.filter(function (l) { return l.guideRep; }).map(function (l) { return "<option value=\"" + l.id + "\">" + l.name + "</option>"; }).join("");
  sel.value = "gorantla";
  var inSize = document.getElementById("c-size"), inRate = document.getElementById("c-rate"), inMisc = document.getElementById("c-misc");
  var BUDGET = 4000000;

  function calculate() {
    var l = LOCALITIES.filter(function (x) { return x.id === sel.value; })[0];
    var size = +inSize.value, rate = +inRate.value, misc = +inMisc.value || 0;
    var c = allIn(l, size, rate);
    var total = c.price + c.duty + misc;
    var left = BUDGET - total;
    document.getElementById("o-size").textContent = size;
    document.getElementById("o-rate").textContent = rupee(rate);
    document.getElementById("result").innerHTML = "<dl>" +
      "<dt>Plot price</dt><dd>" + rupee(c.price) + "</dd>" +
      "<dt>Duty and registration (7.5%)</dt><dd>" + rupee(c.duty) + "</dd>" +
      "<dt>Other costs</dt><dd>" + rupee(misc) + "</dd></dl>" +
      "<p class=\"total\">" + rupee(total) + "</p>" +
      "<p class=\"" + (left >= 0 ? "under" : "over") + "\">" + (left >= 0 ? rupee(Math.round(left / 1000) * 1000) + " left within the budget" : rupee(Math.round(-left / 1000) * 1000) + " over the budget") + "</p>" +
      "<p class=\"note\">Guidance value used: " + rupee(l.guideRep) + " per sq yd" + (c.onGuidance ? ". The guidance value is higher than the price, so duty is charged on it." : ".") + "</p>";
  }
  [sel, inSize, inRate, inMisc].forEach(function (e) { e.addEventListener("input", calculate); });
  calculate();

  /* ---------- Checks and sources ---------- */
  document.getElementById("risks").innerHTML = RISKS.map(function (r) {
    return "<li><strong>" + r.date + ".</strong> " + r.what + " <a href=\"" + r.src + "\" target=\"_blank\" rel=\"noopener\">" + r.srcName + "</a></li>";
  }).join("");
  document.getElementById("checks").innerHTML = CHECKS.map(function (c) {
    return "<li><strong>" + c[0] + ".</strong> " + c[1] + " <a href=\"" + c[2] + "\">" + c[3] + "</a></li>";
  }).join("");
  document.getElementById("sources").innerHTML = SOURCES.length
    ? "<div class=\"table-wrap\"><table><thead><tr><th>Source</th><th>Used for</th><th>How far it is checked</th><th>Limits</th></tr></thead><tbody>" +
      SOURCES.map(function (s) { return "<tr><td>" + s[0] + "</td><td>" + s[1] + "</td><td>" + s[2] + "</td><td>" + s[3] + "</td></tr>"; }).join("") + "</tbody></table></div>"
    : "<p class=\"note\">No source list is available.</p>";
})();
