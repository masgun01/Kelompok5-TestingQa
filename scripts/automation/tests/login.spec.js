// Automation Testing (Playwright) — Keyword-Driven sesuai ISO/IEC/IEEE 29119-5:2024
// Data uji kredensial dipisah dari skrip via environment variable (Clause 5.4 & 7.2.9):
//   TEST_USER_EMAIL, TEST_USER_PASSWORD
const { test } = require('@playwright/test');
const kw = require('../keywords');

const EMAIL = process.env.TEST_USER_EMAIL;
const PASS  = process.env.TEST_USER_PASSWORD;

test('AT-01: Login user valid berhasil masuk ke Beranda', async ({ page }) => {
  test.skip(!EMAIL || !PASS, 'Set TEST_USER_EMAIL dan TEST_USER_PASSWORD terlebih dahulu');
  await kw.loginPengguna(page, EMAIL, PASS);
  await kw.cekURL(page, /user\/dashboard\.php/);
  await kw.cekPesan(page, 'Progress Pendaftaran');
  await kw.simpanBukti(page, 'EV-AT-01-valid-01.png', true);
});

test('AT-02: Login password salah ditolak dengan pesan error', async ({ page }) => {
  test.skip(!EMAIL, 'Set TEST_USER_EMAIL terlebih dahulu');
  await kw.loginPengguna(page, EMAIL, 'password_salah_qa_123');
  await kw.cekURL(page, /auth\/login\.php/);
  await kw.cekPesan(page, 'Email atau password salah!');
  await kw.simpanBukti(page, 'EV-AT-02-gagal-01.png', false);
});

test('AT-03: Login kolom kosong diblokir validasi form', async ({ page }) => {
  await kw.bukaHalaman(page, 'auth/login.php');
  await kw.klikTombol(page, 'button[type="submit"]');
  await page.waitForTimeout(300);
  await kw.cekURL(page, /auth\/login\.php/);
  await kw.cekKolomWajibKosong(page, 'input[name="email"]');
  await kw.simpanBukti(page, 'EV-AT-03-gagal-01.png', false);
});

test('AT-04: Akses halaman user tanpa login diarahkan ke login', async ({ page }) => {
  await kw.bukaHalaman(page, 'user/dashboard.php');
  await kw.cekURL(page, /auth\/login\.php/);
  await kw.simpanBukti(page, 'EV-AT-04-gagal-01.png', false);
});
