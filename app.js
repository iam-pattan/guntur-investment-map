(function () {
  "use strict";

  var TIER_COLOR = { A: "#0f8a5f", B: "#d97706", C: "#7c3aed", D: "#475569" };
  var mid = function (l) { return l.ask ? (l.ask[0] + l.ask[1]) / 2 : null; };
  var rupee = function (n) { return n == null ? "No data" : "₹" + Math.round(n).toLocaleString("en-IN"); };
  var lakh = function (n) { return "₹" + (n / 100000).toFixed(2) + " lakh"; };
  var ALL_IN_DUTY = 0.075;
  var BUDGET = 4000000;

  function allIn(l, size, rate) {
    var price = size * rate;
    var dutiable = l.guideRep ? Math.max(price, l.guideRep * size) : price;
    return { price: price, duty: dutiable * ALL_IN_DUTY, onGuidance: l.guideRep && l.guideRep * size > price };
  }

  /* ---------- Map ---------- */
  var BINS = [
    { max: 12000, color: "#0f8a5f", label: "Under ₹12,000" },
    { max: 18000, color: "#65a30d", label: "₹12,000 to ₹18,000" },
    { max: 24000, color: "#eab308", label: "₹18,000 to ₹24,000" },
    { max: 30000, color: "#f97316", label: "₹24,000 to ₹30,000" },
    { max: Infinity, color: "#dc2626", label: "Over ₹30,000" }
  ];
  var RATIO = [
    { max: 1.5, color: "#0f8a5f", label: "Up to 1.5 times guidance" },
    { max: 3, color: "#eab308", label: "1.5 to 3 times guidance" },
    { max: Infinity, color: "#dc2626", label: "Over 3 times guidance" }
  ];
  var NO_DATA = "#64748b";

  function colorFor(l, mode) {
    if (mode === "tier") return TIER_COLOR[l.tier];
    var m = mid(l);
    if (mode === "ask") {
      if (m == null) return NO_DATA;
      for (var i = 0; i < BINS.length; i++) if (m < BINS[i].max) return BINS[i].color;
    }
    var r = m && l.guideRep ? m / l.guideRep : null;
    if (r == null) return NO_DATA;
    for (var j = 0; j < RATIO.length; j++) if (r < RATIO[j].max) return RATIO[j].color;
    return NO_DATA;
  }

  var map = L.map("map", { scrollWheelZoom: false }).setView([16.34, 80.46], 11);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19, attribution: "© <a href=\"https://www.openstreetmap.org/copyright\">OpenStreetMap</a> contributors"
  }).addTo(map);

  var selected = null, mode = "ask", markers = {};

  function drawMarkers() {
    Object.keys(markers).forEach(function (k) { map.removeLayer(markers[k]); });
    markers = {};
    LOCALITIES.forEach(function (l) {
      var m = L.circleMarker([l.lat, l.lon], {
        radius: selected === l.id ? 14 : 10, color: "#14171c", weight: 2,
        fillColor: colorFor(l, mode), fillOpacity: 0.95, alt: l.name
      });
      m.bindTooltip("<b>" + l.name + "</b>" + (l.ask ? "<br>" + rupee(l.ask[0]) + " to " + rupee(l.ask[1]) + " per sq yd" : ""), { direction: "top", offset: [0, -10] });
      m.on("click", function () { select(l.id); });
      m.addTo(map);
      markers[l.id] = m;
    });
  }

  function drawLegend() {
    var keys = mode === "tier" ? Object.keys(TIERS).map(function (k) { return { color: TIER_COLOR[k], label: "Tier " + k + ": " + TIERS[k].label }; })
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
    var c = l.ask ? allIn(l, 150, l.ask[0]) : null;
    var ratio = mid(l) && l.guideRep ? (mid(l) / l.guideRep).toFixed(1) + " times" : "Not comparable";
    var rows = [
      ["Locality", l.area],
      ["Asking price", l.ask ? rupee(l.ask[0]) + " to " + rupee(l.ask[1]) : "No asking evidence"],
      ["Price sources", l.askSrc],
      ["Guidance value", l.guide ? rupee(l.guide[0]) + (l.guide[0] !== l.guide[1] ? " to " + rupee(l.guide[1]) : "") : "Not found"],
      ["Asking against guidance", ratio],
      ["Listings", l.listNote],
      ["Portal trend", l.trend ? (l.trend.c1y == null ? "Quarterly rises of 1 to 2 per cent" : (l.trend.c1y > 0 ? "+" : "") + l.trend.c1y + " per cent in a year") + " (" + l.trend.src + ")" : "No series found"],
      ["Flood area", l.flood ? "On a state or news list of flood-affected areas" : "Not on the lists found"],
      ["Approval risk", l.risk || "None reported"]
    ];
    if (l.ask) rows.push(["All-in at the lowest asking price, 150 sq yd", lakh(c.price + c.duty + 75000) + (c.onGuidance ? " (duty is charged on the guidance value)" : "")]);
    document.getElementById("detail").innerHTML = '<span class="tag ' + l.tier.toLowerCase() + '">Tier ' + l.tier + "</span><h3>" + l.name + "</h3><div class=\"detail-list\">" +
      rows.map(function (r) { return "<div><dt>" + r[0] + "</dt><dd>" + r[1] + "</dd></div>"; }).join("") + "</div><p class=\"note\">" + l.note + "</p>";
  }

  document.querySelectorAll(".controls button").forEach(function (b) {
    b.addEventListener("click", function () {
      mode = b.dataset.mode;
      document.querySelectorAll(".controls button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      drawMarkers(); drawLegend();
    });
  });
  document.getElementById("list").innerHTML = LOCALITIES.map(function (l) {
    return '<button type="button" role="listitem" data-id="' + l.id + '" aria-pressed="false"><span class="sw" style="background:' + TIER_COLOR[l.tier] + '"></span>' + l.name + "</button>";
  }).join("");
  document.querySelectorAll("#list button").forEach(function (b) { b.addEventListener("click", function () { select(b.dataset.id); }); });
  drawMarkers(); drawLegend(); select("gorantla");
  map.fitBounds(L.latLngBounds(LOCALITIES.map(function (l) { return [l.lat, l.lon]; })), { padding: [24, 24] });

  /* ---------- Summary tiles ---------- */
  var withPhone = LEADS.filter(function (l) { return l.phone.length; }).length;
  var tiles = [
    ["#" + "1d4ed8", LOCALITIES.length, "localities mapped"],
    ["#" + "0f8a5f", LOCALITIES.filter(function (l) { return l.tier === "A"; }).length, "localities in the best-fit tier"],
    ["#" + "d97706", withPhone, "leads with a published phone number"],
    ["#" + "7c3aed", AUCTIONS.length, "bank auctions to compare against"]
  ];
  var statsEl = document.getElementById("stats");
  statsEl.innerHTML = tiles.map(function (t, i) { return '<li class="stat" style="background:' + t[0] + '"><b data-n="' + t[1] + '">0</b><span>' + t[2] + "</span></li>"; }).join("");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  statsEl.querySelectorAll("b").forEach(function (b) {
    var n = +b.dataset.n, step = function (k) { b.textContent = Math.round(n * k); };
    if (reduce) { step(1); return; }
    var start = null;
    var tick = function (ts) { if (!start) start = ts; var k = Math.min(1, (ts - start) / 700); step(1 - Math.pow(1 - k, 3)); if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  });

  /* ---------- Price table ---------- */
  var t = "";
  LOCALITIES.forEach(function (l) {
    var c = l.ask ? allIn(l, 150, l.ask[0]) : null;
    var total = c ? c.price + c.duty + 75000 : null;
    var ratio = mid(l) && l.guideRep ? (mid(l) / l.guideRep).toFixed(1) + " times" : "Not comparable";
    t += "<tr><td>" + l.name + "</td><td><span class=\"tag " + l.tier.toLowerCase() + "\">" + l.tier + "</span></td>" +
      "<td class=\"num\">" + rupee(l.ask ? l.ask[0] : null) + "</td><td class=\"num\">" + rupee(l.ask ? l.ask[1] : null) + "</td>" +
      "<td class=\"num\">" + (l.guide ? rupee(l.guide[0]) + (l.guide[0] !== l.guide[1] ? " to " + rupee(l.guide[1]) : "") : "Not found") + "</td>" +
      "<td class=\"num\">" + ratio + "</td>" +
      "<td class=\"num\">" + (total ? "<span class=\"" + (total > BUDGET ? "over" : "under") + "\">" + lakh(total) + (c.onGuidance ? "<br>charged on guidance" : "") + "</span>" : "No asking price") + "</td>" +
      "<td>" + l.listNote + (l.trend ? ". " + (l.trend.c1y == null ? "Quarterly rises of 1 to 2 per cent" : l.trend.c1y + " per cent in a year") + " (" + l.trend.src + ")" : "") + "</td></tr>";
  });
  document.querySelector("#price-table tbody").innerHTML = t;

  /* ---------- Tiers ---------- */
  document.getElementById("tiers").innerHTML = Object.keys(TIERS).map(function (k) {
    var names = LOCALITIES.filter(function (l) { return l.tier === k; }).map(function (l) { return "<li>" + l.name + "</li>"; }).join("");
    return '<div class="tier-card"><h3><span class="tag ' + k.toLowerCase() + '">Tier ' + k + "</span> " + TIERS[k].label + "</h3><p>" + TIERS[k].why + "</p><ul>" + names + "</ul></div>";
  }).join("");

  /* ---------- Infrastructure ---------- */
  var STATUS_COLOR = { DONE: "#0f8a5f", UC: "#1d4ed8", TENDER: "#d97706", ANN: "#64748b" };
  var STATUS_LABEL = { DONE: "Built and in use", UC: "Under construction", TENDER: "Tender invited", ANN: "Announced only" };
  document.querySelector("#infra-table tbody").innerHTML = INFRA.map(function (r) {
    return "<tr><td>" + r.name + "</td><td><span class=\"status\" style=\"background:" + STATUS_COLOR[r.status] + "\">" + STATUS_LABEL[r.status] + "</span></td><td>" + r.detail + "</td>" +
      "<td><a href=\"" + r.src + "\" target=\"_blank\" rel=\"noopener\">" + r.srcName + "</a></td></tr>";
  }).join("");

  /* ---------- Leads with contacts and sources ---------- */
  var leadFilter = "all";
  var linkText = function (u) { try { return new URL(u).hostname.replace("www.", ""); } catch (e) { return "Source"; } };

  function leadMatches(l) {
    if (leadFilter === "RERA mirror") return l.status === "RERA mirror";
    if (leadFilter === "phone") return l.phone.length > 0;
    if (leadFilter === "budget") return l.fits === 1;
    return true;
  }
  function renderLeads() {
    var shown = LEADS.filter(leadMatches);
    document.querySelector("#leads-table tbody").innerHTML = shown.map(function (r) {
      var digits = r.phone.map(function (p) { return "+91" + p.replace(/\s/g, ""); });
      var phones = r.phone.length
        ? r.phone.map(function (p, i) { return '<a class="btn call" href="tel:' + digits[i] + '">' + p + "</a>"; }).join("") +
          '<a class="btn wa" href="https://wa.me/' + digits[0] + '" target="_blank" rel="noopener">WhatsApp</a>'
        : '<span class="pill nophone">' + r.noPhone + "</span>";
      var phoneSrc = r.phoneSrc ? "<br>Number listed on: <a href=\"" + r.phoneSrc + "\" target=\"_blank\" rel=\"noopener\">" + r.phoneSrcName + "</a>" : "";
      return "<tr><td><b>" + r.project + "</b></td><td>" + r.place + "</td><td>" + r.size + "<br>" + r.price + "</td>" +
        "<td>" + r.approval + "<br><span class=\"pill" + (r.status === "RERA mirror" ? "" : " stated") + "\">" + r.status + "</span></td>" +
        "<td>" + r.who + "<br>" + phones + "</td>" +
        "<td><a href=\"" + r.src + "\" target=\"_blank\" rel=\"noopener\">" + linkText(r.src) + "</a><br><span class=\"note\">" + r.srcName + "</span>" + phoneSrc + "</td>" +
        "<td>" + r.caution + "</td></tr>";
    }).join("") || '<tr><td colspan="7">No lead matches this filter.</td></tr>';
    document.getElementById("leads-count").textContent = "Showing " + shown.length + " of " + LEADS.length + " leads.";
  }
  document.querySelectorAll(".chips button").forEach(function (b) {
    b.addEventListener("click", function () {
      leadFilter = b.dataset.f;
      document.querySelectorAll(".chips button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      renderLeads();
    });
  });
  renderLeads();

  document.querySelector("#auction-table tbody").innerHTML = AUCTIONS.map(function (r) {
    return "<tr><td>" + r.lender + "</td><td>" + r.place + "</td><td>" + r.size + "</td><td class=\"num\">" + r.reserve + "</td><td class=\"num\">" + rupee(r.rate) + "</td><td>" + r.date +
      "</td><td><a href=\"" + r.src + "\" target=\"_blank\" rel=\"noopener\">" + linkText(r.src) + "</a></td></tr>";
  }).join("");

  /* ---------- Calculator ---------- */
  var sel = document.getElementById("c-loc");
  sel.innerHTML = LOCALITIES.filter(function (l) { return l.guideRep; }).map(function (l) { return "<option value=\"" + l.id + "\">" + l.name + "</option>"; }).join("");
  sel.value = "gorantla";
  var inSize = document.getElementById("c-size"), inRate = document.getElementById("c-rate"), inMisc = document.getElementById("c-misc");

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
    return "<li><b>" + r.date + ".</b> " + r.what + " <a href=\"" + r.src + "\" target=\"_blank\" rel=\"noopener\">" + r.srcName + "</a></li>";
  }).join("");
  document.getElementById("checks").innerHTML = CHECKS.map(function (c) {
    return "<li><strong>" + c[0] + ".</strong> " + c[1] + " <a href=\"" + c[2] + "\">" + c[3] + "</a></li>";
  }).join("");
  document.getElementById("sources").innerHTML = "<div class=\"table-wrap\"><table><thead><tr><th>Source</th><th>Used for</th><th>How far it is checked</th><th>Limits</th></tr></thead><tbody>" +
    SOURCES.map(function (s) { return "<tr><td>" + s[0] + "</td><td>" + s[1] + "</td><td>" + s[2] + "</td><td>" + s[3] + "</td></tr>"; }).join("") + "</tbody></table></div>";

  /* ---------- Fade-in on scroll ---------- */
  document.querySelectorAll(".reveal").forEach(function (el) {
    if (!("IntersectionObserver" in window) || reduce) { el.classList.add("in"); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.08 });
    io.observe(el);
  });

  /* ---------- Accordion for Sources section ---------- */
  (function () {
    var btn = document.querySelector('.accordion-button');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var expanded = this.getAttribute('aria-expanded') === 'true';
      this.setAttribute('aria-expanded', !expanded);
      var content = document.getElementById('sources-table');
      if (content) {
        content.style.display = expanded ? 'none' : 'block';
      }
    });
  })();
})();
