#!/usr/bin/env node
/**
 * Security Testing (Passive & Non-Destructive)
 * Target : https://ppdb-slbsanadharma.up.railway.app/ppdb-slb/
 * Cakupan:
 *   - SEC-01: Broken Access Control (akses halaman privat tanpa sesi)
 *   - SEC-02: Unauthenticated API Access (akses endpoint AJAX Admin tanpa sesi)
 *   - SEC-03: Sensitive Data Exposure (akses langsung folder/file assets/uploads/ tanpa login)
 *   - SEC-04: HTTP Security Headers & Server/PHP Information Disclosure
 *   - SEC-05: Session Cookie Security Flags (HttpOnly, Secure, SameSite)
 * Catatan: Hanya melakukan pengecekan pasif (GET/HEAD/POST tanpa payload destruktif).
 */
const fs = require('fs');
const path = require('path');

const BASE = (process.env.BASE_URL || 'https://ppdb-slbsanadharma.up.railway.app/ppdb-slb').replace(/\/$/, '');
const EV_DIR = path.resolve(__dirname, '../evidence');
if (!fs.existsSync(EV_DIR)) fs.mkdirSync(EV_DIR, { recursive: true });

function saveEvidence(filename, lines) {
  const outPath = path.join(EV_DIR, filename);
  fs.writeFileSync(outPath, lines.join('\n') + '\n', 'utf8');
}

(async () => {
  const now = new Date().toISOString();

  // SEC-01: Broken Access Control - Unauthenticated Page Access
  {
    const routes = [
      '/user/dashboard.php',
      '/user/formulir.php',
      '/user/upload-berkas.php',
      '/user/pengumuman.php',
      '/user/daftar-ulang.php',
      '/admin/dashboard.php',
      '/admin/verifikasi.php',
      '/admin/detail-pendaftar.php?id=28',
      '/admin/pengumuman.php',
    ];
    const results = [];
    for (const r of routes) {
      const res = await fetch(`${BASE}${r}`, { redirect: 'manual' });
      const loc = res.headers.get('location') || '';
      const pass = res.status === 302 && loc.includes('auth/login.php');
      results.push({ r, status: res.status, loc, pass });
    }
    const allPass = results.every((x) => x.pass);
    saveEvidence('EV-SEC-01-valid-01.txt', [
      '=== SECURITY TEST EVIDENCE: SEC-01 ===',
      'Kategori   : Broken Access Control (Akses Halaman Privat Tanpa Sesi)',
      `Target     : ${BASE}`,
      `Waktu (UTC): ${now}`,
      `Status     : ${allPass ? 'PASS' : 'FAIL'}`,
      '',
      ...results.map((x, i) => `${i + 1}. [${x.pass ? 'PASS' : 'FAIL'}] ${x.r} -> HTTP ${x.status} (Location: ${x.loc})`),
    ]);
    console.log(`SEC-01: ${allPass ? 'PASS' : 'FAIL'}`);
  }

  // SEC-02: Unauthenticated API Access
  {
    const resPost = await fetch(`${BASE}/admin/detail-pendaftar.php?id=28`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'X-Requested-With': 'XMLHttpRequest' },
      body: 'ajax_verifikasi_dokumen=1&file_field=foto_siswa&status=verified',
      redirect: 'manual',
    });
    const locPost = resPost.headers.get('location') || '';
    const passPost = resPost.status === 302 && locPost.includes('auth/login.php');

    const resGet = await fetch(`${BASE}/admin/verifikasi.php?action=terima&id=28`, {
      method: 'GET',
      headers: { 'X-Requested-With': 'XMLHttpRequest' },
      redirect: 'manual',
    });
    const locGet = resGet.headers.get('location') || '';
    const passGet = resGet.status === 302 && locGet.includes('auth/login.php');

    const allPass = passPost && passGet;
    saveEvidence('EV-SEC-02-valid-01.txt', [
      '=== SECURITY TEST EVIDENCE: SEC-02 ===',
      'Kategori   : Broken Access Control (Endpoint AJAX Admin Tanpa Autentikasi)',
      `Target     : ${BASE}`,
      `Waktu (UTC): ${now}`,
      `Status     : ${allPass ? 'PASS' : 'FAIL'}`,
      '',
      `1. [${passPost ? 'PASS' : 'FAIL'}] POST /admin/detail-pendaftar.php?id=28 -> HTTP ${resPost.status} (Location: ${locPost})`,
      `2. [${passGet ? 'PASS' : 'FAIL'}] GET /admin/verifikasi.php?action=terima&id=28 -> HTTP ${resGet.status} (Location: ${locGet})`,
    ]);
    console.log(`SEC-02: ${allPass ? 'PASS' : 'FAIL'}`);
  }

  // SEC-03: Sensitive Data Exposure (assets/uploads/ direct access & directory listing)
  {
    const fileUrl = `${BASE}/assets/uploads/28_foto_siswa_1796398132.jpg`;
    const resFile = await fetch(fileUrl, { method: 'HEAD', redirect: 'manual' });
    const dirUrl = `${BASE}/assets/uploads/`;
    const resDir = await fetch(dirUrl, { method: 'GET', redirect: 'manual' });
    const dirBody = await resDir.text();
    const dirListed = resDir.status === 200 && /index of/i.test(dirBody);

    const fileExposed = resFile.status === 200;
    const allPass = !fileExposed && !dirListed;
    saveEvidence('EV-SEC-03-gagal-01.txt', [
      '=== SECURITY TEST EVIDENCE: SEC-03 ===',
      'Kategori   : Sensitive Data Exposure (Akses Publik Berkas Pendaftar)',
      `Target     : ${BASE}`,
      `Waktu (UTC): ${now}`,
      `Status     : ${allPass ? 'PASS' : 'FAIL'} (Temuan: BUG-02)`,
      '',
      `1. [${!fileExposed ? 'PASS' : 'FAIL'}] HEAD ${fileUrl} -> HTTP ${resFile.status} (${resFile.headers.get('content-type') || '-'}, ${resFile.headers.get('content-length') || '-'} bytes)`,
      `2. [${!dirListed ? 'PASS' : 'FAIL'}] GET ${dirUrl} (Directory Listing) -> HTTP ${resDir.status} (Index of exposed: ${dirListed})`,
    ]);
    console.log(`SEC-03: ${allPass ? 'PASS' : 'FAIL'}`);
  }

  // SEC-04: HTTP Security Headers & Information Disclosure
  {
    const res = await fetch(`${BASE}/auth/login.php`, { method: 'GET', redirect: 'manual' });
    const requiredHeaders = [
      'strict-transport-security',
      'x-frame-options',
      'x-content-type-options',
      'content-security-policy',
      'referrer-policy',
    ];
    const headerStatus = requiredHeaders.map((h) => ({
      header: h,
      value: res.headers.get(h),
      present: res.headers.has(h),
    }));
    const xPoweredBy = res.headers.get('x-powered-by') || '(tidak ada)';
    const serverHdr = res.headers.get('server') || '(tidak ada)';
    const missingCount = headerStatus.filter((h) => !h.present).length;
    const infoDisclosed = xPoweredBy !== '(tidak ada)';
    const allPass = missingCount === 0 && !infoDisclosed;

    saveEvidence('EV-SEC-04-gagal-01.txt', [
      '=== SECURITY TEST EVIDENCE: SEC-04 ===',
      'Kategori   : Security Misconfiguration (HTTP Security Headers & Info Disclosure)',
      `Target     : ${BASE}/auth/login.php`,
      `Waktu (UTC): ${now}`,
      `Status     : ${allPass ? 'PASS' : 'FAIL'} (Temuan: BUG-04)`,
      '',
      'Security Headers:',
      ...headerStatus.map((h) => `- ${h.header}: ${h.present ? h.value : 'MISSING'}`),
      '',
      'Information Disclosure Headers:',
      `- x-powered-by: ${xPoweredBy}`,
      `- server: ${serverHdr}`,
    ]);
    console.log(`SEC-04: ${allPass ? 'PASS' : 'FAIL'}`);
  }

  // SEC-05: Session Cookie Security Flags
  {
    const res = await fetch(`${BASE}/auth/login.php`, { method: 'GET', redirect: 'manual' });
    const setCookie = res.headers.get('set-cookie') || '';
    const hasHttpOnly = /httponly/i.test(setCookie);
    const hasSecure = /;\s*secure/i.test(setCookie);
    const hasSameSite = /samesite=/i.test(setCookie);
    const allPass = Boolean(setCookie) && hasHttpOnly && hasSecure && hasSameSite;

    saveEvidence('EV-SEC-05-gagal-01.txt', [
      '=== SECURITY TEST EVIDENCE: SEC-05 ===',
      'Kategori   : Session Management (Cookie Security Flags)',
      `Target     : ${BASE}/auth/login.php`,
      `Waktu (UTC): ${now}`,
      `Status     : ${allPass ? 'PASS' : 'FAIL'} (Temuan: BUG-05)`,
      '',
      `Set-Cookie : ${setCookie || '(tidak ada)'}`,
      `- HttpOnly : ${hasHttpOnly ? 'YA' : 'TIDAK'}`,
      `- Secure   : ${hasSecure ? 'YA' : 'TIDAK'}`,
      `- SameSite : ${hasSameSite ? 'YA' : 'TIDAK'}`,
    ]);
    console.log(`SEC-05: ${allPass ? 'PASS' : 'FAIL'}`);
  }
})();
