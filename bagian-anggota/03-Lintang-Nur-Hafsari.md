# Bagian 3 — Lintang Nur Hafsari (231011400071)

> **Peran:** Black-Box Alur Admin (Dashboard, Verifikasi & Detail Pendaftar, Kelola Pengumuman), Bug Report, & Test Report Akhir  
> **Laporan Lengkap:** [LAPORAN_TESTING.md](../LAPORAN_TESTING.md) • **Kembali:** [README.md](../README.md)

---

## 1. Ringkasan Capaian

| Kategori | Total | Dijalankan | Pass | Fail | Tidak Dijalankan | Bukti |
|---|---:|---:|---:|---:|---:|---:|
| Black Box Alur Admin (`TC-04`, `TC-22..24`) | 4 | 4 | 4 | 0 | 0 | 7 file |
| **TOTAL BAGIAN LINTANG** | **4** | **4** | **4** | **0** | **0** | **7 file** |

---

## 2. Black-Box Alur Admin (4 Test Case)

| ID | Fitur | Ringkasan Uji (Keyword ISO 29119-5) | Hasil Aktual | Status | Bukti |
|---|---|---|---|---|---|
| **TC-04** | Login & Dashboard Admin | `LoginPengguna` akun admin → cek statistik & tabel | Masuk ke `admin/dashboard.php`, tampil 4 kartu (`29 Total`, `10 Menunggu Verif.`, `11 Diterima`, `6 Ditolak`) dan tabel Pendaftar Terbaru | **Pass** | [EV-TC-04-valid-01](../evidence/EV-TC-04-valid-01.png) |
| **TC-22** | Verifikasi (Positif) | Filter tab `Diterima`, cari `pakgunz`, klik `Terima` saat semua berkas `verified` | Tab `Diterima` tampil 11 baris; aksi `Terima` menampilkan toast hijau sukses & status ID 28 menjadi `Diterima` | **Pass** | [EV-TC-22-valid-01](../evidence/EV-TC-22-valid-01.png), [EV-TC-22-valid-02](../evidence/EV-TC-22-valid-02.png) |
| **TC-23** | Verifikasi (Guard Negatif) | Uji tombol `Terima` & panggilan langsung saat `Foto Siswa = rejected` | Tombol `Terima` terkunci (`disabled`) di UI & panggilan langsung dibalas toast merah `"Berkas pendaftar ini belum sepenuhnya diverifikasi..."` | **Pass** | [EV-TC-23-gagal-01](../evidence/EV-TC-23-gagal-01.png), [EV-TC-23-gagal-02](../evidence/EV-TC-23-gagal-02.png) |
| **TC-24** | Kelola Pengumuman | `UbahPengumuman` ID 28 (`LOLOS` → `GAGAL` → `PENDING`) | Banner hijau `"Pengumuman berhasil diperbarui"` tampil dan badge baris 29 berubah akurat pada setiap transisi | **Pass** | [EV-TC-24-valid-01](../evidence/EV-TC-24-valid-01.png), [EV-TC-24-valid-02](../evidence/EV-TC-24-valid-02.png) |

---

## 3. Ringkasan Bug Report & Kesimpulan Akhir
Rekap penuh tersedia di [Bagian 8 — Bug Report](../LAPORAN_TESTING.md#8-bug-report--pic-lintang-nur-hafsari) dan [Bagian 10 — Test Report](../LAPORAN_TESTING.md#10-test-report--kesimpulan--pic-lintang-nur-hafsari):
- **Total Pengujian Tim:** **50 test case** → **48 dijalankan** (**43 Pass**, **5 Fail**), **2 Tidak Dijalankan** (`TC-09`, `TC-11`), dengan **54 file bukti asli** (0 bukti manual, 0 link rusak).
- **Bug Direproduksi:** **2 Major** (`BUG-01`, `BUG-02`) + **3 Minor** (`BUG-03`, `BUG-04`, `BUG-05`), serta **3 catatan `DUGAAN (belum direproduksi)`** dari pembacaan kode.
- **Keputusan Rilis Objektif:** **BELUM MEMENUHI KRITERIA SIAP RILIS** karena masih ada 2 bug Major terbuka, 3 temuan minor/konfigurasi keamanan, dan UAT belum dilaksanakan pengguna nyata.
