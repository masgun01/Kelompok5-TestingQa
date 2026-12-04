# Bagian 3 — Lintang Nur Hafsari (231011400071)

> **Peran:** Black-Box Alur Admin (Dashboard, Verifikasi & Detail Pendaftar, Kelola Pengumuman), API Testing (2 Endpoint AJAX JSON Admin), Bug Report, & Test Report Akhir  
> **Laporan Lengkap:** [LAPORAN_TESTING.md](../LAPORAN_TESTING.md) • **Portal Web:** [index.html](../index.html) • **Kembali:** [README.md](../README.md)

---

## 1. Ringkasan Capaian

| Kategori | Total | Dijalankan | Pass | Fail | Tidak Dijalankan | Bukti |
|---|---:|---:|---:|---:|---:|---:|
| Black Box Alur Admin (`TC-04`, `TC-22..24`) | 4 | 4 | 4 | 0 | 0 | 7 file |
| API Testing AJAX JSON (`API-01..06`) | 6 | 6 | 6 | 0 | 0 | 6 file |
| **TOTAL BAGIAN LINTANG** | **10** | **10** | **10** | **0** | **0** | **13 file** |

---

## 2. Black-Box Alur Admin (4 Test Case)

| ID | Fitur | Ringkasan Uji (Keyword ISO 29119-5) | Hasil Aktual | Status | Bukti |
|---|---|---|---|---|---|
| **TC-04** | Login & Dashboard Admin | `LoginPengguna` akun admin → cek statistik & tabel | Masuk ke `admin/dashboard.php`, tampil 4 kartu (`29 Total`, `10 Menunggu Verif.`, `11 Diterima`, `6 Ditolak`) dan tabel Pendaftar Terbaru | **Pass** | [EV-TC-04-valid-01](../evidence/EV-TC-04-valid-01.png) |
| **TC-22** | Verifikasi (Positif) | Filter tab `Diterima`, cari `pakgunz`, klik `Terima` saat semua berkas `verified` | Tab `Diterima` tampil 11 baris; aksi `Terima` menampilkan toast hijau sukses & status ID 28 menjadi `Diterima` | **Pass** | [EV-TC-22-valid-01](../evidence/EV-TC-22-valid-01.png), [EV-TC-22-valid-02](../evidence/EV-TC-22-valid-02.png) |
| **TC-23** | Verifikasi (Guard Negatif) | Uji tombol `Terima` & panggilan langsung saat `Foto Siswa = rejected` | Tombol `Terima` terkunci (`disabled`) di UI & panggilan langsung dibalas toast merah `"Berkas pendaftar ini belum sepenuhnya diverifikasi..."` | **Pass** | [EV-TC-23-gagal-01](../evidence/EV-TC-23-gagal-01.png), [EV-TC-23-gagal-02](../evidence/EV-TC-23-gagal-02.png) |
| **TC-24** | Kelola Pengumuman | `UbahPengumuman` ID 28 (`LOLOS` → `GAGAL` → `PENDING`) | Banner hijau `"Pengumuman berhasil diperbarui"` tampil dan badge baris 29 berubah akurat pada setiap transisi | **Pass** | [EV-TC-24-valid-01](../evidence/EV-TC-24-valid-01.png), [EV-TC-24-valid-02](../evidence/EV-TC-24-valid-02.png) |

---

## 3. API Testing — 2 Endpoint AJAX JSON Admin (6 Test Case)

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

## 4. Ringkasan Bug Report & Kesimpulan Akhir
Rekap penuh tersedia di [Bagian 8 — Bug Report](../LAPORAN_TESTING.md#8-bug-report--pic-lintang-nur-hafsari) dan [Bagian 10 — Test Report](../LAPORAN_TESTING.md#10-test-report--kesimpulan--pic-lintang-nur-hafsari):
- **Total Pengujian Tim:** **39 test case** → **37 dijalankan** (**34 Pass**, **3 Fail**), **2 Tidak Dijalankan** (`TC-09`, `TC-11`), dengan **43 file bukti asli** (0 bukti manual, 0 link rusak).
- **Bug Direproduksi:** **3 Major** (`BUG-01`, `BUG-02`, `BUG-03`) + **1 Minor** (`BUG-04`), serta **3 catatan `DUGAAN (belum direproduksi)`** dari pembacaan kode.
- **Keputusan Rilis Objektif:** **BELUM MEMENUHI KRITERIA SIAP RILIS** karena masih ada 3 bug Major terbuka dan UAT belum dilaksanakan pengguna nyata.
