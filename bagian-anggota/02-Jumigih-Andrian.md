# Bagian 2 — Jumigih Andrian (231011401426)

> **Peran:** Black-Box Alur User / Pendaftar (Beranda, Formulir 5 Langkah, Upload Berkas EP/BVA, Pengumuman, Daftar Ulang, Keamanan File) & Koordinator Template UAT  
> **Laporan Lengkap:** [LAPORAN_TESTING.md](../LAPORAN_TESTING.md) • **Kembali:** [README.md](../README.md)

---

## 1. Ringkasan Capaian

| Kategori | Total | Dijalankan | Pass | Fail | Tidak Dijalankan | Bukti |
|---|---:|---:|---:|---:|---:|---:|
| Black Box Alur User (`TC-12..21`, `TC-26`) | 11 | 11 | 9 | 2 | 0 | 13 file |
| Template UAT (5 Skenario Bisnis) | Template | Belum (oleh pengguna nyata) | — | — | — | Kolom hasil kosong |
| **TOTAL BAGIAN JUMIGIH** | **11** | **11** | **9** | **2** | **0** | **13 file** |

---

## 2. Black-Box Alur User / Pendaftar (11 Test Case)

Script eksekusi langsung terhadap situs live Railway: [`scripts/run_blackbox_live.js`](../scripts/run_blackbox_live.js)

| ID | Fitur | Ringkasan Uji (EP / BVA / Keyword) | Hasil Aktual | Status | Bukti |
|---|---|---|---|---|---|
| **TC-12** | Beranda User | `BukaHalaman(user/dashboard.php)` akun ID 28 | Tampil 4 kartu status, progres 4 tahap centang hijau, status `Diterima`, dan notifikasi | **Pass** | [EV-TC-12-valid-01](../evidence/EV-TC-12-valid-01.png) |
| **TC-13** | Formulir (Positif) | Simpan bertahap Langkah 1–4 (`SDLB`) → `step=4` | Berpindah urut `step=1 -> 2 -> 3 -> 4` dengan tombol `Mulai Upload Berkas` | **Pass** | [EV-TC-13-valid-01](../evidence/EV-TC-13-valid-01.png) |
| **TC-14** | Formulir (Negatif) | Field wajib `nama_lengkap` kosong (`""`) & spasi (`"   "`) | Tetap di `step=1`, validasi HTML5 menolak kosong & alert JS menolak input spasi | **Pass** | [EV-TC-14-gagal-01](../evidence/EV-TC-14-gagal-01.png) |
| **TC-15** | Upload Berkas (BVA) | JPG tepat **2.000.000 byte** (`valid_2mb.jpg`) | Terunggah sukses, kartu `Foto Siswa` berubah menjadi `Menunggu Verifikasi` | **Pass** | [EV-TC-15-valid-01](../evidence/EV-TC-15-valid-01.png) |
| **TC-16** | Upload Berkas (BVA) | JPG **2.000.001 byte** (`over_2mb.jpg`, batas + 1) | Muncul dialog Chrome `"Ukuran file maksimal 2MB!"`, tidak ada POST ke server | **Pass** | [EV-TC-16-gagal-01](../evidence/EV-TC-16-gagal-01.png) |
| **TC-17** | Upload Berkas (EP) | Format dilarang `.gif` (`invalid.gif`) | File tidak tersimpan, **TETAPI pesan error tidak tampil di UI** karena `location.reload()` membuang respons `fetch()` (**`BUG-01`**) | **Fail** | [EV-TC-17-gagal-01](../evidence/EV-TC-17-gagal-01.png) |
| **TC-18** | Upload Berkas (State) | Klik kartu berkas sudah `Terverifikasi` (`Akta Kelahiran`) | Muncul dialog Chrome `"Dokumen ini sudah diverifikasi dan tidak dapat diubah."` | **Pass** | [EV-TC-18-gagal-01](../evidence/EV-TC-18-gagal-01.png) |
| **TC-19** | Pengumuman & Daftar Ulang | Status `LOLOS` → cek Pengumuman & buka Daftar Ulang | Tampil `"Selamat, Anda Diterima!"` + catatan, halaman Daftar Ulang tampil lengkap (data siswa, berkas, biaya) | **Pass** | [EV-TC-19-valid-01](../evidence/EV-TC-19-valid-01.png), [EV-TC-19-valid-02](../evidence/EV-TC-19-valid-02.png) |
| **TC-20** | Daftar Ulang (Guard) | Akses langsung `user/daftar-ulang.php` saat `GAGAL` | Server merespons `HTTP 302` redirect ke `user/pengumuman.php` (`"Mohon Maaf"`) | **Pass** | [EV-TC-20-gagal-01](../evidence/EV-TC-20-gagal-01.png) |
| **TC-21** | Pengumuman (Tidak Lolos) | Buka `user/pengumuman.php` setelah diperbarui di `admin/pengumuman.php` *(verifikasi tolak langsung kirim API email)* | Halaman tampil **`"Mohon Maaf — Anda belum lolos seleksi PPDB tahun ini"`** sesuai alur sistem | **Pass** | [EV-TC-21-gagal-01](../evidence/EV-TC-21-gagal-01.png) |
| **TC-26** | Keamanan Berkas | Akses URL `assets/uploads/28_foto_siswa_*.jpg` tanpa login | Server mengembalikan **`HTTP/2 200`** (`image/jpeg`, 2.000.000 byte) tanpa autentikasi (**`BUG-02`**) | **Fail** | [EV-TC-26-gagal-01](../evidence/EV-TC-26-gagal-01.txt), [EV-TC-26-gagal-02](../evidence/EV-TC-26-gagal-02.png) |

---

## 3. Temuan Bug Major yang Berhasil Direproduksi di Alur User
Seluruh 2 bug **Major** dalam laporan berasal dari pengujian alur User dan telah diverifikasi langsung:
1. **`BUG-01` (Major — `TC-17`):** `uploadFile()` di `user/upload-berkas.php:1439-1445` membuang respons `fetch()` lalu langsung `location.reload()`, sehingga pesan error format `.gif` tidak muncul di layar.
2. **`BUG-02` (Major — `TC-26`):** File unggahan pribadi pendaftar di `assets/uploads/` bisa diakses langsung (`HTTP 200`) dari browser incognito / `curl` tanpa login.

---

## 4. Dokumen UAT (User Acceptance Testing)
Sesuai aturan kejujuran QA, UAT harus dilakukan oleh pengguna nyata (calon orang tua/wali dan petugas PPDB SLB Sana Dharma), sehingga kolom hasil dan tanda tangan dibiarkan kosong di [Bagian 9 — User Acceptance Testing (UAT)](../LAPORAN_TESTING.md#9-user-acceptance-testing-uat--koordinator-jumigih-andrian) yang kini mencakup tujuan, kriteria penerimaan, daftar peserta, skenario lengkap Wali Murid (`UAT-U01..06` termasuk aksesibilitas SLB), skenario Admin (`UAT-A01..04`), dan Berita Acara Persetujuan UAT.
