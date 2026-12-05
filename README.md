# Pengujian Perangkat Lunak — PPDB SLB Sana Dharma (Kelompok 5)

Repository resmi dokumentasi, skrip uji, dan bukti eksekusi  aplikasi **PPDB SLB Sana Dharma** (`https://ppdb-slbsanadharma.up.railway.app/ppdb-slb/`) untuk mata kuliah **Testing dan QA Perangkat Lunak** — Teknik Informatika, Universitas Pamulang, mengacu pada **ISO/IEC/IEEE 29119-5:2024 (*Keyword-Driven Testing*)**.

> **Portal Web Laporan (GitHub Pages):** [`https://masgun01.github.io/Kelompok5-TestingQa/`](https://masgun01.github.io/Kelompok5-TestingQa/)
> **Laporan Lengkap 10 Bagian:** [LAPORAN_TESTING.md](LAPORAN_TESTING.md)

---

## Ringkasan Eksekusi Nyata

| Kategori | Total | Dijalankan | Pass | Fail | Tidak Dijalankan | Bukti Asli |
|---|---:|---:|---:|---:|---:|---:|
| Black Box (`TC-01` s/d `TC-26`) | 26 | 24 | 22 | 2 | 2 | 29 file |
| White Box Basis Path (`WB-01` s/d `WB-03`) | 3 | 3 | 3 | 0 | 0 | 3 file |
| Automation Playwright (`AT-01` s/d `AT-04`) | 4 | 4 | 4 | 0 | 0 | 5 file |
| API AJAX JSON (`API-01` s/d `API-06`) | 6 | 6 | 6 | 0 | 0 | 6 file |
| Performance Light Load (`PF-01` s/d `PF-03`) | 3 | 3 | 3 | 0 | 0 | 3 file |
| **TOTAL** | **42** | **40** | **38** | **2** | **2** | **46 file** |

- **Bug Direproduksi:** **3 bug** (**2 Major**: `BUG-01`, `BUG-02`; **1 Minor**: `BUG-03`) + 3 temuan `DUGAAN (belum direproduksi)`.

---

## Pembagian Kerja Per Anggota (1 Klik per Orang)

| Anggota | NIM | Fokus Pekerjaan | Jumlah TC | Bukti | Halaman Khusus |
|---|---|---|---:|---:|---|
| **Gunawan Wibisono** | 231011400057 | Test Plan, ISO 29119-5, Autentikasi & Otorisasi (`TC-01..03`, `05..11`, `25`), White-Box (`WB-01..03`), Automation Playwright (`AT-01..04`), API AJAX JSON (`API-01..06`), Performance (`PF-01..03`), Konsultasi QA | 27 | 26 | [01-Gunawan-Wibisono.md](bagian-anggota/01-Gunawan-Wibisono.md) |
| **Jumigih Andrian** | 231011401426 | Alur User/Pendaftar (`TC-12..21`, `TC-26`: Beranda, Formulir, Upload Berkas EP/BVA, Pengumuman, Daftar Ulang, Keamanan File), Template UAT | 11 | 13 | [02-Jumigih-Andrian.md](bagian-anggota/02-Jumigih-Andrian.md) |
| **Lintang Nur Hafsari** | 231011400071 | Alur Admin (`TC-04`, `TC-22..24`: Dashboard, Verifikasi, Kelola Pengumuman), Bug Report, Test Report | 4 | 7 | [03-Lintang-Nur-Hafsari.md](bagian-anggota/03-Lintang-Nur-Hafsari.md) |

---

## Struktur Repository (Ringkas & Terpusat)

```text
Kelompok5-TestingQa/

├── LAPORAN_TESTING.md          # Laporan utama 10 bagian (UNPAM + ISO 29119-5)
├── README.md                   # Panduan singkat & navigasi cepat
├── bagian-anggota/             # Ringkasan khusus per anggota (3 file)
│   ├── 01-Gunawan-Wibisono.md
│   ├── 02-Jumigih-Andrian.md
│   └── 03-Lintang-Nur-Hafsari.md
├── evidence/                   # 46 bukti asli terpusat (EV-[ID]-[valid|gagal]-[no].[ext])
├── scripts/                    # Skrip uji asli (tanpa kredensial hardcoded)
│   ├── test_whitebox.php       # White-Box Basis Path (PHP CLI)
│   ├── test_api.sh             # API AJAX JSON Testing (curl)
│   ├── test_performance.js     # Performance Light Load Testing (Node.js)
│   ├── run_blackbox_live.js    # Skrip eksekusi Black-Box Live
│   └── automation/             # Playwright Keyword-Driven (ISO 29119-5)
│       ├── keywords.js
│       ├── playwright.config.js
│       ├── package.json
│       └── tests/login.spec.js
└── referensi/                  # Standar ISO/IEC/IEEE 29119-5:2024 & Dokumen Konsultasi QA
    ├── 29119-5-2024.pdf
    └── Konsultasi_Testing_Ahli_QA_Kelompok5.docx
```

---

## Cara Menjalankan Ulang Pengujian

### 1. White-Box Basis Path (PHP CLI)
```bash
php scripts/test_whitebox.php
```

### 2. Automation Testing Playwright (Keyword-Driven ISO 29119-5)
```bash
cd scripts/automation
npm install
npx playwright install chromium
export TEST_USER_EMAIL="pakgunz01@gmail.com"
export TEST_USER_PASSWORD="ISI_PASSWORD_UJI"
npx playwright test
```

### 3. API Testing AJAX JSON (`curl`)
```bash
export ADMIN_EMAIL="superadmin@ppdbslb.sch.id"
export ADMIN_PASSWORD="ISI_PASSWORD_ADMIN"
bash scripts/test_api.sh
```

### 4. Performance Testing — Light Load (Node.js)
```bash
node scripts/test_performance.js
```



