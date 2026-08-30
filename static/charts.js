// charts.js — small treasury + risk trend chart for the dashboard

const treasuryCtx = document.getElementById('treasuryChart');
let treasuryChart = null;
let history = [];

function initTreasuryChart() {
  if (!treasuryCtx) return;
  treasuryChart = new Chart(treasuryCtx.getContext('2d'), {
    type: 'line',
    data: {
      labels: [],
      datasets: [
        {
          label: 'Treasury (INR)',
          data: [],
          borderColor: '#2ec9a0',
          backgroundColor: 'rgba(46,201,160,0.12)',
          tension: 0.25,
          pointRadius: 0,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { display: false },
        y: { display: false },
      },
      plugins: { legend: { display: false } },
    },
  });
}

async function sampleState() {
  try {
    const s = await fetch('/api/state').then(r => r.json());
    const t = s.treasury?.treasury ?? (s.treasury || {}).treasury ?? null;
    const ts = Math.round(Date.now() / 1000);
    if (t == null) return;
    history.push({ t: t, ts });
    if (history.length > 48) history.shift();
    if (treasuryChart) {
      treasuryChart.data.labels = history.map(h => new Date(h.ts * 1000).toLocaleTimeString());
      treasuryChart.data.datasets[0].data = history.map(h => h.t);
      treasuryChart.update('none');
    }
  } catch (err) {
    // ignore transient errors
  }
}

initTreasuryChart();
// sample immediately, then every 6s
sampleState();
setInterval(sampleState, 6000);
