#!/usr/bin/env node
/**
 * Regression Testing (Smoke & Critical Guard Suite)
 * Target : https://ppdb-slbsanadharma.up.railway.app/ppdb-slb/
 * Tujuan : Memastikan alur kritikal, halaman publik/auth, dan proteksi akses tetap berjalan
 *          tanpa regresi setelah perubahan kode atau deployment.
 * Catatan: Non-destruktif, aman dijalankan berulang di server produksi tanpa mengubah data DB.
 */
const fs = require('fs');
const path = require('path');

const BASE = (process.env.BASE_URL || 'https://ppdb-slbsanadharma.up.railway.app/ppdb-slb').replace(/\/$/, '');
const EV_DIR = path.resolve(__dirname, '../evidence');
if (!fs.existsSync(EV_DIR)) fs.mkdirSync(EV_DIR, { recursive: true });

async function checkRoute(route, expectedStatuses, checkRedirectLogin = false) {
  const url = `${BASE}${route}`;
  const t0 = performance.now();
  const res = await fetch(url, { redirect: 'manual' });
  const dt = (performance.now() - t0).toFixed(1);
  const location = res.headers.get('location') || '';
  const statusOk = expectedStatuses.includes(res.status);
  const redirectOk = !checkRedirectLogin || location.includes('auth/login.php');
  return {
    route,
    url,
    status: res.status,
    location,
    ms: dt,
    pass: statusOk && redirectOk,
  };
}

async function runCase(id, title, evidenceFile, checksFn) {
  const timestamp = new Date().toISOString();
  const results = await checksFn();
  const allPass = results.every((r) => r.pass);

  const lines = [
    `=== REGRESSION TEST EVIDENCE: ${id} ===`,
    `Judul      : ${title}`,
    `Target     : ${BASE}`,
    `Waktu (UTC): ${timestamp}`,
    `Status     : ${allPass ? 'PASS' : 'FAIL'}`,
    '',
    'Detail Pengecekan:',
    ...results.map((r, i) =>
      `${i + 1}. [${r.pass ? 'PASS' : 'FAIL'}] ${r.route} -> HTTP ${r.status}` +
      (r.location ? ` (Location: ${r.location})` : '') +
      ` [${r.ms} ms]`
    ),
    '',
  ];

  const outPath = path.join(EV_DIR, evidenceFile);
  fs.writeFileSync(outPath, lines.join('\n'), 'utf8');
  console.log(`${id} (${title}): ${allPass ? 'PASS' : 'FAIL'} -> ${evidenceFile}`);
  return { id, title, pass: allPass, results };
}

(async () => {
  await runCase(
    'REG-01',
    'Regresi Ketersediaan Halaman Publik & Autentikasi',
    'EV-REG-01-valid-01.txt',
    async () => [
      await checkRoute('/', [200, 302]),
      await checkRoute('/auth/login.php', [200]),
      await checkRoute('/auth/register.php', [200]),
      await checkRoute('/auth/forgot-password.php', [200]),
    ]
  );

  await runCase(
    'REG-02',
    'Regresi Proteksi Halaman User & Admin Tanpa Sesi Login',
    'EV-REG-02-valid-01.txt',
    async () => [
      await checkRoute('/user/dashboard.php', [302], true),
      await checkRoute('/user/formulir.php', [302], true),
      await checkRoute('/user/upload-berkas.php', [302], true),
      await checkRoute('/user/pengumuman.php', [302], true),
      await checkRoute('/user/daftar-ulang.php', [302], true),
      await checkRoute('/admin/dashboard.php', [302], true),
      await checkRoute('/admin/verifikasi.php', [302], true),
      await checkRoute('/admin/pengumuman.php', [302], true),
    ]
  );

  await runCase(
    'REG-03',
    'Regresi Proteksi Endpoint AJAX Admin Tanpa Autentikasi',
    'EV-REG-03-valid-01.txt',
    async () => {
      const r1 = await (async () => {
        const url = `${BASE}/admin/detail-pendaftar.php?id=28`;
        const t0 = performance.now();
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'X-Requested-With': 'XMLHttpRequest' },
          body: 'ajax_verifikasi_dokumen=1&file_field=foto_siswa&status=verified',
          redirect: 'manual',
        });
        const dt = (performance.now() - t0).toFixed(1);
        const location = res.headers.get('location') || '';
        return {
          route: 'POST /admin/detail-pendaftar.php?id=28',
          status: res.status,
          location,
          ms: dt,
          pass: res.status === 302 && location.includes('auth/login.php'),
        };
      })();

      const r2 = await (async () => {
        const url = `${BASE}/admin/verifikasi.php?action=terima&id=28`;
        const t0 = performance.now();
        const res = await fetch(url, {
          method: 'GET',
          headers: { 'X-Requested-With': 'XMLHttpRequest' },
          redirect: 'manual',
        });
        const dt = (performance.now() - t0).toFixed(1);
        const location = res.headers.get('location') || '';
        return {
          route: 'GET /admin/verifikasi.php?action=terima&id=28',
          status: res.status,
          location,
          ms: dt,
          pass: res.status === 302 && location.includes('auth/login.php'),
        };
      })();

      return [r1, r2];
    }
  );
})();
