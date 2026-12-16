# Bagian 1 — Gunawan Wibisono (231011400057)

> **Peran:** Test Plan, Penerapan ISO/IEC/IEEE 29119-5:2024, Black-Box Autentikasi & Otorisasi, White-Box Basis Path, Automation Testing Playwright, API Testing AJAX JSON, Performance Testing Light Load, & Konsultasi QA  
> **Laporan Lengkap:** [LAPORAN_TESTING.md](../LAPORAN_TESTING.md) • **Kembali:** [README.md](../README.md)

---

## 1. Ringkasan Capaian

| Kategori | Total | Dijalankan | Pass | Fail | Tidak Dijalankan | Bukti |
|---|---:|---:|---:|---:|---:|---:|
| Black Box Autentikasi & Otorisasi (`TC-01..03`, `TC-05..11`, `TC-25`) | 11 | 9 | 9 | 0 | 2 | 9 file |
| White Box Basis Path (`WB-01..03` — `fmtTglSingkat`) | 3 | 3 | 3 | 0 | 0 | 3 file |
| Automation Playwright Keyword-Driven (`AT-01..04`) | 4 | 4 | 4 | 0 | 0 | 5 file |
| Regression Smoke & Guard (`REG-01..03`) | 3 | 3 | 3 | 0 | 0 | 3 file |
| API Testing AJAX JSON (`API-01..06`) | 6 | 6 | 6 | 0 | 0 | 6 file |
| Performance Testing Light Load (`PF-01..03`) | 3 | 3 | 3 | 0 | 0 | 3 file |
| Security Testing Pasif (`SEC-01..05`) | 5 | 5 | 2 | 3 | 0 | 5 file |
| **TOTAL BAGIAN GUNAWAN** | **35** | **33** | **30** | **3** | **2** | **34 file** |

---

## 2. Dokumen & Standar yang Dikerjakan
1. **Test Plan & Strategi Uji:** [Bagian 1 — Test Plan](../LAPORAN_TESTING.md#1-test-plan)
2. **Penerapan ISO/IEC/IEEE 29119-5:2024 (*Keyword-Driven Testing*):**
   - Standar acuan: [29119-5-2024.pdf](../referensi/29119-5-2024.pdf)
   - Pemetaan proses desain `TD1–TD4` (`Clause 6.6`), Kamus Keyword seragam (`Clause 6.2`, `Annex A`), pemisahan *Simple*, *Composite/Domain*, & *Verification Keyword* (`Clause 5.2–5.3`), serta pemisahan data uji (`Clause 5.4`, `6.4`).
3. **Catatan Konsultasi Ahli QA:** [Balasan Dokumen Konsul Testing QA - Web PPDB.pdf](../referensi/Balasan%20Dokumen%20Konsul%20Testing%20QA%20-%20Web%20PPDB.pdf)

---

## 3. Black-Box Autentikasi & Otorisasi (11 Test Case)

| ID | Fitur | Ringkasan Uji (EP / BVA / Keyword) | Hasil Aktual | Status | Bukti |
|---|---|---|---|---|---|
| **TC-01** | Login User | `LoginPengguna` akun aktif valid (`pakgunz01@gmail.com`) | Masuk ke `user/dashboard.php`, tampil `"Progress Pendaftaran"` | **Pass** | [EV-TC-01-valid-01](../evidence/EV-TC-01-valid-01.png) |
| **TC-02** | Login User | `LoginPengguna` password salah (`salah123`) | Tetap di `auth/login.php`, alert `"Email atau password salah!"` | **Pass** | [EV-TC-02-gagal-01](../evidence/EV-TC-02-gagal-01.png) |
| **TC-03** | Login User | `LoginPengguna` email belum terdaftar | Tetap di `auth/login.php`, alert `"Email atau password salah!"` | **Pass** | [EV-TC-03-gagal-01](../evidence/EV-TC-03-gagal-01.png) |
| **TC-05** | Logout | `KlikTombol("Logout")` dari sesi user aktif | Redirect `auth/login.php?logout=success` & sesi habis *(tanpa pesan → `BUG-03` Minor)* | **Pass** | [EV-TC-05-valid-01](../evidence/EV-TC-05-valid-01.png) |
| **TC-06** | Registrasi (BVA) | Password **5 karakter** (`12345`, batas bawah) | Tombol `Daftar Sekarang` tetap `disabled` | **Pass** | [EV-TC-06-gagal-01](../evidence/EV-TC-06-gagal-01.png) |
| **TC-07** | Registrasi (BVA) | Password **6 karakter** (`123456`, tepat batas) | Tombol `Daftar Sekarang` aktif (`enabled`), tidak disubmit ke DB produksi | **Pass** | [EV-TC-07-valid-01](../evidence/EV-TC-07-valid-01.png) |
| **TC-08** | Registrasi (EP) | Email sudah terdaftar (`pakgunz01@gmail.com`) | Ditolak server: `"Email sudah terdaftar!"` | **Pass** | [EV-TC-08-gagal-01](../evidence/EV-TC-08-gagal-01.png) |
| **TC-09** | Registrasi Baru | Daftar akun baru + klik link aktivasi email | Tidak dijalankan agar tidak menambah akun dummy di DB produksi | **TIDAK DIJALANKAN** | — |
| **TC-10** | Lupa Password | Email tidak terdaftar (`tidakada_qa@contoh.com`) | Alert `"Email tidakada_qa@contoh.com tidak terdaftar dalam sistem kami."` | **Pass** | [EV-TC-10-gagal-01](../evidence/EV-TC-10-gagal-01.png) |
| **TC-11** | Reset Password | Ubah password lewat token email | Tidak dijalankan karena mengubah kredensial produksi & butuh akses inbox | **TIDAK DIJALANKAN** | — |
| **TC-25** | Otorisasi Role | Sesi User membuka `admin/dashboard.php` | Ditolak `HTTP 302` → `auth/login.php` | **Pass** | [EV-TC-25-gagal-01](../evidence/EV-TC-25-gagal-01.png) |

---

## 4. White-Box Basis Path (`fmtTglSingkat($tgl)`)
- **Sumber Kode Asli:** `ppdb-slb/admin/detail-pendaftar.php` baris **275–279**
- **Kompleksitas Siklomatik:** `N = 6`, `E = 7`, `P = 2` → **`V(G) = 7 - 6 + 2 = 3`** (3 independent path, 100% statement & branch coverage)
- **Script:** [`scripts/test_whitebox.php`](../scripts/test_whitebox.php) — jalankan via `php scripts/test_whitebox.php`

| ID | Independent Path | Input | Expected | Actual | Status | Bukti |
|---|---|---|---|---|---|---|
| **WB-01** | `N1 -> N3 -> N4 -> N6` (tanggal valid) | `'2009-06-20'` | `'20/06/2009'` | `'20/06/2009'` | **Pass** | [EV-WB-01-valid-01](../evidence/EV-WB-01-valid-01.txt) |
| **WB-02** | `N1 -> N2 -> N6` (input kosong) | `''` | `'-'` | `'-'` | **Pass** | [EV-WB-02-gagal-01](../evidence/EV-WB-02-gagal-01.txt) |
| **WB-03** | `N1 -> N3 -> N5 -> N6` (format tidak valid) | `'bukan-tanggal'` | `'-'` | `'-'` | **Pass** | [EV-WB-03-gagal-01](../evidence/EV-WB-03-gagal-01.txt) |

---

## 5. Automation Testing Playwright (ISO 29119-5 Keyword-Driven)
- **Keyword Library:** [`scripts/automation/keywords.js`](../scripts/automation/keywords.js) (*Simple*, *Verification*, & *Composite Keyword* `loginPengguna`)
- **Test Suite:** [`scripts/automation/tests/login.spec.js`](../scripts/automation/tests/login.spec.js)
- **Konfigurasi:** [`scripts/automation/playwright.config.js`](../scripts/automation/playwright.config.js)
- **Log Eksekusi Asli (4 passed dalam 12,7 detik):** [EV-AT-01-valid-01.txt](../evidence/EV-AT-01-valid-01.txt)

| ID | Skenario Otomasi | Hasil | Durasi | Bukti Screenshot |
|---|---|---|---|---|
| **AT-01** | Login user valid → Beranda | **Pass** | 4,0 dtk | [EV-AT-01-valid-01.png](../evidence/EV-AT-01-valid-01.png) |
| **AT-02** | Login password salah → pesan error | **Pass** | 2,7 dtk | [EV-AT-02-gagal-01.png](../evidence/EV-AT-02-gagal-01.png) |
| **AT-03** | Login kolom kosong → blokir HTML5 `required` | **Pass** | 2,6 dtk | [EV-AT-03-gagal-01.png](../evidence/EV-AT-03-gagal-01.png) |
| **AT-04** | Akses `user/dashboard.php` tanpa login → redirect | **Pass** | 2,1 dtk | [EV-AT-04-gagal-01.png](../evidence/EV-AT-04-gagal-01.png) |

---

## 6. API Testing — 2 Endpoint AJAX JSON Admin (6 Test Case)

Dijalankan langsung terhadap server Railway menggunakan `curl` via [`scripts/test_api.sh`](../scripts/test_api.sh).

| ID | Method & Endpoint | Kondisi Uji | Status HTTP & Response Aktual | Status | Bukti |
|---|---|---|---|---|---|
| **API-01** | `POST /admin/detail-pendaftar.php?id=28` | Valid (`foto_siswa=verified`, cookie admin) | `HTTP 200` — `{"success":true,"doc_status":"verified",...}` | **Pass** | [EV-API-01-valid-01](../evidence/EV-API-01-valid-01.json) |
| **API-02** | `POST /admin/detail-pendaftar.php?id=28` | Field & status tidak valid (`invalid_field`) | `HTTP 200` — `{"success":false,"message":"Permintaan tidak valid."}` | **Pass** | [EV-API-02-gagal-01](../evidence/EV-API-02-gagal-01.json) |
| **API-03** | `POST /admin/detail-pendaftar.php?id=28` | `status=rejected` dengan `catatan` kosong | `HTTP 200` — `{"success":false,"message":"Alasan penolakan wajib diisi..."}` | **Pass** | [EV-API-03-gagal-01](../evidence/EV-API-03-gagal-01.json) |
| **API-04** | `POST /admin/detail-pendaftar.php?id=28` | Tanpa cookie sesi login | `HTTP/2 302` — `location: ../auth/login.php` | **Pass** | [EV-API-04-gagal-01](../evidence/EV-API-04-gagal-01.txt) |
| **API-05** | `GET /admin/verifikasi.php?action=terima&id=28` | Saat `foto_siswa=pending` (belum semua verified) | `HTTP 200` — `{"success":false,"message":"Berkas pendaftar ini belum sepenuhnya diverifikasi..."}` | **Pass** | [EV-API-05-gagal-01](../evidence/EV-API-05-gagal-01.json) |
| **API-06** | `GET /admin/verifikasi.php?action=terima&id=28` | Setelah semua berkas `verified` | `HTTP 200` — `{"success":true,"message":"Berkas pendaftar DITERIMA..."}` | **Pass** | [EV-API-06-valid-01](../evidence/EV-API-06-valid-01.json) |

---

## 7. Performance Testing — Response Time & Light Load (3 Test Case)

Dijalankan langsung terhadap server Railway memakai [`scripts/test_performance.js`](../scripts/test_performance.js) (`node scripts/test_performance.js`, tanpa install library tambahan, beban aman maks 5 virtual users bersamaan).

| ID | Skenario & Endpoint | Beban Uji | Hasil Aktual | Status | Bukti |
|---|---|---|---|---|---|
| **PF-01** | Baseline Response Time `GET /auth/login.php` | 1 VU × 10 req | `HTTP 200` (10/10), **Avg `86,8 ms`**, P95 `303,0 ms`, `11,51 req/s`, Error `0%` | **Pass** | [EV-PF-01-valid-01](../evidence/EV-PF-01-valid-01.txt) |
| **PF-02** | Light Load `GET /auth/login.php` | 5 VU × 4 req (20 req) | `HTTP 200` (20/20), Avg `369,4 ms`, **P95 `1835,4 ms`**, `9,72 req/s`, Error `0%` | **Pass** | [EV-PF-02-valid-01](../evidence/EV-PF-02-valid-01.txt) |
| **PF-03** | Light Load `GET /auth/register.php` | 5 VU × 4 req (20 req) | `HTTP 200` (20/20), Avg `218,5 ms`, **P95 `951,2 ms`**, `18,07 req/s`, Error `0%` | **Pass** | [EV-PF-03-valid-01](../evidence/EV-PF-03-valid-01.txt) |

---

## 8. Regression Testing — Smoke & Critical Guard (3 Test Case)

Dijalankan via [`scripts/test_regression.js`](../scripts/test_regression.js) (`node scripts/test_regression.js`) melengkapi regresi UI Playwright (`AT-01..04`).

| ID | Skenario Regresi | Hasil Aktual | Status | Bukti |
|---|---|---|---|---|
| **REG-01** | Ketersediaan Halaman Publik & Autentikasi (4 rute) | 4/4 rute merespons `HTTP 200` normal | **Pass** | [EV-REG-01-valid-01](../evidence/EV-REG-01-valid-01.txt) |
| **REG-02** | Proteksi 8 Halaman Privat User & Admin Tanpa Login | 8/8 halaman mengembalikan `HTTP 302` → `auth/login.php` | **Pass** | [EV-REG-02-valid-01](../evidence/EV-REG-02-valid-01.txt) |
| **REG-03** | Proteksi 2 Endpoint AJAX Admin Tanpa Autentikasi | 2/2 endpoint mengembalikan `HTTP 302` → `../auth/login.php` | **Pass** | [EV-REG-03-valid-01](../evidence/EV-REG-03-valid-01.txt) |

---

## 9. Security Testing — Pasif Non-Destruktif (5 Test Case)

Dijalankan via [`scripts/test_security.js`](../scripts/test_security.js) (`node scripts/test_security.js`).

| ID | Kategori OWASP / Aspek Keamanan | Hasil Aktual | Status | Bukti |
|---|---|---|---|---|
| **SEC-01** | Broken Access Control (9 Halaman Privat Tanpa Sesi) | 9/9 halaman mengembalikan `HTTP 302` → `auth/login.php` | **Pass** | [EV-SEC-01-valid-01](../evidence/EV-SEC-01-valid-01.txt) |
| **SEC-02** | Broken Access Control (Endpoint AJAX Admin Tanpa Sesi) | 2/2 endpoint mengembalikan `HTTP 302` → `../auth/login.php` | **Pass** | [EV-SEC-02-valid-01](../evidence/EV-SEC-02-valid-01.txt) |
| **SEC-03** | Sensitive Data Exposure (`assets/uploads/` & Directory Listing) | Directory listing `403`, namun file pribadi terbuka publik `HTTP 200` (`BUG-02` Major) | **Fail** | [EV-SEC-03-gagal-01](../evidence/EV-SEC-03-gagal-01.txt) |
| **SEC-04** | Security Misconfiguration (Security Headers & `X-Powered-By`) | 5 header keamanan `MISSING` & `x-powered-by: PHP/8.2.36` terekspos (`BUG-04` Minor) | **Fail** | [EV-SEC-04-gagal-01](../evidence/EV-SEC-04-gagal-01.txt) |
| **SEC-05** | Session Management (Cookie `PHPSESSID` Flags) | `Set-Cookie` tanpa `HttpOnly`, `Secure`, maupun `SameSite` (`BUG-05` Minor) | **Fail** | [EV-SEC-05-gagal-01](../evidence/EV-SEC-05-gagal-01.txt) |

---

## 10. Catatan Bug yang Ditemukan di Bagian Ini
- **`BUG-03` (Minor):** Halaman `auth/login.php?logout=success` tidak menampilkan pesan konfirmasi logout (bukti: [EV-TC-05-valid-01](../evidence/EV-TC-05-valid-01.png)).
- **`BUG-04` (Minor):** Header keamanan HTTP belum terpasang & `x-powered-by: PHP/8.2.36` terekspos (bukti: [EV-SEC-04-gagal-01](../evidence/EV-SEC-04-gagal-01.txt)).
- **`BUG-05` (Minor):** Cookie sesi `PHPSESSID` belum menggunakan flag `HttpOnly`, `Secure`, dan `SameSite` (bukti: [EV-SEC-05-gagal-01](../evidence/EV-SEC-05-gagal-01.txt)).
