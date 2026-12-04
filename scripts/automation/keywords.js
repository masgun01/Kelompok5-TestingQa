// Keyword Library — Implementasi ISO/IEC/IEEE 29119-5:2024
// Memisahkan Simple Keyword (Clause 5.3.1), Verification Keyword (Clause 5.3.4),
// dan Composite Keyword / Domain Layer (Clause 5.2.2 & 5.3.2).
const path = require('path');
const { expect } = require('@playwright/test');

const EV_DIR = path.resolve(__dirname, '../../evidence');

// --- Simple Keywords: Navigasi & Interaksi (Clause 5.3.1 & 5.3.3) ---
async function bukaHalaman(page, urlPath) {
  await page.goto(urlPath, { waitUntil: 'networkidle' });
}

async function isiKolom(page, selector, nilai) {
  await page.fill(selector, nilai);
}

async function klikTombol(page, selector) {
  await page.click(selector);
}

async function simpanBukti(page, namaFile, fullPage = false) {
  await page.screenshot({ path: path.join(EV_DIR, namaFile), fullPage });
}

// --- Verification Keywords: Penentu Hasil Pass/Fail (Clause 5.3.4) ---
async function cekURL(page, polaRegex) {
  await expect(page).toHaveURL(polaRegex);
}

async function cekPesan(page, teksDiharapkan) {
  await expect(page.locator('body')).toContainText(teksDiharapkan);
}

async function cekKolomWajibKosong(page, selector) {
  const valueMissing = await page.locator(selector).evaluate(el => el.validity.valueMissing);
  expect(valueMissing).toBe(true);
}

// --- Composite Keyword: Domain Layer (Clause 5.2.2 & 5.3.2) ---
async function loginPengguna(page, email, password) {
  await bukaHalaman(page, 'auth/login.php');
  await isiKolom(page, 'input[name="email"]', email);
  await isiKolom(page, 'input[name="password"]', password);
  await klikTombol(page, 'button[type="submit"]');
  await page.waitForLoadState('networkidle');
}

module.exports = {
  bukaHalaman,
  isiKolom,
  klikTombol,
  simpanBukti,
  cekURL,
  cekPesan,
  cekKolomWajibKosong,
  loginPengguna,
};
