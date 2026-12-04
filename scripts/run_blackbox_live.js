const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { chromium } = require(path.resolve(__dirname, 'automation/node_modules/@playwright/test'));

const BASE = process.env.BASE_URL || 'https://ppdb-slbsanadharma.up.railway.app/ppdb-slb/';
const EV = path.resolve(__dirname, '../evidence');
const TD = path.resolve(__dirname, 'testdata');
const U_EMAIL = process.env.U_EMAIL;
const U_PASS  = process.env.U_PASS;
const A_EMAIL = process.env.A_EMAIL;
const A_PASS  = process.env.A_PASS;
const log = {};

function rec(id, data) {
  data.timestamp = new Date().toISOString();
  log[id] = data;
  console.log(`\n=== [${id}] ===`, JSON.stringify(data));
}

function snapScreen(filename) {
  const full = path.join(EV, filename);
  execSync(`scrot -o "${full}"`);
  return filename;
}

async function withBrowser(headed, fn) {
  const browser = await chromium.launch({
    headless: !headed,
    args: headed
      ? ['--window-position=0,0', '--window-size=1366,900', '--disable-dev-shm-usage', '--no-sandbox', '--disable-gpu', '--no-first-run', '--no-default-browser-check']
      : ['--disable-dev-shm-usage', '--no-sandbox', '--disable-gpu']
  });
  const ctx = await browser.newContext(headed ? { viewport: null } : { viewport: { width: 1366, height: 900 } });
  const page = await ctx.newPage();
  try {
    return await fn(page, ctx);
  } finally {
    await ctx.close();
    await browser.close();
  }
}

async function login(page, email, pass) {
  await page.goto(BASE + 'auth/login.php', { waitUntil: 'networkidle' });
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', pass);
  await page.click('button[type="submit"]');
  await page.waitForLoadState('networkidle');
}

(async () => {
  // 1. AUTENTIKASI: TC-02, TC-03, TC-06, TC-07, TC-08, TC-10 (tanpa login)
  await withBrowser(false, async (p) => {
    // TC-02: Login password salah
    await login(p, U_EMAIL, 'salah123');
    const txt02 = (await p.locator('body').innerText()).replace(/\s+/g, ' ');
    await p.screenshot({ path: path.join(EV, 'EV-TC-02-gagal-01.png') });
    rec('TC-02', { url: p.url(), errorShown: txt02.includes('Email atau password salah!') });

    // TC-03: Login email tidak terdaftar
    await login(p, 'tidakada_qa@contoh.com', 'bebas123');
    const txt03 = (await p.locator('body').innerText()).replace(/\s+/g, ' ');
    await p.screenshot({ path: path.join(EV, 'EV-TC-03-gagal-01.png') });
    rec('TC-03', { url: p.url(), errorShown: txt03.includes('Email atau password salah!') });

    // TC-06: Registrasi BVA password 5 karakter -> tombol Daftar Sekarang disabled
    await p.goto(BASE + 'auth/register.php', { waitUntil: 'networkidle' });
    await p.fill('input[name="nama_lengkap"]', 'Uji BVA Lima');
    await p.fill('input[name="email"]', 'ujibva5@contoh.com');
    await p.fill('input[name="no_hp"]', '081234567890');
    await p.fill('input[name="password"]', '12345');
    await p.fill('input[name="confirm_password"]', '12345');
    await p.locator('input[type="checkbox"]').first().check();
    await p.waitForTimeout(300);
    const btnDis06 = await p.locator('button[type="submit"]').isDisabled();
    await p.screenshot({ path: path.join(EV, 'EV-TC-06-gagal-01.png'), fullPage: true });
    rec('TC-06', { url: p.url(), passwordLen: 5, submitDisabled: btnDis06 });

    // TC-07: Registrasi BVA password 6 karakter -> tombol Daftar Sekarang enabled (tanpa submit)
    await p.fill('input[name="password"]', '123456');
    await p.fill('input[name="confirm_password"]', '123456');
    await p.waitForTimeout(300);
    const btnDis07 = await p.locator('button[type="submit"]').isDisabled();
    await p.screenshot({ path: path.join(EV, 'EV-TC-07-valid-01.png'), fullPage: true });
    rec('TC-07', { url: p.url(), passwordLen: 6, submitDisabled: btnDis07, note: 'Tombol aktif; tidak disubmit agar tidak membuat akun dummy di DB produksi' });

    // TC-08: Registrasi email sudah terdaftar (pakgunz01@gmail.com) -> submit ditolak
    await p.fill('input[name="email"]', U_EMAIL);
    await p.click('button[type="submit"]');
    await p.waitForLoadState('networkidle');
    const txt08 = (await p.locator('body').innerText()).replace(/\s+/g, ' ');
    await p.screenshot({ path: path.join(EV, 'EV-TC-08-gagal-01.png'), fullPage: true });
    rec('TC-08', { url: p.url(), errorMatch: txt08.match(/Email sudah terdaftar!?/)?.[0] || txt08.slice(0, 200) });

    // TC-10: Lupa password email tidak terdaftar
    await p.goto(BASE + 'auth/forgot-password.php', { waitUntil: 'networkidle' });
    await p.fill('input[name="email"]', 'tidakada_qa@contoh.com');
    await p.click('button[type="submit"]');
    await p.waitForLoadState('networkidle');
    const txt10 = (await p.locator('body').innerText()).replace(/\s+/g, ' ');
    await p.screenshot({ path: path.join(EV, 'EV-TC-10-gagal-01.png') });
    rec('TC-10', { url: p.url(), msgMatch: txt10.match(/Email tidak terdaftar[^!\n]*!?/i)?.[0] || txt10.slice(0, 250) });
  });

  // 2. USER LOGIN, BERANDA, FORMULIR (TC-01, TC-12, TC-13) + OTORISASI (TC-25) + LOGOUT (TC-05)
  await withBrowser(true, async (p) => {
    await login(p, U_EMAIL, U_PASS);
    // TC-01: Login User valid
    await p.waitForTimeout(300);
    snapScreen('EV-TC-01-valid-01.png');
    rec('TC-01', { finalUrl: p.url(), hasBeranda: (await p.locator('body').innerText()).includes('Progress Pendaftaran') });

    // TC-12: Beranda User full-page
    await p.screenshot({ path: path.join(EV, 'EV-TC-12-valid-01.png'), fullPage: true });
    rec('TC-12', { url: p.url(), text: (await p.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 500) });

    // TC-14: Formulir Langkah 2 field wajib kosong (headed Chrome)
    await p.goto(BASE + 'user/formulir.php?step=1', { waitUntil: 'networkidle' });
    const origNama = await p.inputValue('input[name="nama_lengkap"]');
    await p.fill('input[name="nama_lengkap"]', '');
    await p.click('button[type="submit"]');
    await p.waitForTimeout(500);
    const val14 = await p.evaluate(() => {
      const inp = document.querySelector('input[name="nama_lengkap"]');
      return { valueMissing: inp.validity.valueMissing, validationMessage: inp.validationMessage, isInvalid: inp.classList.contains('is-invalid') };
    });
    snapScreen('EV-TC-14-gagal-01.png');
    // Test whitespace-only -> custom JS alert
    let wsAlert = null;
    p.once('dialog', async d => { wsAlert = d.message(); await d.accept(); });
    await p.fill('input[name="nama_lengkap"]', '   ');
    await p.click('button[type="submit"]');
    await p.waitForTimeout(300);
    await p.fill('input[name="nama_lengkap"]', origNama);
    rec('TC-14', { url: p.url(), validityEmpty: val14, whitespaceAlert: wsAlert });

    // TC-13: Formulir Langkah 1 -> 2 -> 3 -> 4 -> 5 valid
    await p.goto(BASE + 'user/formulir.php', { waitUntil: 'networkidle' });
    await p.locator('label.jenjang-card', { hasText: 'SDLB' }).click();
    await p.click('button[type="submit"]');
    await p.waitForLoadState('networkidle'); // step=1
    const urlStep1 = p.url();
    if ((await p.inputValue('input[name="nama_lengkap"]')) !== origNama) {
      await p.fill('input[name="nama_lengkap"]', origNama);
    }
    await p.click('button[type="submit"]');
    await p.waitForLoadState('networkidle'); // step=2
    const urlStep2 = p.url();
    await p.click('button[type="submit"]');
    await p.waitForLoadState('networkidle'); // step=3
    const urlStep3 = p.url();
    await p.click('button[type="submit"]');
    await p.waitForLoadState('networkidle'); // step=4
    const urlStep4 = p.url();
    await p.screenshot({ path: path.join(EV, 'EV-TC-13-valid-01.png'), fullPage: true });
    rec('TC-13', { transitions: [urlStep1, urlStep2, urlStep3, urlStep4], hasMulaiUpload: (await p.locator('body').innerText()).includes('Mulai Upload Berkas') });

    // TC-25: Otorisasi - User biasa coba buka admin/dashboard.php -> ditolak ke login
    const resp25 = [];
    p.on('response', r => { if (r.url().includes('admin/dashboard') || r.url().includes('login.php')) resp25.push({ url: r.url(), status: r.status(), loc: r.headers()['location'] }); });
    await p.goto(BASE + 'admin/dashboard.php', { waitUntil: 'networkidle' });
    await p.waitForTimeout(400);
    snapScreen('EV-TC-25-gagal-01.png');
    rec('TC-25', { requested: BASE + 'admin/dashboard.php', finalUrl: p.url(), responses: resp25 });

    // Re-login user then test TC-05 Logout (headed Chrome showing ?logout=success)
    await login(p, U_EMAIL, U_PASS);
    await p.locator('a[href*="logout"]').first().click();
    await p.waitForLoadState('networkidle');
    await p.waitForTimeout(400);
    const logoutAlerts = await p.locator('.alert, .alert-box').allInnerTexts();
    snapScreen('EV-TC-05-valid-01.png');
    rec('TC-05', { finalUrl: p.url(), logoutMessageDisplayed: logoutAlerts });
  });

  // 3. ADMIN LOGIN (TC-04), DASHBOARD & FILTER (TC-22 part 1), REJECT FOTO SISWA -> GUARD TERIMA (TC-23)
  let fotoUrl = '';
  await withBrowser(false, async (p) => {
    await login(p, A_EMAIL, A_PASS);
    // TC-04: Login Admin valid
    await p.screenshot({ path: path.join(EV, 'EV-TC-04-valid-01.png'), fullPage: false });
    const dashTxt = (await p.locator('body').innerText()).replace(/\s+/g, ' ');
    rec('TC-04', { finalUrl: p.url(), dashboardSummary: dashTxt.slice(0, 380) });

    // TC-22 part 1: Verifikasi tab Diterima
    await p.goto(BASE + 'admin/verifikasi.php?status=diterima', { waitUntil: 'networkidle' });
    const diterimaCount = await p.locator('tbody tr').count();
    await p.screenshot({ path: path.join(EV, 'EV-TC-22-valid-01.png'), fullPage: true });

    // Grab Foto Siswa URL for TC-26 security test, and set Foto Siswa -> rejected for TC-23 & User Upload tests
    await p.goto(BASE + 'admin/detail-pendaftar.php?id=28', { waitUntil: 'networkidle' });
    fotoUrl = await p.locator('button[onclick*="bukaPreviewBerkas"]', { hasText: 'Foto Siswa' }).getAttribute('data-url');
    await p.locator('button[onclick*="bukaPreviewBerkas"]', { hasText: 'Foto Siswa' }).click();
    await p.waitForTimeout(300);
    await p.locator('button[onclick="pilihStatusDokumen(\'rejected\')"]').click();
    await p.locator('#previewCatatan, textarea[id*="catatan" i]').first().fill('Foto buram, mohon upload ulang').catch(() => {});
    await Promise.all([
      p.waitForResponse(r => r.request().method() === 'POST'),
      p.locator('button[onclick="simpanVerifikasiDokumenAjax()"]').click()
    ]);
    await p.waitForTimeout(500);

    // TC-23 part 1: UI locked Terima button
    await p.goto(BASE + 'admin/verifikasi.php?search=pakgunz', { waitUntil: 'networkidle' });
    const lockedTitle = await p.locator('tbody tr a.btn-accept.disabled').getAttribute('title');
    await p.screenshot({ path: path.join(EV, 'EV-TC-23-gagal-01.png'), fullPage: true });

    // TC-23 part 2: Server-side guard toast on direct action=terima
    await p.goto(BASE + 'admin/verifikasi.php?action=terima&id=28', { waitUntil: 'networkidle' });
    await p.waitForTimeout(400);
    const toast23 = await p.locator('#toastContainer').innerText();
    await p.screenshot({ path: path.join(EV, 'EV-TC-23-gagal-02.png'), fullPage: false });
    rec('TC-23', { lockedBtnTitle: lockedTitle, serverGuardToast: toast23, diterimaCountObserved: diterimaCount });
  });

  // 4. USER UPLOAD BERKAS: TC-18 (locked alert), TC-16 (>2MB alert), TC-17 (.gif BUG-01), TC-15 (valid 2MB)
  await withBrowser(true, async (p) => {
    await login(p, U_EMAIL, U_PASS);
    await p.goto(BASE + 'user/upload-berkas.php', { waitUntil: 'networkidle' });

    let nextFile = null;
    let lastDialog = null;
    p.on('dialog', async d => {
      lastDialog = d.message();
      await new Promise(r => setTimeout(r, 500));
      if (nextFile) { snapScreen(nextFile); nextFile = null; }
      await d.accept();
    });

    // TC-18: Click verified Akta Kelahiran -> real Chrome alert
    lastDialog = null;
    nextFile = 'EV-TC-18-gagal-01.png';
    await p.locator('.file-card', { hasText: 'Akta Kelahiran' }).click();
    await p.waitForTimeout(700);
    rec('TC-18', { alertMessage: lastDialog });

    // TC-16: Upload >2MB (2,000,001 bytes) -> real Chrome alert, no POST
    lastDialog = null;
    let postSent16 = false;
    const onReq16 = r => { if (r.method() === 'POST' && r.url().includes('upload-berkas')) postSent16 = true; };
    p.on('request', onReq16);
    nextFile = 'EV-TC-16-gagal-01.png';
    const [fc16] = await Promise.all([
      p.waitForEvent('filechooser'),
      p.locator('.file-card', { hasText: 'Foto Siswa' }).click()
    ]);
    await fc16.setFiles(path.join(TD, 'over_2mb.jpg'));
    await p.waitForTimeout(900);
    p.off('request', onReq16);
    rec('TC-16', { alertMessage: lastDialog, postSentToServer: postSent16 });

    // TC-17: Upload .gif via UI -> server rejects in hidden fetch, UI reloads with NO error message (BUG-01)
    lastDialog = null;
    const respProm17 = p.waitForResponse(r => r.request().method() === 'POST' && r.url().includes('upload-berkas'));
    const [fc17] = await Promise.all([
      p.waitForEvent('filechooser'),
      p.locator('.file-card', { hasText: 'Foto Siswa' }).click()
    ]);
    await fc17.setFiles(path.join(TD, 'invalid.gif'));
    const r17 = await respProm17;
    const html17 = await r17.text();
    await p.waitForNavigation({ waitUntil: 'networkidle' }).catch(() => {});
    await p.waitForTimeout(800);
    const alerts17 = (await p.locator('.alert-box, .alert').allInnerTexts()).map(s => s.replace(/\s+/g, ' ').trim());
    const foto17 = (await p.locator('.file-card', { hasText: 'Foto Siswa' }).innerText()).replace(/\s+/g, ' ');
    await p.screenshot({ path: path.join(EV, 'EV-TC-17-gagal-01.png'), fullPage: true });
    rec('TC-17', { serverHiddenMsg: html17.match(/Hanya file[^<]+/)?.[0] || null, visibleAlertsAfterReload: alerts17, fotoCardAfter: foto17 });

    // TC-15: Upload valid JPG tepat 2,000,000 byte -> status berubah ke Menunggu Verifikasi
    const respProm15 = p.waitForResponse(r => r.request().method() === 'POST' && r.url().includes('upload-berkas'));
    const [fc15] = await Promise.all([
      p.waitForEvent('filechooser'),
      p.locator('.file-card', { hasText: 'Foto Siswa' }).click()
    ]);
    await fc15.setFiles(path.join(TD, 'valid_2mb.jpg'));
    const r15 = await respProm15;
    const html15 = await r15.text();
    await p.waitForNavigation({ waitUntil: 'networkidle' }).catch(() => {});
    await p.waitForTimeout(800);
    const foto15 = (await p.locator('.file-card', { hasText: 'Foto Siswa' }).innerText()).replace(/\s+/g, ' ');
    await p.screenshot({ path: path.join(EV, 'EV-TC-15-valid-01.png'), fullPage: true });
    rec('TC-15', { fileSize: 2000000, serverHiddenMsg: html15.match(/File berhasil[^<]+/)?.[0] || null, fotoCardAfter: foto15 });
  });

  // 5. ADMIN VERIFY & TERIMA (TC-22 part 2), TOLAK -> USER TC-21 (BUG-02), LOLOS -> USER TC-19, GAGAL -> USER TC-20, RESTORE PENDING (TC-24) & DITERIMA
  let latestFotoUrl = '';
  await withBrowser(false, async (p) => {
    await login(p, A_EMAIL, A_PASS);
    // Verify Foto Siswa back to verified
    await p.goto(BASE + 'admin/detail-pendaftar.php?id=28', { waitUntil: 'networkidle' });
    latestFotoUrl = await p.locator('button[onclick*="bukaPreviewBerkas"]', { hasText: 'Foto Siswa' }).getAttribute('data-url');
    await p.locator('button[onclick*="bukaPreviewBerkas"]', { hasText: 'Foto Siswa' }).click();
    await p.waitForTimeout(300);
    await p.locator('button[onclick="pilihStatusDokumen(\'verified\')"]').click();
    await p.locator('#previewCatatan, textarea[id*="catatan" i]').first().fill('').catch(() => {});
    await Promise.all([
      p.waitForResponse(r => r.request().method() === 'POST'),
      p.locator('button[onclick="simpanVerifikasiDokumenAjax()"]').click()
    ]);
    await p.waitForTimeout(500);

    // TC-22 part 2: Search pakgunz & click Terima
    await p.goto(BASE + 'admin/verifikasi.php?search=pakgunz', { waitUntil: 'networkidle' });
    await p.locator('tbody tr button', { hasText: 'Terima' }).click();
    await p.waitForTimeout(300);
    await Promise.all([
      p.waitForResponse(r => r.url().includes('action=terima')),
      p.click('#btnKonfirmasiTerima')
    ]);
    await p.waitForTimeout(700);
    const toast22 = await p.locator('#toastContainer').innerText();
    const row22 = (await p.locator('tbody tr').allInnerTexts()).map(r => r.replace(/\s+/g, ' '));
    await p.screenshot({ path: path.join(EV, 'EV-TC-22-valid-02.png'), fullPage: true });
    rec('TC-22', { toast: toast22, rowAfterTerima: row22 });

    // Setup for TC-21: Admin Tolak
    await p.goto(BASE + 'admin/verifikasi.php?search=pakgunz', { waitUntil: 'networkidle' });
    await p.locator('tbody tr button', { hasText: 'Tolak' }).click();
    await p.waitForTimeout(300);
    await p.fill('#catatanTolak', 'Berkas tidak lengkap');
    await Promise.all([
      p.waitForResponse(r => r.url().includes('action=tolak')),
      p.click('#btnKonfirmasiTolak')
    ]);
    await p.waitForTimeout(600);
  });

  // TC-21: User Pengumuman setelah Tolak -> BUG-02 ("Belum Ada Pengumuman")
  await withBrowser(false, async (p) => {
    await login(p, U_EMAIL, U_PASS);
    await p.goto(BASE + 'user/pengumuman.php', { waitUntil: 'networkidle' });
    await p.screenshot({ path: path.join(EV, 'EV-TC-21-gagal-01.png'), fullPage: true });
    rec('TC-21', { url: p.url(), text: (await p.locator('body').innerText()).replace(/\s+/g, ' ') });
  });

  // TC-24 part 1 (Admin set LOLOS) -> TC-19 (User Pengumuman & Daftar Ulang)
  await withBrowser(false, async (p) => {
    await login(p, A_EMAIL, A_PASS);
    await p.goto(BASE + 'admin/pengumuman.php', { waitUntil: 'networkidle' });
    const tr = p.locator('tbody tr', { hasText: 'pakgunz' });
    await tr.scrollIntoViewIfNeeded();
    await tr.locator('button', { hasText: 'Edit' }).click();
    await p.waitForTimeout(300);
    await p.selectOption('#modal_hasil', 'lolos');
    await p.fill('#modal_catatan', 'Selamat, Anda dinyatakan Lolos Seleksi');
    await p.locator('#editModal button[type="submit"]').click();
    await p.waitForLoadState('networkidle');
    const rowLolos = (await p.locator('tbody tr', { hasText: 'pakgunz' }).innerText()).replace(/\s+/g, ' ');
    await p.screenshot({ path: path.join(EV, 'EV-TC-24-valid-01.png'), fullPage: true });
    log['TC-24_lolos'] = rowLolos;
  });

  await withBrowser(false, async (p) => {
    await login(p, U_EMAIL, U_PASS);
    await p.goto(BASE + 'user/pengumuman.php', { waitUntil: 'networkidle' });
    await p.screenshot({ path: path.join(EV, 'EV-TC-19-valid-01.png'), fullPage: true });
    const pengTxt = (await p.locator('body').innerText()).replace(/\s+/g, ' ');
    await p.goto(BASE + 'user/daftar-ulang.php', { waitUntil: 'networkidle' });
    await p.screenshot({ path: path.join(EV, 'EV-TC-19-valid-02.png'), fullPage: true });
    const duTxt = (await p.locator('body').innerText()).replace(/\s+/g, ' ');
    rec('TC-19', { pengumumanOk: pengTxt.includes('Selamat, Anda Diterima!'), daftarUlangOk: duTxt.includes('Informasi Pembayaran') && duTxt.includes('Rp 2.500.000') });
  });

  // Admin set GAGAL -> User TC-20 (daftar-ulang.php redirects 302 to pengumuman.php, headed Chrome URL bar!)
  await withBrowser(false, async (p) => {
    await login(p, A_EMAIL, A_PASS);
    await p.goto(BASE + 'admin/pengumuman.php', { waitUntil: 'networkidle' });
    const tr = p.locator('tbody tr', { hasText: 'pakgunz' });
    await tr.scrollIntoViewIfNeeded();
    await tr.locator('button', { hasText: 'Edit' }).click();
    await p.waitForTimeout(300);
    await p.selectOption('#modal_hasil', 'gagal');
    await p.fill('#modal_catatan', 'Mohon maaf, belum lolos seleksi');
    await p.locator('#editModal button[type="submit"]').click();
    await p.waitForLoadState('networkidle');
    log['TC-24_gagal'] = (await p.locator('tbody tr', { hasText: 'pakgunz' }).innerText()).replace(/\s+/g, ' ');
  });

  await withBrowser(true, async (p) => {
    await login(p, U_EMAIL, U_PASS);
    const resp20 = [];
    p.on('response', r => { if (r.url().includes('daftar-ulang') || r.url().includes('pengumuman')) resp20.push({ url: r.url(), status: r.status(), loc: r.headers()['location'] }); });
    await p.goto(BASE + 'user/daftar-ulang.php', { waitUntil: 'networkidle' });
    await p.waitForTimeout(400);
    snapScreen('EV-TC-20-gagal-01.png');
    rec('TC-20', { requested: BASE + 'user/daftar-ulang.php', finalUrl: p.url(), responses: resp20 });
  });

  // TC-24 part 2: Admin restores PENDING + restores Diterima cleanly
  await withBrowser(false, async (p) => {
    await login(p, A_EMAIL, A_PASS);
    await p.goto(BASE + 'admin/pengumuman.php', { waitUntil: 'networkidle' });
    const tr = p.locator('tbody tr', { hasText: 'pakgunz' });
    await tr.scrollIntoViewIfNeeded();
    await tr.locator('button', { hasText: 'Edit' }).click();
    await p.waitForTimeout(300);
    await p.selectOption('#modal_hasil', 'pending');
    await p.fill('#modal_catatan', '');
    await p.locator('#editModal button[type="submit"]').click();
    await p.waitForLoadState('networkidle');
    const rowPending = (await p.locator('tbody tr', { hasText: 'pakgunz' }).innerText()).replace(/\s+/g, ' ');
    await p.screenshot({ path: path.join(EV, 'EV-TC-24-valid-02.png'), fullPage: true });
    rec('TC-24', { lolos: log['TC-24_lolos'], gagal: log['TC-24_gagal'], pending: rowPending });

    // Restore ID 28 status back to Diterima
    await p.goto(BASE + 'admin/verifikasi.php?search=pakgunz', { waitUntil: 'networkidle' });
    if (await p.locator('tbody tr button', { hasText: 'Terima' }).count() > 0) {
      await p.locator('tbody tr button', { hasText: 'Terima' }).click();
      await p.waitForTimeout(300);
      await Promise.all([
        p.waitForResponse(r => r.url().includes('action=terima')),
        p.click('#btnKonfirmasiTerima')
      ]);
      await p.waitForTimeout(500);
      console.log('[RESTORE] ID 28 restored to Diterima + 6/6 verified + Pending pengumuman.');
    }
  });

  // 6. TC-26: Security - Akses langsung URL berkas unggahan TANPA LOGIN (BUG-03)
  const rawUploadUrl = new URL(latestFotoUrl || fotoUrl, BASE + 'admin/detail-pendaftar.php').toString();
  const curlOut = execSync(`curl -sSI "${rawUploadUrl}" | head -n 10`).toString();
  fs.writeFileSync(path.join(EV, 'EV-TC-26-gagal-01.txt'), `URL: ${rawUploadUrl}\nTimestamp: ${new Date().toISOString()}\n\n${curlOut}`);
  await withBrowser(true, async (p) => {
    const resp = await p.goto(rawUploadUrl, { waitUntil: 'load' });
    await p.waitForTimeout(400);
    snapScreen('EV-TC-26-gagal-02.png');
    rec('TC-26', { testedUrl: rawUploadUrl, httpStatusWithoutLogin: resp.status(), contentType: resp.headers()['content-type'] });
  });

  fs.writeFileSync(path.resolve(__dirname, 'blackbox_results.json'), JSON.stringify(log, null, 2));
  console.log('\nALL LIVE BLACK-BOX TESTS FINISHED CLEANLY!');
})();
