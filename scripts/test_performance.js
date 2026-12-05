#!/usr/bin/env node
/**
 * Performance Testing (Response Time & Light Load Testing)
 * Target : https://ppdb-slbsanadharma.up.railway.app/ppdb-slb/
 * Tools  : Node.js built-in fetch + performance.now() (tanpa install library tambahan)
 * Catatan: Menggunakan beban ringan (maks 5 virtual users bersamaan) agar aman di server produksi Railway.
 */
const fs = require('fs');
const path = require('path');

const BASE = (process.env.BASE_URL || 'https://ppdb-slbsanadharma.up.railway.app/ppdb-slb').replace(/\/$/, '');
const EV_DIR = path.resolve(__dirname, '../evidence');
if (!fs.existsSync(EV_DIR)) fs.mkdirSync(EV_DIR, { recursive: true });

function percentile(sorted, p) {
  if (!sorted.length) return 0;
  const idx = Math.ceil((p / 100) * sorted.length) - 1;
  return sorted[Math.max(0, Math.min(sorted.length - 1, idx))];
}

async function runScenario({ id, name, endpoint, vus, iterations, thresholdLabel, checkPass }) {
  const url = `${BASE}${endpoint}`;
  const times = [];
  let okCount = 0;
  let failCount = 0;
  const statuses = {};

  const startAll = performance.now();

  async function worker() {
    for (let i = 0; i < iterations; i++) {
      const t0 = performance.now();
      try {
        const res = await fetch(url, { redirect: 'manual' });
        await res.arrayBuffer();
        const dt = performance.now() - t0;
        times.push(dt);
        statuses[res.status] = (statuses[res.status] || 0) + 1;
        if (res.status >= 200 && res.status < 400) okCount++;
        else failCount++;
      } catch (err) {
        const dt = performance.now() - t0;
        times.push(dt);
        failCount++;
        statuses['ERR'] = (statuses['ERR'] || 0) + 1;
      }
    }
  }

  await Promise.all(Array.from({ length: vus }, () => worker()));
  const totalSec = (performance.now() - startAll) / 1000;

  times.sort((a, b) => a - b);
  const totalReq = okCount + failCount;
  const minMs = times[0] || 0;
  const maxMs = times[times.length - 1] || 0;
  const avgMs = times.reduce((s, v) => s + v, 0) / (times.length || 1);
  const p95Ms = percentile(times, 95);
  const errRate = (failCount / (totalReq || 1)) * 100;
  const rps = totalReq / (totalSec || 1);

  const metrics = {
    totalReq, okCount, failCount, errRate, minMs, avgMs, p95Ms, maxMs, rps, totalSec, statuses
  };
  const passed = checkPass(metrics);
  const statusStr = passed ? 'PASS' : 'FAIL';
  const evFile = `EV-${id}-${passed ? 'valid' : 'gagal'}-01.txt`;

  const report = [
    `=== PERFORMANCE TESTING EXECUTION (${id}) ===`,
    `Timestamp    : ${new Date().toISOString()}`,
    `Node.js      : ${process.version}`,
    `Scenario     : ${name}`,
    `Endpoint     : GET ${url}`,
    `Profile      : ${vus} Virtual User(s) x ${iterations} iterasi = ${totalReq} total request`,
    `Total Waktu  : ${totalSec.toFixed(2)} detik`,
    `HTTP Status  : ${JSON.stringify(statuses)}`,
    `Sukses/Gagal : ${okCount} sukses / ${failCount} gagal (Error Rate: ${errRate.toFixed(2)}%)`,
    `Response Time: Min=${minMs.toFixed(1)} ms | Avg=${avgMs.toFixed(1)} ms | P95=${p95Ms.toFixed(1)} ms | Max=${maxMs.toFixed(1)} ms`,
    `Throughput   : ${rps.toFixed(2)} req/detik`,
    `Threshold    : ${thresholdLabel}`,
    `Status       : ${statusStr}`,
  ].join('\n') + '\n';

  fs.writeFileSync(path.join(EV_DIR, evFile), report, 'utf8');
  console.log(report);
  return { id, passed, evFile, metrics };
}

(async () => {
  const results = [];
  results.push(await runScenario({
    id: 'PF-01',
    name: 'Baseline Response Time halaman Login (1 VU berurutan)',
    endpoint: '/auth/login.php',
    vus: 1,
    iterations: 10,
    thresholdLabel: 'Avg < 2000 ms & Error Rate = 0%',
    checkPass: (m) => m.avgMs < 2000 && m.errRate === 0,
  }));

  results.push(await runScenario({
    id: 'PF-02',
    name: 'Light Concurrent Load halaman Login (5 VU bersamaan)',
    endpoint: '/auth/login.php',
    vus: 5,
    iterations: 4,
    thresholdLabel: 'P95 < 3000 ms & Error Rate = 0%',
    checkPass: (m) => m.p95Ms < 3000 && m.errRate === 0,
  }));

  results.push(await runScenario({
    id: 'PF-03',
    name: 'Light Concurrent Load halaman Registrasi (5 VU bersamaan)',
    endpoint: '/auth/register.php',
    vus: 5,
    iterations: 4,
    thresholdLabel: 'P95 < 3000 ms & Error Rate = 0%',
    checkPass: (m) => m.p95Ms < 3000 && m.errRate === 0,
  }));

  const passCount = results.filter(r => r.passed).length;
  console.log(`RINGKASAN PERFORMANCE TESTING: ${passCount}/${results.length} PASS`);
})();
