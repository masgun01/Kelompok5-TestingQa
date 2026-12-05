# LAPORAN PENGUJIAN PERANGKAT LUNAK — PPDB SLB SANA DHARMA

| Informasi | Keterangan |
|---|---|
| **Nama Project** | PPDB SLB Sana Dharma |
| **Deskripsi Singkat** | Sistem informasi Penerimaan Peserta Didik Baru (PPDB) berbasis web untuk pendaftaran calon siswa SLB, verifikasi berkas oleh admin, pengumuman hasil seleksi, dan daftar ulang |
| **Teknologi** | PHP 8.2 (native), Apache, MySQL (`mysqli` & `PDO`), Bootstrap 5.3.0, PHPMailer/Brevo API, TCPDF, PhpSpreadsheet, Docker/Railway |
| **URL Pengujian Live** | `https://ppdb-slbsanadharma.up.railway.app/ppdb-slb/` |
| **Standar Acuan** | **ISO/IEC/IEEE 29119-5:2024** (*Keyword-Driven Testing*) — [29119-5-2024.pdf](referensi/29119-5-2024.pdf) |
| **Tim Penguji (Kelompok 5)** | [Gunawan Wibisono](bagian-anggota/01-Gunawan-Wibisono.md) (231011400057) • [Jumigih Andrian](bagian-anggota/02-Jumigih-Andrian.md) (231011401426) • [Lintang Nur Hafsari](bagian-anggota/03-Lintang-Nur-Hafsari.md) (231011400071) |
| **Mata Kuliah / Prodi** | Testing dan QA Perangkat Lunak — Teknik Informatika, Universitas Pamulang |
| **Tanggal Eksekusi** | 4 Desember 2026 (22:22 – 23:02 WIB) |

---

## 1. TEST PLAN

### 1.1 Tujuan
Memverifikasi fungsionalitas 11 fitur utama PPDB SLB Sana Dharma secara objektif melalui eksekusi nyata (Black-Box, White-Box Basis Path, Automation Playwright, dan API Testing) dengan menerapkan pendekatan **Keyword-Driven Testing (ISO/IEC/IEEE 29119-5:2024)**, mendokumentasikan bukti asli di folder [`evidence/`](evidence/), serta melaporkan defect yang berhasil direproduksi.

### 1.2 Ruang Lingkup

| Status | Fitur / Modul | File Sumber Terkait | PIC |
|---|---|---|---|
| **Diuji (Fokus Utama)** | Autentikasi (Login, Logout, Registrasi Akun, Lupa Password, Otorisasi) | `auth/login.php`, `logout.php`, `register.php`, `forgot-password.php` | Gunawan Wibisono |
| **Diuji (Fokus Utama)** | User / Pendaftar (Beranda, Formulir 5 Langkah, Upload Berkas, Pengumuman, Daftar Ulang) | `user/dashboard.php`, `formulir.php`, `upload-berkas.php`, `pengumuman.php`, `daftar-ulang.php` | Jumigih Andrian |
| **Diuji (Fokus Utama)** | Admin (Dashboard, Verifikasi & Detail Pendaftar, Kelola Pengumuman) | `admin/dashboard.php`, `verifikasi.php`, `detail-pendaftar.php`, `pengumuman.php` | Lintang Nur Hafsari |
| **Diuji (Fokus Utama)** | Endpoint AJAX JSON Admin (2 endpoint) | `POST admin/detail-pendaftar.php?id=...`, `GET admin/verifikasi.php?action=...` | Gunawan Wibisono |
| **Diuji (Fokus Utama)** | White-Box Basis Path (`fmtTglSingkat`), Automation Playwright & Performance Light Load (`PF-01..03`) | `admin/detail-pendaftar.php:275-279`, `scripts/automation/`, `scripts/test_performance.js` | Gunawan Wibisono |
| **Tidak Diuji** | Halaman publik (Landing, Info, Alur, FAQ) | `landing/*.php` | — |
| **Tidak Diuji** | Laporan, Export PDF/Excel, Kelola Data User | `admin/laporan.php`, `admin/export.php`, `admin/users.php` | — |
| **Tidak Diuji** | Heavy Stress/Spike Testing (ratusan/ribuan VU) & Penetration Testing aktif | Di luar izin server produksi Railway | — |

### 1.3 Strategi Pengujian & Penerapan ISO/IEC/IEEE 29119-5:2024
Proyek ini mengacu pada **ISO/IEC/IEEE 29119-5:2024** (sebagai acuan akademik, bukan sertifikasi ISO) pada 4 aspek praktis berikut:
1. **Pemetaan Proses Desain & Implementasi (`Clause 6.6` — TD1 s/d TD4):**
   - **TD1 (`6.6.2` Create Test Model):** Memetakan 11 fitur utama, alur role User/Admin, dan 2 endpoint AJAX JSON dari pembacaan kode sumber.
   - **TD2 (`6.6.3` Identify Test Coverage Items):** Menentukan partisi Equivalence Partitioning (EP), nilai batas Boundary Value Analysis (BVA: password 5 vs 6 karakter, upload 2.000.000 vs 2.000.001 byte), dan 3 jalur White-Box `V(G) = 3`.
   - **TD3 (`6.6.4` Derive Test Cases):** Menurunkan 42 test case (`TC-01..26`, `WB-01..03`, `AT-01..04`, `API-01..06`, `PF-01..03`).
   - **TD4 (`6.6.5` Create Test Procedures):** Menulis prosedur menggunakan **Kamus Keyword** seragam (manual di Bagian 3 dan otomatis di [`scripts/automation/keywords.js`](scripts/automation/keywords.js)).
2. **Kamus Keyword & Konvensi (`Clause 6.2`, `Annex A`, `Annex E`):** Menggunakan kata kerja perintah (*imperative verb*), jelas, unik, dan mudah dipahami pemangku kepentingan non-teknis.
3. **Pemisahan Layer & Jenis Keyword (`Clause 5.2` & `5.3`):** Memisahkan *Simple Keyword* (aksi 1 langkah), *Composite Keyword / Domain Layer* (aksi bisnis gabungan seperti `LoginPengguna`), dan *Verification Keyword* (`Clause 5.3.4`, penentu Pass/Fail).
4. **Pemisahan Keyword dan Data Uji (`Clause 5.4`, `6.4`, `7.2.9`):** Keyword yang sama dijalankan ulang untuk data valid/gagal (data-driven EP & BVA), dan kredensial dipisah ke environment variable.

### 1.4 Sumber Daya, Pembagian Per Anggota, Tools, dan Environment

| Anggota (PIC) | Tanggung Jawab Utama | Ringkasan Per Anggota |
|---|---|---|
| **Gunawan Wibisono** (231011400057) | Test Plan, Standar ISO 29119-5, Autentikasi & Otorisasi (`TC-01..03`, `TC-05..11`, `TC-25`), White-Box Basis Path (`WB-01..03`), Automation Playwright (`AT-01..04`), API AJAX JSON (`API-01..06`), Performance Testing (`PF-01..03`), Konsultasi QA | [01-Gunawan-Wibisono.md](bagian-anggota/01-Gunawan-Wibisono.md) |
| **Jumigih Andrian** (231011401426) | Alur User/Pendaftar (`TC-12..21`, `TC-26`: Beranda, Formulir, Upload Berkas, Pengumuman, Daftar Ulang, Keamanan File), Template UAT | [02-Jumigih-Andrian.md](bagian-anggota/02-Jumigih-Andrian.md) |
| **Lintang Nur Hafsari** (231011400071) | Alur Admin (`TC-04`, `TC-22..24`: Dashboard, Verifikasi, Kelola Pengumuman), Bug Report, Test Report | [03-Lintang-Nur-Hafsari.md](bagian-anggota/03-Lintang-Nur-Hafsari.md) |

- **Tools:** Playwright (`@playwright/test` + Chromium headless & headed via Xvfb + `scrot`), PHP CLI 8.3.6, `curl` 8.5.0, Node.js v22.23.5.
- **Environment Target:** Website live Railway (`https://ppdb-slbsanadharma.up.railway.app/ppdb-slb/`), PHP 8.2 + Apache + MySQL.
- **Akun Uji:** 1 akun User (`pakgunz01@gmail.com`, ID `28` — Andri Maulana) dan 1 akun Admin (`superadmin@ppdbslb.sch.id`), dibaca via environment variable (tidak ditulis di kode).

### 1.5 Jadwal Singkat

| Tahap | Aktivitas | Tanggal |
|---|---|---|
| 1 | Analisis kode sumber, struktur DB, dan identifikasi fitur/endpoint | 21 Des 2026 |
| 2 | Penyusunan Test Plan, Kamus Keyword ISO 29119-5, EP/BVA, & Test Case | 28 Des 2026 |
| 3 | Eksekusi White-Box, API Testing, Automation Playwright, & Black-Box Live | 30 Des 2026 |
| 4 | Registrasi bukti (`evidence/`), verifikasi link, Bug Report, & Test Report | 30 Des 2026 |
| 5 | UAT oleh pengguna nyata (calon wali murid & admin sekolah) | Belum dijadwalkan |

### 1.6 Risiko dan Mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Pengujian di server produksi mengubah data pendaftar | Data rusak atau akun dummy menumpuk | Hanya memakai 1 akun uji tim (ID 28), cadangkan foto asli, pulihkan status akhir (`Diterima`, `6/6 verified`, `Pending`), dan tidak mengeksekusi pembuatan akun baru (`TC-09`) maupun reset password (`TC-11`) |
| Dialog `alert()` browser tidak tertangkap di headless | Bukti tidak menunjukkan pesan validasi | Menjalankan Chromium headed dalam `xvfb-run` + `scrot` tepat saat dialog aktif |
| Kredensial uji bocor di repository | Risiko penyalahgunaan akun | Kredensial dibaca dari environment variable (`TEST_USER_EMAIL`, `ADMIN_EMAIL`, dll.) dan cookie sementara dihapus otomatis |

### 1.7 Kriteria Mulai dan Selesai
- **Entry Criteria (Mulai):** Source code terbaca, URL live merespons HTTP 200, akun uji User & Admin aktif, tools (Playwright, PHP CLI, `curl`) siap.
- **Exit Criteria (Selesai):** Seluruh test case yang aman dieksekusi di produksi selesai dijalankan dengan bukti asli di `evidence/`, 0 bug Critical/Major terbuka, 100% link bukti valid, dan UAT disetujui pengguna.

### 1.8 Asumsi
- Deployment live Railway diasumsikan sinkron dengan kode sumber `ppdbslbsanadharma-main (1).zip` (terkonfirmasi oleh kesesuaian pesan & perilaku kode selama eksekusi).
- White-Box `fmtTglSingkat($tgl)` dieksekusi via PHP CLI 8.3.6 lokal karena merupakan fungsi murni tanpa koneksi database.

---

## 2. TEST SCENARIO

| ID | Fitur | Skenario Level Tinggi | PIC | Test Case Terkait |
|---|---|---|---|---|
| **TS-01** | Login, Logout & Otorisasi | Memastikan login valid (User & Admin), penolakan kredensial salah, proteksi akses role, dan logout | Gunawan | `TC-01` s/d `TC-05`, `TC-25` |
| **TS-02** | Registrasi Akun | Memastikan validasi batas panjang password (5 vs 6 karakter), penolakan email duplikat, dan registrasi baru | Gunawan | `TC-06` s/d `TC-09` |
| **TS-03** | Lupa Password | Memastikan penolakan email tidak terdaftar dan reset password via token email | Gunawan | `TC-10`, `TC-11` |
| **TS-04** | User — Beranda | Memastikan Beranda menampilkan ringkasan kelengkapan, progres 4 langkah, status, dan notifikasi | Jumigih | `TC-12` |
| **TS-05** | User — Formulir Pendaftaran | Memastikan simpan bertahap Langkah 1–4 menuju Langkah 5 Upload serta penolakan field wajib kosong | Jumigih | `TC-13`, `TC-14` |
| **TS-06** | User — Upload Berkas | Memastikan batas ukuran 2 MB (2.000.000 vs 2.000.001 byte), format file (JPG/PNG/PDF vs GIF), kunci berkas verified, dan keamanan akses URL berkas | Jumigih | `TC-15` s/d `TC-18`, `TC-26` |
| **TS-07** | User — Pengumuman | Memastikan status Lolos, Gagal, Pending, dan status setelah ditolak di Verifikasi tampil benar | Jumigih | `TC-19`, `TC-21` |
| **TS-08** | User — Daftar Ulang | Memastikan halaman Daftar Ulang terbuka saat Lolos dan redirect balik saat belum/tidak lolos | Jumigih | `TC-19`, `TC-20` |
| **TS-09** | Admin — Dashboard | Memastikan kartu statistik pendaftar dan tabel pendaftar terbaru tampil akurat | Lintang | `TC-04` |
| **TS-10** | Admin — Verifikasi Pendaftar | Memastikan filter tab, pencarian, verifikasi dokumen, aksi Terima (dengan guard berkas wajib), dan Tolak | Lintang | `TC-22`, `TC-23` |
| **TS-11** | Admin — Kelola Pengumuman | Memastikan admin dapat mengubah hasil seleksi (Lolos, Gagal, Pending) beserta catatan | Lintang | `TC-24` |

---

## 3. TEST CASE (BLACK BOX — KEYWORD-DRIVEN ISO 29119-5)

### 3.1 Kamus Keyword (`Clause 3.9`, `Clause 6.2`, `Annex A`)

| Keyword | Layer / Jenis (ISO 29119-5) | Parameter | Deskripsi Aksi |
|---|---|---|---|
| `BukaHalaman` | Simple — Navigasi (`5.3.1`, `5.3.3`) | `<url>` | Membuka alamat halaman web target |
| `IsiKolom` | Simple — Input (`5.3.1`, `5.3.3`) | `<kolom>, <nilai>` | Mengisi input teks/form dengan nilai uji |
| `KlikTombol` | Simple — Input (`5.3.1`, `5.3.3`) | `<nama_tombol>` | Menekan tombol, kartu, atau tautan pada UI |
| `LoginPengguna` | **Composite — Domain Layer (`5.2.2`, `5.3.2`)** | `<email>, <password>` | Gabungan: `BukaHalaman(login)` + `IsiKolom(email)` + `IsiKolom(password)` + `KlikTombol(Masuk)` |
| `UnggahBerkas` | **Composite — Domain Layer (`5.2.2`, `5.3.2`)** | `<kartu_dokumen>, <file>` | Gabungan: `BukaHalaman(upload-berkas)` + `KlikTombol(kartu)` + pilih file |
| `UbahPengumuman` | **Composite — Domain Layer (`5.2.2`, `5.3.2`)** | `<id>, <hasil>, <catatan>` | Gabungan: `BukaHalaman(admin/pengumuman)` + `KlikTombol(Edit)` + pilih hasil & catatan + `KlikTombol(Simpan)` |
| `CekURL` | Verification — Penentu Hasil (`5.3.4`) | `<pola_url>` | Memastikan URL tujuan sesuai setelah aksi |
| `CekPesan` | Verification — Penentu Hasil (`5.3.4`) | `<teks>` | Memastikan pesan/konten tertentu tampil di halaman |
| `CekAlert` | Verification — Penentu Hasil (`5.3.4`) | `<teks_dialog>` | Memastikan popup dialog `alert()` browser muncul dengan pesan sesuai |
| `CekTombolAktif` | Verification — Penentu Hasil (`5.3.4`) | `<tombol>, <aktif/nonaktif>` | Memastikan status tombol (`enabled`/`disabled`) sesuai aturan |
| `CekStatusHTTP` | Verification — Penentu Hasil (`5.3.4`) | `<kode_http>` | Memastikan status HTTP respons server (`200`, `302`, `403`, dst.) |

### 3.2 Analisis Equivalence Partitioning (EP) & Boundary Value Analysis (BVA)

| Form / Input | Partisi Valid (EP) | Partisi Tidak Valid (EP) | Nilai Batas (BVA) yang Diuji |
|---|---|---|---|
| **Login** (`email`, `password`) | Email terdaftar + password cocok (`TC-01`, `TC-04`) | Password salah (`TC-02`), email belum terdaftar (`TC-03`), kolom kosong (`AT-03`) | — |
| **Registrasi — Password** (min 6 karakter) | Panjang >= 6 karakter & konfirmasi sama (`TC-07`) | Panjang < 6 karakter (`TC-06`), email sudah terdaftar (`TC-08`) | Bawah batas: **5 karakter** (`12345`, `TC-06`); Tepat batas: **6 karakter** (`123456`, `TC-07`) |
| **Formulir — Nama Lengkap** (wajib) | Teks non-kosong (`Andri Maulana`, `TC-13`) | Kosong `""` atau spasi saja `"   "` (`TC-14`) | Panjang 0 (`""`) & spasi (`"   "`) |
| **Upload Berkas — Ukuran** (maks 2.000.000 byte) | 1 s/d 2.000.000 byte (`TC-15`) | > 2.000.000 byte (`TC-16`) | Tepat batas atas: **2.000.000 byte** (`TC-15`); Batas + 1: **2.000.001 byte** (`TC-16`) |
| **Upload Berkas — Format** | `.jpg`, `.jpeg`, `.png`, `.pdf` (`TC-15`) | Selain 4 format tsb, mis. `.gif` (`TC-17`) | — |

### 3.3 Tabel Eksekusi Test Case Black Box

| ID | Scenario | Objective | Pre-condition | Langkah (Keyword ISO 29119-5) | Test Data | Expected Result | Actual Result | Status | Evidence |
|---|---|---|---|---|---|---|---|---|---|
| **TC-01** | TS-01 *(Gunawan)* | Login User aktif valid | Belum login | 1. `LoginPengguna(email, password)`<br>2. `CekURL(user/dashboard.php)`<br>3. `CekPesan("Progress Pendaftaran")` | `pakgunz01@gmail.com` + password valid | Diarahkan ke `user/dashboard.php` menampilkan Beranda pendaftar | Masuk ke `user/dashboard.php`, tampil `"Selamat malam, Andri!"` dan `"Progress Pendaftaran"` | **Pass** | [EV-TC-01-valid-01](evidence/EV-TC-01-valid-01.png) |
| **TC-02** | TS-01 *(Gunawan)* | Login ditolak saat password salah (negatif) | Belum login | 1. `LoginPengguna(email, password_salah)`<br>2. `CekURL(auth/login.php)`<br>3. `CekPesan("Email atau password salah!")` | `pakgunz01@gmail.com` / `salah123` | Tetap di `auth/login.php` dan muncul `"Email atau password salah!"` | Tetap di `auth/login.php` dan tampil alert merah `"Email atau password salah!"` | **Pass** | [EV-TC-02-gagal-01](evidence/EV-TC-02-gagal-01.png) |
| **TC-03** | TS-01 *(Gunawan)* | Login ditolak saat email belum terdaftar (negatif) | Belum login | 1. `LoginPengguna(email_invalid, password)`<br>2. `CekURL(auth/login.php)`<br>3. `CekPesan("Email atau password salah!")` | `tidakada_qa@contoh.com` / `bebas123` | Tetap di `auth/login.php` dan muncul `"Email atau password salah!"` | Tetap di `auth/login.php` dan tampil alert merah `"Email atau password salah!"` | **Pass** | [EV-TC-03-gagal-01](evidence/EV-TC-03-gagal-01.png) |
| **TC-04** | TS-01, TS-09 *(Lintang)* | Login Admin aktif valid & cek Dashboard | Belum login | 1. `LoginPengguna(admin_email, admin_pw)`<br>2. `CekURL(admin/dashboard.php)`<br>3. `CekPesan("TOTAL PENDAFTAR")` | `superadmin@ppdbslb.sch.id` + password valid | Diarahkan ke `admin/dashboard.php` menampilkan kartu statistik & tabel pendaftar | Masuk ke `admin/dashboard.php`, tampil 4 kartu (`29 Total`, `10 Menunggu Verif.`, `11 Diterima`, `6 Ditolak`) dan tabel Pendaftar Terbaru | **Pass** | [EV-TC-04-valid-01](evidence/EV-TC-04-valid-01.png) |
| **TC-05** | TS-01 *(Gunawan)* | Logout mengakhiri sesi aktif | Login User | 1. `KlikTombol("Logout")`<br>2. `CekURL(auth/login.php?logout=success)` | Sesi user aktif | Sesi diakhiri dan diarahkan ke `auth/login.php?logout=success` | Diarahkan ke `auth/login.php?logout=success` dan sesi berakhir; namun tidak ada pesan konfirmasi logout (dicatat sebagai `BUG-03` Minor) | **Pass** | [EV-TC-05-valid-01](evidence/EV-TC-05-valid-01.png) |
| **TC-06** | TS-02 *(Gunawan)* | BVA Registrasi: password 5 karakter ditolak (negatif) | Di `auth/register.php` | 1. `BukaHalaman(auth/register.php)`<br>2. `IsiKolom(semua_field, pw_5_char)` + centang S&K<br>3. `CekTombolAktif("Daftar Sekarang", nonaktif)` | Password: `12345` (5 karakter) | Tombol `Daftar Sekarang` tetap nonaktif (`disabled`) | Tombol `Daftar Sekarang` tetap nonaktif (`isDisabled = true`, abu-abu) meski field lain & S&K terisi | **Pass** | [EV-TC-06-gagal-01](evidence/EV-TC-06-gagal-01.png) |
| **TC-07** | TS-02 *(Gunawan)* | BVA Registrasi: password 6 karakter mengaktifkan tombol (positif) | Di `auth/register.php` | 1. `IsiKolom(password & konfirmasi, pw_6_char)`<br>2. `CekTombolAktif("Daftar Sekarang", aktif)` *(tanpa submit ke DB produksi)* | Password: `123456` (6 karakter) | Tombol `Daftar Sekarang` aktif (`enabled`) | Tombol `Daftar Sekarang` langsung aktif (`isDisabled = false`, merah solid); tidak disubmit agar tidak membuat akun dummy produksi | **Pass** | [EV-TC-07-valid-01](evidence/EV-TC-07-valid-01.png) |
| **TC-08** | TS-02 *(Gunawan)* | EP Registrasi: email sudah terdaftar ditolak (negatif) | Di `auth/register.php` | 1. `IsiKolom(email, email_terdaftar)`<br>2. `KlikTombol("Daftar Sekarang")`<br>3. `CekPesan("Email sudah terdaftar!")` | Email: `pakgunz01@gmail.com` | Pendaftaran ditolak dengan pesan `"Email sudah terdaftar!"` | Server menolak pendaftaran dan menampilkan alert merah `"Email sudah terdaftar!"` | **Pass** | [EV-TC-08-gagal-01](evidence/EV-TC-08-gagal-01.png) |
| **TC-09** | TS-02 *(Gunawan)* | Registrasi akun baru lengkap + aktivasi email (positif) | Belum terdaftar | 1. `IsiKolom(data_baru)` + `KlikTombol("Daftar Sekarang")`<br>2. Buka link aktivasi email<br>3. `LoginPengguna(email_baru, pw)` | Akun email baru | Akun terbuat, link aktivasi mengaktifkan akun, dan bisa login | Tidak dijalankan untuk mencegah penambahan akun dummy permanen di DB produksi serta keterbatasan akses inbox email baru | **TIDAK DIJALANKAN** | — *(tidak dijalankan)* |
| **TC-10** | TS-03 *(Gunawan)* | EP Lupa Password: email tidak terdaftar ditolak (negatif) | Di `auth/forgot-password.php` | 1. `BukaHalaman(auth/forgot-password.php)`<br>2. `IsiKolom(email, email_invalid)`<br>3. `KlikTombol("Kirim Link Reset")`<br>4. `CekPesan("tidak terdaftar")` | `tidakada_qa@contoh.com` | Muncul pesan bahwa email tidak terdaftar | Tampil alert merah `"Email tidakada_qa@contoh.com tidak terdaftar dalam sistem kami."` | **Pass** | [EV-TC-10-gagal-01](evidence/EV-TC-10-gagal-01.png) |
| **TC-11** | TS-03 *(Gunawan)* | Reset password via token link email (positif) | Email terdaftar | 1. Kirim link reset<br>2. Buka link token di email<br>3. Ubah password baru | Token reset email | Password berubah dan bisa dipakai login | Tidak dijalankan karena mengubah kredensial akun uji produksi & butuh akses inbox email untuk token sekali pakai | **TIDAK DIJALANKAN** | — *(tidak dijalankan)* |
| **TC-12** | TS-04 *(Jumigih)* | Beranda User menampilkan status & progres lengkap | Login User ID 28 | 1. `BukaHalaman(user/dashboard.php)`<br>2. `CekPesan("Progress Pendaftaran")` & 4 kartu | Akun ID 28 (`Andri Maulana`) | Tampil kartu kelengkapan, progres 4 tahap, status pendaftaran, dan notifikasi | Tampil 4 kartu (`Lengkap`, `Lengkap`, `Ada`, `PROSES`), progres 4 tahap centang hijau, status `Diterima` & `Terverifikasi`, dan notifikasi | **Pass** | [EV-TC-12-valid-01](evidence/EV-TC-12-valid-01.png) |
| **TC-13** | TS-05 *(Jumigih)* | Pengisian Formulir Pendaftaran valid Langkah 1–4 menuju Langkah 5 | Login User ID 28 | 1. `BukaHalaman(user/formulir.php)` + `KlikTombol(SDLB)` + `KlikTombol(Lanjutkan)`<br>2. `KlikTombol(Selanjutnya)` pada `step=1`, `step=2`, `step=3`<br>3. `CekURL(step=4)` & `CekPesan("Mulai Upload Berkas")` | Data valid ID 28 (`SDLB`, `Andri Maulana`, surat dokter, ortu) | Berpindah urut `step=1 -> step=2 -> step=3 -> step=4` (pengantar Upload Berkas) | Seluruh transisi berhasil berurutan hingga `user/formulir.php?step=4` dengan centang hijau Langkah 1–4 dan tombol `Mulai Upload Berkas` | **Pass** | [EV-TC-13-valid-01](evidence/EV-TC-13-valid-01.png) |
| **TC-14** | TS-05 *(Jumigih)* | EP Formulir: field wajib kosong ditolak di Langkah 2 (negatif) | Di `user/formulir.php?step=1` | 1. `IsiKolom(nama_lengkap, "")` + `KlikTombol("Selanjutnya")`<br>2. `CekURL(step=1)`<br>3. Uji juga `IsiKolom(nama_lengkap, "   ")` → `CekAlert(...)` | `nama_lengkap = ""` dan `"   "` | Pengiriman ditolak dan pengguna tetap di Langkah 2 | Tetap di `step=1`, field ditandai merah (`is-invalid`), HTML5 menolak kosong (`"Please fill out this field."`), dan input spasi memunculkan alert JS `"Harap lengkapi semua field yang wajib diisi!"` | **Pass** | [EV-TC-14-gagal-01](evidence/EV-TC-14-gagal-01.png) |
| **TC-15** | TS-06 *(Jumigih)* | BVA Upload: JPG valid tepat 2.000.000 byte berhasil diunggah (positif) | Login User; `Foto Siswa` berstatus `Ditolak` | 1. `UnggahBerkas("Foto Siswa", valid_2mb.jpg)`<br>2. `CekPesan("Menunggu Verifikasi")` | `valid_2mb.jpg` (2.000.000 byte) | Berkas terunggah dan status berubah menjadi `Menunggu Verifikasi` | File terunggah, kartu `Foto Siswa` berubah dari `Ditolak` menjadi `Menunggu Verifikasi` (kuning). *(Catatan: pesan sukses PHP tertelan `location.reload()`, terkait `BUG-01`)* | **Pass** | [EV-TC-15-valid-01](evidence/EV-TC-15-valid-01.png) |
| **TC-16** | TS-06 *(Jumigih)* | BVA Upload: file 2.000.001 byte ditolak (negatif) | Login User; `Foto Siswa` terbuka | 1. `UnggahBerkas("Foto Siswa", over_2mb.jpg)`<br>2. `CekAlert("Ukuran file maksimal 2MB!")` | `over_2mb.jpg` (2.000.001 byte) | Browser menolak unggahan dengan peringatan ukuran maksimal 2 MB | Muncul dialog Chrome `"Ukuran file maksimal 2MB!"`, tidak ada POST ke server (`postSentToServer = false`), status dokumen tidak berubah | **Pass** | [EV-TC-16-gagal-01](evidence/EV-TC-16-gagal-01.png) |
| **TC-17** | TS-06 *(Jumigih)* | EP Upload: format `.gif` ditolak dan menampilkan pesan error (negatif) | Login User; `Foto Siswa` terbuka | 1. `UnggahBerkas("Foto Siswa", invalid.gif)`<br>2. `CekPesan("Hanya file JPG, JPEG, PNG & PDF yang diperbolehkan.")` | `invalid.gif` (`.gif`, 43 byte) | File tidak tersimpan DAN tampil pesan error format file di layar | File tidak tersimpan (status tetap `Ditolak`), server mengembalikan pesan di hidden `fetch()`, **TETAPI tidak ada pesan error tampil di layar setelah `location.reload()`** (`BUG-01`) | **Fail** | [EV-TC-17-gagal-01](evidence/EV-TC-17-gagal-01.png) |
| **TC-18** | TS-06 *(Jumigih)* | State Upload: berkas sudah `Terverifikasi` tidak bisa diganti (negatif) | `Akta Kelahiran` berstatus `Terverifikasi` | 1. `BukaHalaman(user/upload-berkas.php)`<br>2. `KlikTombol("Akta Kelahiran")`<br>3. `CekAlert("Dokumen ini sudah diverifikasi...")` | Klik kartu terkunci | Sistem menolak penggantian dengan pesan peringatan | Muncul dialog Chrome `"Dokumen ini sudah diverifikasi dan tidak dapat diubah."` dan file chooser tidak terbuka | **Pass** | [EV-TC-18-gagal-01](evidence/EV-TC-18-gagal-01.png) |
| **TC-19** | TS-07, TS-08 *(Jumigih)* | User melihat Pengumuman Lolos & mengakses Daftar Ulang (positif) | Admin menetapkan ID 28 = `LOLOS` + catatan | 1. `BukaHalaman(user/pengumuman.php)` → `CekPesan("Selamat, Anda Diterima!")`<br>2. `BukaHalaman(user/daftar-ulang.php)` → `CekPesan("Informasi Pembayaran")` | ID 28 (`hasil_seleksi = lolos`) | Pengumuman tampil `"Selamat, Anda Diterima!"` + catatan; Daftar Ulang tampil data siswa, berkas, & biaya | Pengumuman tampil `"Selamat, Anda Diterima!"` + catatan; Daftar Ulang menampilkan Data Siswa, Berkas Wajib/Pindahan, & Informasi Pembayaran (`Rp 2.500.000` & `Rp 500.000/bln`) | **Pass** | [EV-TC-19-valid-01](evidence/EV-TC-19-valid-01.png), [EV-TC-19-valid-02](evidence/EV-TC-19-valid-02.png) |
| **TC-20** | TS-08 *(Jumigih)* | Akses langsung `user/daftar-ulang.php` saat tidak lolos ditolak (negatif) | Admin menetapkan ID 28 = `GAGAL` | 1. `BukaHalaman(user/daftar-ulang.php)`<br>2. `CekStatusHTTP(302)` & `CekURL(user/pengumuman.php)` | ID 28 (`hasil_seleksi = gagal`) | Dialihkan (`HTTP 302`) kembali ke `user/pengumuman.php` | Server merespons `HTTP 302 Location: pengumuman.php` dan address bar browser berpindah ke `user/pengumuman.php` (halaman `"Mohon Maaf"`) | **Pass** | [EV-TC-20-gagal-01](evidence/EV-TC-20-gagal-01.png) |
| **TC-21** | TS-07 *(Jumigih)* | Pengumuman User status Tidak Lolos setelah diperbarui di `admin/pengumuman.php` | Penolakan di `admin/verifikasi.php` mengirim notifikasi via API email; Admin memperbarui hasil seleksi di `admin/pengumuman.php` menjadi `GAGAL` | 1. Admin memperbarui hasil seleksi di `admin/pengumuman.php`<br>2. `BukaHalaman(user/pengumuman.php)`<br>3. `CekPesan("Mohon Maaf")` & `"tidak lolos"` | Akun uji `QA Kelompok5 J1` (`hasil_seleksi = gagal`) | Sesuai alur sistem, halaman Pengumuman baru tampil setelah diperbarui di `admin/pengumuman.php` dan menampilkan status tidak lolos | Halaman `user/pengumuman.php` menampilkan kartu merah **`"Mohon Maaf — Anda belum lolos seleksi PPDB tahun ini"`** beserta keterangan `"dinyatakan tidak lolos"` sesuai alur sistem | **Pass** | [EV-TC-21-gagal-01](evidence/EV-TC-21-gagal-01.png) |
| **TC-22** | TS-10 *(Lintang)* | Admin filter tab `Diterima`, cari `pakgunz`, verifikasi berkas, lalu klik `Terima` (positif) | Login Admin; seluruh berkas wajib ID 28 `verified` | 1. `BukaHalaman(admin/verifikasi.php?status=diterima)`<br>2. `BukaHalaman(admin/verifikasi.php?search=pakgunz)` + `KlikTombol("Terima")` + konfirmasi<br>3. `CekPesan("Berkas pendaftar DITERIMA")` | Filter `status=diterima`, cari `pakgunz`, ID 28 | Tab `Diterima` tampil 11 baris `Diterima`; aksi `Terima` mengubah status ID 28 jadi `Diterima` + toast sukses | Tab `Diterima` menampilkan 11 baris `Diterima`; klik `Terima` menampilkan toast hijau `"Berkas pendaftar DITERIMA. Email konfirmasi telah dikirim..."` dan status ID 28 menjadi `Diterima` | **Pass** | [EV-TC-22-valid-01](evidence/EV-TC-22-valid-01.png), [EV-TC-22-valid-02](evidence/EV-TC-22-valid-02.png) |
| **TC-23** | TS-10 *(Lintang)* | Admin ditolak klik `Terima` saat ada berkas wajib belum verified (negatif) | Login Admin; `Foto Siswa` ID 28 `rejected` | 1. `BukaHalaman(admin/verifikasi.php?search=pakgunz)` → `CekTombolAktif("Terima", nonaktif)`<br>2. `BukaHalaman(admin/verifikasi.php?action=terima&id=28)` → `CekPesan("belum sepenuhnya diverifikasi")` | ID 28 (`foto_siswa = rejected`) | Tombol `Terima` terkunci di UI dan server menolak aksi `terima` | Tombol `Terima` terkunci (`disabled`, tooltip arahkan ke Detail Pendaftar) dan panggilan langsung dibalas toast merah `"Berkas pendaftar ini belum sepenuhnya diverifikasi..."` | **Pass** | [EV-TC-23-gagal-01](evidence/EV-TC-23-gagal-01.png), [EV-TC-23-gagal-02](evidence/EV-TC-23-gagal-02.png) |
| **TC-24** | TS-11 *(Lintang)* | Admin mengubah hasil seleksi (`LOLOS` → `GAGAL` → `PENDING`) | Login Admin | 1. `UbahPengumuman(28, "lolos", catatan)` → `CekPesan("LOLOS")`<br>2. `UbahPengumuman(28, "gagal", catatan)` → `CekPesan("GAGAL")`<br>3. `UbahPengumuman(28, "pending", "")` → `CekPesan("Proses")` | ID 28 (`lolos`, `gagal`, `pending`) | Perubahan tersimpan dengan alert sukses dan badge baris 29 berubah sesuai pilihan | Setiap perubahan menampilkan banner hijau `"Pengumuman berhasil diperbarui"` dan badge baris 29 berubah akurat (`LOLOS` → `GAGAL` → `Proses`) | **Pass** | [EV-TC-24-valid-01](evidence/EV-TC-24-valid-01.png), [EV-TC-24-valid-02](evidence/EV-TC-24-valid-02.png) |
| **TC-25** | TS-01 *(Gunawan)* | Otorisasi: sesi User biasa ditolak mengakses halaman Admin (negatif) | Login User biasa (`pakgunz01@gmail.com`) | 1. `BukaHalaman(admin/dashboard.php)`<br>2. `CekStatusHTTP(302)` & `CekURL(auth/login.php)` | Sesi `role = user` | Ditolak (`HTTP 302`) dan diarahkan ke `auth/login.php` | Server merespons `HTTP 302 Location: ../auth/login.php` dan halaman diarahkan ke `auth/login.php` | **Pass** | [EV-TC-25-gagal-01](evidence/EV-TC-25-gagal-01.png) |
| **TC-26** | TS-06 *(Jumigih)* | Keamanan: akses langsung URL berkas unggahan tanpa login harus ditolak (negatif) | Tanpa cookie sesi | 1. `BukaHalaman(assets/uploads/28_foto_siswa_1796398132.jpg)` tanpa cookie<br>2. `CekStatusHTTP(401/403)` | URL file upload ID 28 tanpa cookie | Akses ditolak (`HTTP 401/403` atau redirect ke login) | Server mengembalikan **`HTTP/2 200` (`content-type: image/jpeg`, `content-length: 2000000`)** tanpa autentikasi (`BUG-02`) | **Fail** | [EV-TC-26-gagal-01](evidence/EV-TC-26-gagal-01.txt), [EV-TC-26-gagal-02](evidence/EV-TC-26-gagal-02.png) |

---

## 4. WHITE BOX TESTING (BASIS PATH) — *PIC: Gunawan Wibisono*

### 4.1 Fungsi yang Diuji (Kode Asli)
Sumber: `ppdb-slb/admin/detail-pendaftar.php` baris **275–279** (dipakai pada fitur utama Detail Pendaftar Admin untuk memformat tanggal lahir pendaftar di panel pembanding dokumen):

```php
function fmtTglSingkat($tgl) {
    if (empty($tgl)) return '-';           // Node 1 (Decision 1) -> True: Node 2
    $t = strtotime($tgl);                  // Node 3 (Decision 2: $t ?)
    return $t ? date('d/m/Y', $t) : '-';   // True: Node 4 | False: Node 5
}                                          // Node 6 (End)
```

### 4.2 Flow Graph (Node, Edge, dan Diagram)

| Node | Keterangan | Edge Keluar |
|---|---|---|
| **N1** | Mulai & evaluasi `empty($tgl)` *(Predicate 1)* | `N1 -> N2` (True), `N1 -> N3` (False) |
| **N2** | `return '-'` (input kosong) | `N2 -> N6` |
| **N3** | `$t = strtotime($tgl)` & evaluasi `$t ?` *(Predicate 2)* | `N3 -> N4` (True), `N3 -> N5` (False) |
| **N4** | `return date('d/m/Y', $t)` (tanggal valid) | `N4 -> N6` |
| **N5** | `return '-'` (format tanggal tidak valid) | `N5 -> N6` |
| **N6** | Selesai (`End`) | — |

Total: **N = 6 node**, **E = 7 edge**, **P = 2 predicate node** (`N1`, `N3`).

```mermaid
flowchart TD
    N1{"N1: empty($tgl)?"}
    N2["N2: return '-'"]
    N3{"N3: $t = strtotime($tgl); $t valid?"}
    N4["N4: return date('d/m/Y', $t)"]
    N5["N5: return '-'"]
    N6(["N6: Selesai"])

    N1 -- True --> N2
    N1 -- False --> N3
    N2 --> N6
    N3 -- True --> N4
    N3 -- False --> N5
    N4 --> N6
    N5 --> N6
```

### 4.3 Perhitungan Cyclomatic Complexity `V(G)`
1. Rumus Edge & Node: `V(G) = E - N + 2 = 7 - 6 + 2 = 3`
2. Rumus Predicate Node: `V(G) = P + 1 = 2 + 1 = 3`
3. Jumlah Region pada Flow Graph: **3** (2 daerah tertutup + 1 daerah luar)

Ketiga cara menghasilkan **`V(G) = 3`** → **3 independent path**.

### 4.4 Independent Path & Hasil Eksekusi
Dijalankan langsung dengan [`scripts/test_whitebox.php`](scripts/test_whitebox.php) menggunakan PHP CLI 8.3.6 (`php scripts/test_whitebox.php`).

| ID | Scenario | Objective | Pre-condition | Langkah | Test Data | Expected Result | Actual Result | Status | Evidence |
|---|---|---|---|---|---|---|---|---|---|
| **WB-01** | Basis Path 1 (`N1->N3->N4->N6`) | Jalur input tanggal ISO valid | PHP CLI 8.3.6 tersedia | 1. Jalankan `php scripts/test_whitebox.php`<br>2. Panggil `fmtTglSingkat('2009-06-20')` | `'2009-06-20'` | `'20/06/2009'` | `'20/06/2009'` | **Pass** | [EV-WB-01-valid-01](evidence/EV-WB-01-valid-01.txt) |
| **WB-02** | Basis Path 2 (`N1->N2->N6`) | Jalur input kosong (`empty($tgl) == true`) | PHP CLI 8.3.6 tersedia | 1. Jalankan `php scripts/test_whitebox.php`<br>2. Panggil `fmtTglSingkat('')` | `''` | `'-'` | `'-'` | **Pass** | [EV-WB-02-gagal-01](evidence/EV-WB-02-gagal-01.txt) |
| **WB-03** | Basis Path 3 (`N1->N3->N5->N6`) | Jalur input non-kosong gagal diparse `strtotime()` | PHP CLI 8.3.6 tersedia | 1. Jalankan `php scripts/test_whitebox.php`<br>2. Panggil `fmtTglSingkat('bukan-tanggal')` | `'bukan-tanggal'` | `'-'` | `'-'` | **Pass** | [EV-WB-03-gagal-01](evidence/EV-WB-03-gagal-01.txt) |

**Hasil Coverage pada `fmtTglSingkat($tgl)`:** 3/3 independent path lulus (**100% Statement Coverage**, **100% Branch Coverage**).

---

## 5. AUTOMATION TESTING (PLAYWRIGHT KEYWORD-DRIVEN) — *PIC: Gunawan Wibisono*

### 5.1 Tools & Cara Menjalankan
- **Tools:** Playwright (`@playwright/test` + Chromium) dengan arsitektur **Keyword Library** sesuai ISO/IEC/IEEE 29119-5:2024:
  - Keyword Library: [`scripts/automation/keywords.js`](scripts/automation/keywords.js)
  - Test Suite: [`scripts/automation/tests/login.spec.js`](scripts/automation/tests/login.spec.js)
- **Cara Menjalankan:**
  ```bash
  cd scripts/automation
  npm install
  npx playwright install chromium
  export TEST_USER_EMAIL="pakgunz01@gmail.com"
  export TEST_USER_PASSWORD="ISI_PASSWORD_UJI"
  npx playwright test
  ```

### 5.2 Script Lengkap
**Keyword Library ([`scripts/automation/keywords.js`](scripts/automation/keywords.js)):**
```javascript
const path = require('path');
const { expect } = require('@playwright/test');
const EV_DIR = path.resolve(__dirname, '../../evidence');

async function bukaHalaman(page, urlPath) { await page.goto(urlPath, { waitUntil: 'networkidle' }); }
async function isiKolom(page, selector, nilai) { await page.fill(selector, nilai); }
async function klikTombol(page, selector) { await page.click(selector); }
async function simpanBukti(page, namaFile, fullPage = false) {
  await page.screenshot({ path: path.join(EV_DIR, namaFile), fullPage });
}
async function cekURL(page, polaRegex) { await expect(page).toHaveURL(polaRegex); }
async function cekPesan(page, teks) { await expect(page.locator('body')).toContainText(teks); }
async function cekKolomWajibKosong(page, selector) {
  expect(await page.locator(selector).evaluate(el => el.validity.valueMissing)).toBe(true);
}
// Composite Keyword (Domain Layer — ISO 29119-5 Clause 5.3.2)
async function loginPengguna(page, email, password) {
  await bukaHalaman(page, 'auth/login.php');
  await isiKolom(page, 'input[name="email"]', email);
  await isiKolom(page, 'input[name="password"]', password);
  await klikTombol(page, 'button[type="submit"]');
  await page.waitForLoadState('networkidle');
}

module.exports = { bukaHalaman, isiKolom, klikTombol, simpanBukti, cekURL, cekPesan, cekKolomWajibKosong, loginPengguna };
```

**Test Suite ([`scripts/automation/tests/login.spec.js`](scripts/automation/tests/login.spec.js)):**
```javascript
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
```

### 5.3 Hasil Eksekusi Asli Playwright
Output terminal asli disimpan di [EV-AT-01-valid-01.txt](evidence/EV-AT-01-valid-01.txt):
```text
Running 4 tests using 1 worker

  ✓  1 login.spec.js:10:1 › AT-01: Login user valid berhasil masuk ke Beranda (4.0s)
  ✓  2 login.spec.js:18:1 › AT-02: Login password salah ditolak dengan pesan error (2.7s)
  ✓  3 login.spec.js:26:1 › AT-03: Login kolom kosong diblokir validasi form (2.6s)
  ✓  4 login.spec.js:35:1 › AT-04: Akses halaman user tanpa login diarahkan ke login (2.1s)

  4 passed (12.7s)
```

| ID | Skenario Otomasi | Expected Result | Actual Result | Status | Evidence |
|---|---|---|---|---|---|
| **AT-01** | Login user valid | Redirect `user/dashboard.php` + tampil `Progress Pendaftaran` | Lulus (4,0 detik) | **Pass** | [EV-AT-01-valid-01](evidence/EV-AT-01-valid-01.txt), [EV-AT-01-valid-01.png](evidence/EV-AT-01-valid-01.png) |
| **AT-02** | Login password salah | Tetap di `auth/login.php` + pesan `"Email atau password salah!"` | Lulus (2,7 detik) | **Pass** | [EV-AT-02-gagal-01](evidence/EV-AT-02-gagal-01.png) |
| **AT-03** | Login kolom kosong | Diblokir HTML5 `required` (`valueMissing = true`) | Lulus (2,6 detik) | **Pass** | [EV-AT-03-gagal-01](evidence/EV-AT-03-gagal-01.png) |
| **AT-04** | Akses `user/dashboard.php` tanpa login | Redirect ke `auth/login.php` | Lulus (2,1 detik) | **Pass** | [EV-AT-04-gagal-01](evidence/EV-AT-04-gagal-01.png) |

---

## 6. API TESTING — *PIC: Gunawan Wibisono*

Aplikasi menyediakan **2 endpoint AJAX JSON** di sisi Admin (memerlukan cookie sesi Admin dan header `X-Requested-With: XMLHttpRequest`). Pengujian dijalankan via [`scripts/test_api.sh`](scripts/test_api.sh) memakai `curl` terhadap base URL `https://ppdb-slbsanadharma.up.railway.app/ppdb-slb`.

| ID | Method & Endpoint | Body / Query | Expected Status & Response | Actual Status & Response | Status | Evidence |
|---|---|---|---|---|---|---|
| **API-01** | `POST /admin/detail-pendaftar.php?id=28` | `ajax_verifikasi_dokumen=1&file_field=foto_siswa&status=verified&catatan=` (cookie admin) | `HTTP 200`, `{"success":true,"doc_status":"verified","status_berkas":"verified",...}` | `HTTP 200`, `{"success":true,"message":"Verifikasi dokumen \"Foto Siswa\" berhasil disimpan.","doc_status":"verified","status_berkas":"verified",...}` | **Pass** | [EV-API-01-valid-01](evidence/EV-API-01-valid-01.json) |
| **API-02** | `POST /admin/detail-pendaftar.php?id=28` | `ajax_verifikasi_dokumen=1&file_field=invalid_field&status=invalid_status` (cookie admin) | `HTTP 200`, `{"success":false,"message":"Permintaan tidak valid."}` | `HTTP 200`, `{"success":false,"message":"Permintaan tidak valid."}` | **Pass** | [EV-API-02-gagal-01](evidence/EV-API-02-gagal-01.json) |
| **API-03** | `POST /admin/detail-pendaftar.php?id=28` | `ajax_verifikasi_dokumen=1&file_field=foto_siswa&status=rejected&catatan=` (catatan kosong) | `HTTP 200`, `{"success":false,"message":"Alasan penolakan wajib diisi jika dokumen direject."}` | `HTTP 200`, `{"success":false,"message":"Alasan penolakan wajib diisi jika dokumen direject."}` | **Pass** | [EV-API-03-gagal-01](evidence/EV-API-03-gagal-01.json) |
| **API-04** | `POST /admin/detail-pendaftar.php?id=28` | `ajax_verifikasi_dokumen=1&file_field=foto_siswa&status=verified` (**tanpa cookie sesi**) | `HTTP 302` redirect ke `../auth/login.php` | `HTTP/2 302`, `location: ../auth/login.php` | **Pass** | [EV-API-04-gagal-01](evidence/EV-API-04-gagal-01.txt) |
| **API-05** | `GET /admin/verifikasi.php?action=terima&id=28` | Saat `foto_siswa=pending` (header `X-Requested-With: XMLHttpRequest`) | `HTTP 200`, `{"success":false,"message":"Berkas pendaftar ini belum sepenuhnya diverifikasi..."}` | `HTTP 200`, `{"success":false,"message":"Berkas pendaftar ini belum sepenuhnya diverifikasi. Silakan verifikasi tiap dokumen di halaman Detail Pendaftar terlebih dahulu, baru klik Terima di sini."}` | **Pass** | [EV-API-05-gagal-01](evidence/EV-API-05-gagal-01.json) |
| **API-06** | `GET /admin/verifikasi.php?action=terima&id=28` | Setelah semua berkas `verified` (header `X-Requested-With: XMLHttpRequest`) | `HTTP 200`, `{"success":true,"message":"Berkas pendaftar DITERIMA..."}` | `HTTP 200`, `{"success":true,"message":"Berkas pendaftar DITERIMA. Email konfirmasi telah dikirim. Hasil seleksi diatur di menu Pengumuman."}` | **Pass** | [EV-API-06-valid-01](evidence/EV-API-06-valid-01.json) |

### 6.1 Performance Testing (Response Time & Light Load) — *PIC: Gunawan Wibisono*

Pengujian performa ringan dijalankan langsung terhadap situs live Railway menggunakan [`scripts/test_performance.js`](scripts/test_performance.js) (`node scripts/test_performance.js`, Node.js v22.23.5 tanpa dependensi tambahan) dengan batas beban aman **maksimal 5 virtual users bersamaan** agar tidak mengganggu server produksi.

| ID | Skenario & Endpoint | Beban Uji | Target (Threshold) | Hasil Aktual (Min / Avg / P95 / Max, Throughput, Error) | Status | Evidence |
|---|---|---|---|---|---|---|
| **PF-01** | Baseline Response Time `GET /auth/login.php` | 1 VU × 10 iterasi (10 req) | `Avg < 2000 ms`, `Error Rate = 0%` | `HTTP 200` (10/10), **Min `52,7 ms` / Avg `86,8 ms` / P95 `303,0 ms` / Max `303,0 ms`**, `11,51 req/s`, Error `0,00%` | **Pass** | [EV-PF-01-valid-01](evidence/EV-PF-01-valid-01.txt) |
| **PF-02** | Light Concurrent Load `GET /auth/login.php` | 5 VU bersamaan × 4 iterasi (20 req) | `P95 < 3000 ms`, `Error Rate = 0%` | `HTTP 200` (20/20), **Min `46,0 ms` / Avg `369,4 ms` / P95 `1835,4 ms` / Max `1851,5 ms`**, `9,72 req/s`, Error `0,00%` | **Pass** | [EV-PF-02-valid-01](evidence/EV-PF-02-valid-01.txt) |
| **PF-03** | Light Concurrent Load `GET /auth/register.php` | 5 VU bersamaan × 4 iterasi (20 req) | `P95 < 3000 ms`, `Error Rate = 0%` | `HTTP 200` (20/20), **Min `48,8 ms` / Avg `218,5 ms` / P95 `951,2 ms` / Max `951,3 ms`**, `18,07 req/s`, Error `0,00%` | **Pass** | [EV-PF-03-valid-01](evidence/EV-PF-03-valid-01.txt) |

---

## 7. TEST EVIDENCE (REGISTER PUSAT)

Seluruh bukti asli tersimpan terpusat di folder [`evidence/`](evidence/) dengan penamaan seragam `EV-[ID]-[valid|gagal]-[nomor].[ext]`.

| Evidence ID | Test Case | Jenis | Tipe | File | Cara Diperoleh | Tanggal & Waktu (WIB) | Status |
|---|---|---|---|---|---|---|---|
| `EV-TC-01-valid-01` | `TC-01` | valid | screenshot | [EV-TC-01-valid-01.png](evidence/EV-TC-01-valid-01.png) | Otomatis via Playwright headed Chrome + `scrot` | 2026-12-04 22:28 | **ADA** |
| `EV-TC-02-gagal-01` | `TC-02` | gagal | screenshot | [EV-TC-02-gagal-01.png](evidence/EV-TC-02-gagal-01.png) | Otomatis via Playwright Chromium | 2026-12-04 22:28 | **ADA** |
| `EV-TC-03-gagal-01` | `TC-03` | gagal | screenshot | [EV-TC-03-gagal-01.png](evidence/EV-TC-03-gagal-01.png) | Otomatis via Playwright Chromium | 2026-12-04 22:28 | **ADA** |
| `EV-TC-04-valid-01` | `TC-04` | valid | screenshot | [EV-TC-04-valid-01.png](evidence/EV-TC-04-valid-01.png) | Otomatis via Playwright Chromium | 2026-12-04 22:28 | **ADA** |
| `EV-TC-05-valid-01` | `TC-05` | valid | screenshot | [EV-TC-05-valid-01.png](evidence/EV-TC-05-valid-01.png) | Otomatis via Playwright headed Chrome + `scrot` | 2026-12-04 22:28 | **ADA** |
| `EV-TC-06-gagal-01` | `TC-06` | gagal | screenshot | [EV-TC-06-gagal-01.png](evidence/EV-TC-06-gagal-01.png) | Otomatis via Playwright Chromium | 2026-12-04 22:28 | **ADA** |
| `EV-TC-07-valid-01` | `TC-07` | valid | screenshot | [EV-TC-07-valid-01.png](evidence/EV-TC-07-valid-01.png) | Otomatis via Playwright Chromium | 2026-12-04 22:28 | **ADA** |
| `EV-TC-08-gagal-01` | `TC-08` | gagal | screenshot | [EV-TC-08-gagal-01.png](evidence/EV-TC-08-gagal-01.png) | Otomatis via Playwright Chromium | 2026-12-04 22:28 | **ADA** |
| `EV-TC-10-gagal-01` | `TC-10` | gagal | screenshot | [EV-TC-10-gagal-01.png](evidence/EV-TC-10-gagal-01.png) | Otomatis via Playwright Chromium | 2026-12-04 22:28 | **ADA** |
| `EV-TC-12-valid-01` | `TC-12` | valid | screenshot | [EV-TC-12-valid-01.png](evidence/EV-TC-12-valid-01.png) | Otomatis via Playwright Chromium (full page) | 2026-12-04 22:28 | **ADA** |
| `EV-TC-13-valid-01` | `TC-13` | valid | screenshot | [EV-TC-13-valid-01.png](evidence/EV-TC-13-valid-01.png) | Otomatis via Playwright Chromium (full page) | 2026-12-04 22:28 | **ADA** |
| `EV-TC-14-gagal-01` | `TC-14` | gagal | screenshot | [EV-TC-14-gagal-01.png](evidence/EV-TC-14-gagal-01.png) | Otomatis via Playwright headed Chrome + `scrot` | 2026-12-04 22:28 | **ADA** |
| `EV-TC-15-valid-01` | `TC-15` | valid | screenshot | [EV-TC-15-valid-01.png](evidence/EV-TC-15-valid-01.png) | Otomatis via Playwright Chromium (full page) | 2026-12-04 22:28 | **ADA** |
| `EV-TC-16-gagal-01` | `TC-16` | gagal | screenshot | [EV-TC-16-gagal-01.png](evidence/EV-TC-16-gagal-01.png) | Otomatis via Playwright headed Chrome + `scrot` | 2026-12-04 22:28 | **ADA** |
| `EV-TC-17-gagal-01` | `TC-17` | gagal | screenshot | [EV-TC-17-gagal-01.png](evidence/EV-TC-17-gagal-01.png) | Otomatis via Playwright Chromium (full page) | 2026-12-04 22:28 | **ADA** |
| `EV-TC-18-gagal-01` | `TC-18` | gagal | screenshot | [EV-TC-18-gagal-01.png](evidence/EV-TC-18-gagal-01.png) | Otomatis via Playwright headed Chrome + `scrot` | 2026-12-04 22:28 | **ADA** |
| `EV-TC-19-valid-01` | `TC-19` | valid | screenshot | [EV-TC-19-valid-01.png](evidence/EV-TC-19-valid-01.png) | Otomatis via Playwright Chromium (full page) | 2026-12-04 22:29 | **ADA** |
| `EV-TC-19-valid-02` | `TC-19` | valid | screenshot | [EV-TC-19-valid-02.png](evidence/EV-TC-19-valid-02.png) | Otomatis via Playwright Chromium (full page) | 2026-12-04 22:29 | **ADA** |
| `EV-TC-20-gagal-01` | `TC-20` | gagal | screenshot | [EV-TC-20-gagal-01.png](evidence/EV-TC-20-gagal-01.png) | Otomatis via Playwright headed Chrome + `scrot` | 2026-12-04 22:29 | **ADA** |
| `EV-TC-21-gagal-01` | `TC-21` | gagal | screenshot | [EV-TC-21-gagal-01.png](evidence/EV-TC-21-gagal-01.png) | Screenshot browser manual oleh Jumigih | 2026-12-05 08:57 | **ADA** |
| `EV-TC-22-valid-01` | `TC-22` | valid | screenshot | [EV-TC-22-valid-01.png](evidence/EV-TC-22-valid-01.png) | Otomatis via Playwright Chromium (full page) | 2026-12-04 22:28 | **ADA** |
| `EV-TC-22-valid-02` | `TC-22` | valid | screenshot | [EV-TC-22-valid-02.png](evidence/EV-TC-22-valid-02.png) | Otomatis via Playwright Chromium (full page) | 2026-12-04 22:29 | **ADA** |
| `EV-TC-23-gagal-01` | `TC-23` | gagal | screenshot | [EV-TC-23-gagal-01.png](evidence/EV-TC-23-gagal-01.png) | Otomatis via Playwright Chromium (full page) | 2026-12-04 22:28 | **ADA** |
| `EV-TC-23-gagal-02` | `TC-23` | gagal | screenshot | [EV-TC-23-gagal-02.png](evidence/EV-TC-23-gagal-02.png) | Otomatis via Playwright Chromium | 2026-12-04 22:28 | **ADA** |
| `EV-TC-24-valid-01` | `TC-24` | valid | screenshot | [EV-TC-24-valid-01.png](evidence/EV-TC-24-valid-01.png) | Otomatis via Playwright Chromium (full page) | 2026-12-04 22:29 | **ADA** |
| `EV-TC-24-valid-02` | `TC-24` | valid | screenshot | [EV-TC-24-valid-02.png](evidence/EV-TC-24-valid-02.png) | Otomatis via Playwright Chromium (full page) | 2026-12-04 22:30 | **ADA** |
| `EV-TC-25-gagal-01` | `TC-25` | gagal | screenshot | [EV-TC-25-gagal-01.png](evidence/EV-TC-25-gagal-01.png) | Otomatis via Playwright headed Chrome + `scrot` | 2026-12-04 22:28 | **ADA** |
| `EV-TC-26-gagal-01` | `TC-26` | gagal | log | [EV-TC-26-gagal-01.txt](evidence/EV-TC-26-gagal-01.txt) | Otomatis via `curl -sSI` tanpa cookie | 2026-12-04 22:30 | **ADA** |
| `EV-TC-26-gagal-02` | `TC-26` | gagal | screenshot | [EV-TC-26-gagal-02.png](evidence/EV-TC-26-gagal-02.png) | Otomatis via Playwright headed Chrome + `scrot` | 2026-12-04 22:30 | **ADA** |
| `EV-WB-01-valid-01` | `WB-01` | valid | log | [EV-WB-01-valid-01.txt](evidence/EV-WB-01-valid-01.txt) | Otomatis via `php scripts/test_whitebox.php` | 2026-12-04 23:02 | **ADA** |
| `EV-WB-02-gagal-01` | `WB-02` | gagal | log | [EV-WB-02-gagal-01.txt](evidence/EV-WB-02-gagal-01.txt) | Otomatis via `php scripts/test_whitebox.php` | 2026-12-04 23:02 | **ADA** |
| `EV-WB-03-gagal-01` | `WB-03` | gagal | log | [EV-WB-03-gagal-01.txt](evidence/EV-WB-03-gagal-01.txt) | Otomatis via `php scripts/test_whitebox.php` | 2026-12-04 23:02 | **ADA** |
| `EV-AT-01-valid-01` | `AT-01..04` | valid | log | [EV-AT-01-valid-01.txt](evidence/EV-AT-01-valid-01.txt) | Otomatis via Playwright Keyword-Driven (`playwright test`) | 2026-12-04 23:01 | **ADA** |
| `EV-AT-01-valid-01` | `AT-01` | valid | screenshot | [EV-AT-01-valid-01.png](evidence/EV-AT-01-valid-01.png) | Otomatis via Playwright `keywords.js` + `login.spec.js` | 2026-12-04 23:01 | **ADA** |
| `EV-AT-02-gagal-01` | `AT-02` | gagal | screenshot | [EV-AT-02-gagal-01.png](evidence/EV-AT-02-gagal-01.png) | Otomatis via Playwright `keywords.js` + `login.spec.js` | 2026-12-04 23:01 | **ADA** |
| `EV-AT-03-gagal-01` | `AT-03` | gagal | screenshot | [EV-AT-03-gagal-01.png](evidence/EV-AT-03-gagal-01.png) | Otomatis via Playwright `keywords.js` + `login.spec.js` | 2026-12-04 23:01 | **ADA** |
| `EV-AT-04-gagal-01` | `AT-04` | gagal | screenshot | [EV-AT-04-gagal-01.png](evidence/EV-AT-04-gagal-01.png) | Otomatis via Playwright `keywords.js` + `login.spec.js` | 2026-12-04 23:01 | **ADA** |
| `EV-API-01-valid-01` | `API-01` | valid | response | [EV-API-01-valid-01.json](evidence/EV-API-01-valid-01.json) | Otomatis via `curl` (`scripts/test_api.sh`) | 2026-12-04 22:24 | **ADA** |
| `EV-API-02-gagal-01` | `API-02` | gagal | response | [EV-API-02-gagal-01.json](evidence/EV-API-02-gagal-01.json) | Otomatis via `curl` (`scripts/test_api.sh`) | 2026-12-04 22:24 | **ADA** |
| `EV-API-03-gagal-01` | `API-03` | gagal | response | [EV-API-03-gagal-01.json](evidence/EV-API-03-gagal-01.json) | Otomatis via `curl` (`scripts/test_api.sh`) | 2026-12-04 22:24 | **ADA** |
| `EV-API-04-gagal-01` | `API-04` | gagal | log | [EV-API-04-gagal-01.txt](evidence/EV-API-04-gagal-01.txt) | Otomatis via `curl -D -` tanpa cookie | 2026-12-04 22:23 | **ADA** |
| `EV-API-05-gagal-01` | `API-05` | gagal | response | [EV-API-05-gagal-01.json](evidence/EV-API-05-gagal-01.json) | Otomatis via `curl` (`scripts/test_api.sh`) | 2026-12-04 22:24 | **ADA** |
| `EV-API-06-valid-01` | `API-06` | valid | response | [EV-API-06-valid-01.json](evidence/EV-API-06-valid-01.json) | Otomatis via `curl` (`scripts/test_api.sh`) | 2026-12-04 22:24 | **ADA** |
| `EV-PF-01-valid-01` | `PF-01` | valid | log | [EV-PF-01-valid-01.txt](evidence/EV-PF-01-valid-01.txt) | Otomatis via `node scripts/test_performance.js` | 2026-12-05 09:15 | **ADA** |
| `EV-PF-02-valid-01` | `PF-02` | valid | log | [EV-PF-02-valid-01.txt](evidence/EV-PF-02-valid-01.txt) | Otomatis via `node scripts/test_performance.js` | 2026-12-05 09:15 | **ADA** |
| `EV-PF-03-valid-01` | `PF-03` | valid | log | [EV-PF-03-valid-01.txt](evidence/EV-PF-03-valid-01.txt) | Otomatis via `node scripts/test_performance.js` | 2026-12-05 09:15 | **ADA** |

### 7.1 Galeri Bukti Tangkapan Layar (Temuan & Validasi Utama)

**EV-TC-01-valid-01 (Login User Valid)**
![EV-TC-01-valid-01](evidence/EV-TC-01-valid-01.png)

**EV-TC-02-gagal-01 (Login Password Salah)**
![EV-TC-02-gagal-01](evidence/EV-TC-02-gagal-01.png)

**EV-TC-05-valid-01 (Logout → `?logout=success` Tanpa Pesan / BUG-03)**
![EV-TC-05-valid-01](evidence/EV-TC-05-valid-01.png)

**EV-TC-06-gagal-01 & EV-TC-07-valid-01 (BVA Registrasi Password 5 vs 6 Karakter)**
![EV-TC-06-gagal-01](evidence/EV-TC-06-gagal-01.png)
![EV-TC-07-valid-01](evidence/EV-TC-07-valid-01.png)

**EV-TC-14-gagal-01 (Formulir Langkah 2 Field Wajib Kosong)**
![EV-TC-14-gagal-01](evidence/EV-TC-14-gagal-01.png)

**EV-TC-16-gagal-01 (BVA Upload 2.000.001 Byte → Alert Chrome Asli)**
![EV-TC-16-gagal-01](evidence/EV-TC-16-gagal-01.png)

**EV-TC-17-gagal-01 (Upload `.gif` → Error Hilang Setelah Reload / BUG-01)**
![EV-TC-17-gagal-01](evidence/EV-TC-17-gagal-01.png)

**EV-TC-18-gagal-01 (Berkas Terverifikasi Terkunci → Alert Chrome Asli)**
![EV-TC-18-gagal-01](evidence/EV-TC-18-gagal-01.png)

**EV-TC-19-valid-02 (Halaman Daftar Ulang Pendaftar Lolos)**
![EV-TC-19-valid-02](evidence/EV-TC-19-valid-02.png)

**EV-TC-21-gagal-01 (Pengumuman Status Tidak Lolos Setelah Diperbarui di Kelola Pengumuman — Pass)**
![EV-TC-21-gagal-01](evidence/EV-TC-21-gagal-01.png)

**EV-TC-22-valid-02 (Admin Terima Pendaftar + Toast Sukses)**
![EV-TC-22-valid-02](evidence/EV-TC-22-valid-02.png)

**EV-TC-23-gagal-01 & EV-TC-23-gagal-02 (Guard Terima UI Terkunci & Server Toast)**
![EV-TC-23-gagal-01](evidence/EV-TC-23-gagal-01.png)
![EV-TC-23-gagal-02](evidence/EV-TC-23-gagal-02.png)

**EV-TC-26-gagal-02 (URL File Upload Terbuka Tanpa Login / BUG-02)**
![EV-TC-26-gagal-02](evidence/EV-TC-26-gagal-02.png)

### 7.2 Hasil Pengecekan Link Bukti (Aturan G)
Hasil pengecekan otomatis terhadap seluruh link relatif di `LAPORAN_TESTING.md`:
- **Total seluruh link relatif lokal (bukti, skrip, halaman anggota, referensi):** `129`
- **Jumlah link ke file di `evidence/` (tabel, register, galeri, bug report):** `112` (mencakup **`46/46`** file unik di folder `evidence/`)
- **Jumlah file ada:** `129` (**100%**)
- **Jumlah file hilang / link rusak:** `0`
- **Status verifikasi per halaman anggota & README:** `README.md` (4/4 ada), `01-Gunawan-Wibisono.md` (38/38 ada), `02-Jumigih-Andrian.md` (17/17 ada), `03-Lintang-Nur-Hafsari.md` (11/11 ada).

---

## 8. BUG REPORT — *PIC: Lintang Nur Hafsari*

### 8.1 Bug yang Berhasil Direproduksi

| Bug ID | Judul | Langkah Reproduksi | Expected | Actual | Severity | Priority | Status | Evidence |
|---|---|---|---|---|---|---|---|---|
| **BUG-01** | Pesan error/sukses upload berkas hilang di UI karena `location.reload()` membuang respons `fetch()` | 1. Login User (`pakgunz01@gmail.com`) dengan 1 berkas terbuka<br>2. Buka `user/upload-berkas.php`<br>3. Unggah file `.gif` (`invalid.gif`) | File ditolak dan pesan `"Hanya file JPG, JPEG, PNG & PDF yang diperbolehkan."` tampil di layar | Server menolak di respons `fetch()`, tetapi `uploadFile()` (`user/upload-berkas.php:1439-1445`) membuang respons lalu `location.reload()` sehingga **tidak ada pesan error tampil di layar** | **Major** | High | New | [EV-TC-17-gagal-01](evidence/EV-TC-17-gagal-01.png) |
| **BUG-02** | Berkas unggahan pendaftar di `assets/uploads/` dapat diakses publik tanpa login | 1. Buka Incognito (tanpa cookie) atau `curl -sSI`<br>2. Akses `https://ppdb-slbsanadharma.up.railway.app/ppdb-slb/assets/uploads/28_foto_siswa_1796398132.jpg` | Akses tanpa sesi login ditolak (`HTTP 401/403` atau redirect) | Server mengembalikan `HTTP/2 200` (`content-type: image/jpeg`, `content-length: 2000000`), dokumen pribadi dapat diunduh tanpa login | **Major** | High | New | [EV-TC-26-gagal-01](evidence/EV-TC-26-gagal-01.txt), [EV-TC-26-gagal-02](evidence/EV-TC-26-gagal-02.png) |
| **BUG-03** | Halaman login tidak menampilkan pesan konfirmasi saat `auth/login.php?logout=success` | 1. Login User atau Admin<br>2. Klik `Logout` di sidebar | Diarahkan ke `auth/login.php?logout=success` dengan pesan berhasil keluar | URL pindah ke `?logout=success`, namun tidak ada pesan apa pun (`auth/login.php` tidak menangani parameter `logout=success`) | **Minor** | Low | New | [EV-TC-05-valid-01](evidence/EV-TC-05-valid-01.png) |

### 8.2 Catatan Pembacaan Kode — `DUGAAN (belum direproduksi)`
Sesuai Aturan Kejujuran #6, temuan berikut berasal dari pembacaan kode sumber dan **belum direproduksi melalui eksploitasi aktif di server produksi**:
1. **`DUGAAN (belum direproduksi)` — Hash Password MD5 Tanpa Salt:** `auth/register.php:25`, `auth/login.php:23`, `auth/reset-password.php:42` memakai `md5()` tanpa salt.
2. **`DUGAAN (belum direproduksi)` — Validasi Password Kosong Server-Side:** `auth/register.php:25` memanggil `$password = md5($_POST['password'])` sebelum `empty($password)` pada baris 30.
3. **`DUGAAN (belum direproduksi)` — Potensi Eksposur `mysqli_error($conn)`:** `auth/register.php:68`, `user/upload-berkas.php:157`, dan `admin/pengumuman.php:63` menggabungkan `mysqli_error($conn)` ke pesan `$error`.

---

## 9. UAT (TEMPLATE SAJA) — *Koordinator: Jumigih Andrian*

*Sesuai Aturan Kejujuran #7, kolom hasil dikosongkan karena UAT harus dijalankan langsung oleh pengguna nyata.*

| No | Skenario Bisnis | Kriteria Penerimaan | Penguji | Tanggal | Hasil (Lulus/Tidak) | Catatan | Evidence |
|---|---|---|---|---|---|---|---|
| 1 | Calon wali mendaftar akun baru, aktivasi email, dan login ke portal | Berhasil login ke Beranda tanpa bantuan teknis | | | | | |
| 2 | Calon wali melengkapi Formulir 4 langkah & mengunggah 4 berkas wajib | Data & berkas tersimpan dengan status `Menunggu Verifikasi` | | | | | |
| 3 | Petugas admin memeriksa detail, memverifikasi berkas, dan mengklik `Terima` | Status pendaftar berubah menjadi `Diterima` & email terkirim | | | | | |
| 4 | Petugas admin menetapkan hasil seleksi `Lolos` di Kelola Pengumuman | Status `Lolos` tersimpan dan tampil pada Pengumuman pendaftar | | | | | |
| 5 | Calon wali melihat Pengumuman `Lolos` dan membuka informasi Daftar Ulang | Data siswa, daftar berkas, dan rincian biaya terbaca jelas | | | | | |

**Persetujuan UAT:**

| Peran | Nama | Tanda Tangan | Tanggal |
|---|---|---|---|
| Perwakilan Pengguna (Orang Tua/Wali) | | | |
| Perwakilan Admin PPDB SLB Sana Dharma | | | |
| Koordinator QA (Jumigih Andrian) | | | |

---

## 10. TEST REPORT / KESIMPULAN — *PIC: Lintang Nur Hafsari*

### 10.1 Ringkasan Kuantitatif (Dihitung Langsung dari Tabel Eksekusi)

| Kategori Pengujian | Total | Dijalankan | Pass | Fail | Tidak Dijalankan |
|---|---:|---:|---:|---:|---:|
| Black Box (`TC-01` s/d `TC-26`) | 26 | 24 | 22 | 2 | 2 |
| White Box Basis Path (`WB-01` s/d `WB-03`) | 3 | 3 | 3 | 0 | 0 |
| Automation Playwright (`AT-01` s/d `AT-04`) | 4 | 4 | 4 | 0 | 0 |
| API AJAX JSON (`API-01` s/d `API-06`) | 6 | 6 | 6 | 0 | 0 |
| Performance Light Load (`PF-01` s/d `PF-03`) | 3 | 3 | 3 | 0 | 0 |
| **TOTAL** | **42** | **40** | **38** | **2** | **2** |

- **Ringkasan Bukti (`evidence/`):** **46 file ADA** (32 PNG asli, 5 JSON asli, 9 TXT asli), **0 bukti perlu diisi manual**.
- **Ringkasan Bug Direproduksi:** **3 bug** (**2 Major**: `BUG-01`, `BUG-02`; **1 Minor**: `BUG-03`), ditambah 3 catatan `DUGAAN (belum direproduksi)`.
- **Hasil White-Box:** 3/3 independent path `fmtTglSingkat($tgl)` (`V(G) = 3`) lulus **100%**.
- **Hasil Automation:** 4/4 skenario Playwright keyword-driven (`AT-01` s/d `AT-04`) lulus dalam **12,7 detik**.
- **Hasil Performance (Light Load):** 3/3 skenario lulus (`0,00%` error rate; Avg Login `86,8 ms`, 5 VU Login P95 `1835,4 ms`, 5 VU Registrasi P95 `951,2 ms`).

### 10.2 Batasan dan Hal yang Tidak Diuji
1. Fitur di luar fokus utama (`landing/*`, `admin/laporan.php`, `admin/export.php`, `admin/users.php`) tidak diuji.
2. `TC-09` (registrasi akun baru + aktivasi email) & `TC-11` (reset password via email) berstatus `TIDAK DIJALANKAN` demi keamanan data server produksi Railway.
3. White-Box hanya mencakup 1 fungsi kecil (`fmtTglSingkat`), bukan seluruh basis kode.
4. Heavy Stress/Spike Testing (beban ratusan/ribuan pengguna serentak), kompatibilitas lintas browser (Firefox/Edge/Safari), dan Penetration Testing aktif tidak dijalankan demi keamanan server produksi.
5. UAT belum dijalankan oleh pengguna manusia (hanya template pada Bagian 9).
6. Penerapan ISO/IEC/IEEE 29119-5:2024 berfokus pada spesifikasi keyword, kamus keyword, pemisahan data, dan implementasi library Playwright (`Clause 5`, `6`, `Annex A`), tidak membangun tool/framework enterprise (`Clause 7.4`) maupun pertukaran data antar-vendor (`Clause 8`).

### 10.3 Rekomendasi Perbaikan
1. **Perbaiki `BUG-02` (Major):** Lindungi akses `assets/uploads/` (blokir akses langsung via `.htaccess` dan sajikan berkas lewat endpoint PHP terautentikasi).
2. **Perbaiki `BUG-01` (Major):** Gunakan `$_SESSION` flash message atau tampilkan respons JSON `fetch()` di `user/upload-berkas.php`.
3. **Perbaiki `BUG-03` (Minor):** Tampilkan alert konfirmasi di `auth/login.php` ketika `$_GET['logout'] === 'success'`.
4. **Tindak lanjut dugaan kode:** Migrasi `md5()` ke `password_hash()`, validasi `$_POST['password']` sebelum di-hash, dan hapus `mysqli_error($conn)` dari pesan pengguna.

### 10.4 Kesimpulan Objektif
Berdasarkan kriteria selesai pada Test Plan (§1.7), **aplikasi BELUM MEMENUHI KRITERIA SIAP RILIS** karena masih terdapat **2 bug Major terbuka** (`BUG-01`, `BUG-02`), 2 kasus email (`TC-09`, `TC-11`) belum dijalankan, dan UAT oleh pengguna nyata belum dilaksanakan.
