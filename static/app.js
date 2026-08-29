const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

const map = L.map("map", { zoomControl: true }).setView([22.5, 79.0], 5);
L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
  attribution: "&copy; OpenStreetMap &copy; CARTO",
  maxZoom: 18,
}).addTo(map);

const markers = {};
let initialTreasury = 50000000;

function riskClass(cat) {
  return "risk-" + String(cat || "LOW").replace("VERY_LOW", "LOW");
}

function fmtTime(ts) {
  const d = ts ? new Date(ts * 1000) : new Date();
  return d.toLocaleTimeString("en-IN", { hour12: false });
}

function renderTreasury(t) {
  document.getElementById("treasuryAmt").textContent = inr.format(t.treasury);
  document.getElementById("disbursedAmt").textContent = inr.format(t.total_disbursed);
  document.getElementById("payoutCount").textContent = t.payout_count;
  const pct = Math.max(4, Math.min(100, (t.treasury / (initialTreasury + t.total_disbursed || 1)) * 100));
  document.getElementById("treasuryBar").style.width = pct + "%";
}

function renderLedger(blocks) {
  const body = document.getElementById("ledgerBody");
  body.innerHTML = blocks.map((b) => {
    const tx = b.tx || {};
    return `<tr>
      <td>${b.index}</td>
      <td>${tx.type || "—"}</td>
      <td>${tx.region || tx.note || tx.decision || "—"}</td>
      <td class="${riskClass(tx.risk_category)}">${tx.risk_category ? tx.risk_category + " · " + tx.risk_score : "—"}</td>
      <td>${tx.amount ? inr.format(tx.amount) : "—"}</td>
      <td class="hash" title="${b.hash}">${b.hash}</td>
    </tr>`;
  }).join("");
}

function pushFeed(evt) {
  const li = document.createElement("li");
  let text = evt.kind;
  if (evt.kind === "disbursal") {
    text = `DISBURSED ${inr.format(evt.decision?.amount || 0)} → ${evt.region} (${evt.hazard} ${evt.risk?.risk_category})`;
  } else if (evt.kind === "assessment") {
    text = `ASSESS ${evt.region}: ${evt.risk?.risk_category} ${evt.risk?.risk_score} — ${evt.decision?.reason || "logged"}`;
  } else if (evt.kind === "monitor") {
    text = `MONITOR ${evt.site?.name}: ${evt.category} ${evt.score}`;
  } else if (evt.kind === "deposit") {
    text = `DEPOSIT ${inr.format(evt.amount)} · treasury ${inr.format(evt.treasury)}`;
  } else if (evt.message) {
    text = evt.message;
  }
  li.innerHTML = `<time>${fmtTime(evt.ts)}</time>${text}`;
  const feed = document.getElementById("feed");
  feed.prepend(li);
  while (feed.children.length > 40) feed.lastChild.remove();
}

function showResult(data) {
  const a = data.allocation || {};
  const n = a.normalized || {};
  const d = a.decision || {};
  const el = document.getElementById("lastResult");
  el.className = "result " + (n.risk_category || "") + (d.status === "executed" ? " executed" : "");
  el.innerHTML = `
    <div><strong class="${riskClass(n.risk_category)}">${n.risk_category || "—"} · ${n.risk_score ?? "—"}</strong>
      · ${n.hazard || ""} · ${data.location?.region || ""}</div>
    <div>${n.advice || ""}</div>
    <div>Contract: <strong>${d.status || "—"}</strong>
      ${d.amount ? " · " + inr.format(d.amount) : ""}
      ${d.reason ? " · " + d.reason : ""}</div>
    <div class="mono">${a.assessment_id || ""}</div>
  `;
}

function placeWatch(list) {
  list.forEach((site) => {
    const m = L.circleMarker([site.lat, site.lon], {
      radius: 8,
      color: site.hazard === "flood" ? "#3aa0d8" : site.hazard === "cyclone" ? "#2ec9a0" : "#e08a2e",
      fillOpacity: 0.85,
      weight: 1,
    }).addTo(map);
    m.bindTooltip(`${site.name} · ${site.hazard}`);
    m.on("click", () => {
      const f = document.getElementById("assessForm");
      f.region.value = site.name;
      f.lat.value = site.lat;
      f.lon.value = site.lon;
      f.hazard.value = site.hazard;
    });
    markers[site.id] = m;
  });
}

async function refresh() {
  const s = await fetch("/api/state").then((r) => r.json());
  if (!Object.keys(markers).length) placeWatch(s.watchlist);
  document.getElementById("engineChip").textContent = "engine " + s.engine_mode;
  document.getElementById("chainChip").textContent = s.chain.valid
    ? `chain valid · h ${s.chain.height}`
    : "CHAIN BROKEN";
  document.getElementById("chainChip").className = "chip " + (s.chain.valid ? "ok" : "");
  renderTreasury(s.treasury);
  renderLedger(s.ledger);
  const sel = document.getElementById("eqRegion");
  if (!sel.options.length) {
    s.eq_regions.forEach((r) => {
      const o = document.createElement("option");
      o.value = r; o.textContent = r;
      sel.appendChild(o);
    });
  }
  s.events.slice().reverse().forEach(pushFeed);
}

document.getElementById("assessForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target;
  const body = {
    region: f.region.value,
    hazard: f.hazard.value,
    lat: Number(f.lat.value),
    lon: Number(f.lon.value),
    month: Number(f.month.value),
    eq_region: f.eq_region.value,
    eq_month: Number(f.month.value),
    rainfall: { JUN: Number(f.JUN.value), JUL: Number(f.JUL.value), AUG: Number(f.AUG.value) },
    auto_disburse: f.auto.checked,
  };
  const data = await fetch("/api/assess", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).then((r) => r.json());
  showResult(data);
  if (data.allocation?.treasury) renderTreasury(data.allocation.treasury);
  const s = await fetch("/api/state").then((r) => r.json());
  renderLedger(s.ledger);
  if (body.lat && body.lon) {
    L.circleMarker([body.lat, body.lon], {
      radius: 11,
      color: data.allocation?.normalized?.risk_category === "SEVERE" ? "#e25b45"
        : data.allocation?.normalized?.risk_category === "HIGH" ? "#d4a017" : "#2ec9a0",
      fillOpacity: 0.3,
    }).addTo(map).bindPopup(`${body.region}: ${data.allocation?.normalized?.risk_category}`);
  }
});

document.getElementById("depositForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const amount = Number(document.getElementById("depositAmt").value);
  const res = await fetch("/api/deposit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ amount }),
  }).then((r) => r.json());
  renderTreasury(res.treasury);
});

document.getElementById("verifyBtn").addEventListener("click", async () => {
  const v = await fetch("/api/verify").then((r) => r.json());
  document.getElementById("chainChip").textContent = v.valid
    ? `verified · tip ${v.tip.slice(0, 10)}…`
    : `BROKEN at ${v.broken_at}`;
});

const es = new EventSource("/api/stream");
es.onmessage = (msg) => {
  const evt = JSON.parse(msg.data);
  if (evt.kind === "hello") return;
  pushFeed(evt);
  if (evt.decision?.treasury_after != null || evt.treasury) {
    fetch("/api/state").then((r) => r.json()).then((s) => {
      renderTreasury(s.treasury);
      renderLedger(s.ledger);
      document.getElementById("chainChip").textContent = `chain valid · h ${s.chain.height}`;
    });
  }
};

fetch("/api/contract").then((r) => r.json()).then((c) => {
  document.getElementById("solSrc").textContent = c.solidity;
});

setInterval(() => {
  document.getElementById("clock").textContent = new Date().toLocaleString("en-IN");
}, 1000);

refresh();
