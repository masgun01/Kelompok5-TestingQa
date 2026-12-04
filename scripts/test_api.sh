#!/usr/bin/env bash
set -euo pipefail

BASE="${BASE_URL:-https://ppdb-slbsanadharma.up.railway.app/ppdb-slb}"
TARGET_ID="${TEST_TARGET_ID:-28}"
EV_DIR="$(cd "$(dirname "$0")/.." && pwd)/evidence"
COOKIE_JAR="$(mktemp)"
trap 'rm -f "$COOKIE_JAR"' EXIT

mkdir -p "$EV_DIR"

if [[ -z "${ADMIN_EMAIL:-}" || -z "${ADMIN_PASSWORD:-}" ]]; then
  echo "Harap set environment variable ADMIN_EMAIL dan ADMIN_PASSWORD terlebih dahulu." >&2
  exit 1
fi

echo "=== API-04: POST detail-pendaftar tanpa login (harus redirect 302) ==="
curl -sS -D - -o /dev/null -X POST \
  -H "X-Requested-With: XMLHttpRequest" \
  -d "ajax_verifikasi_dokumen=1&file_field=foto_siswa&status=verified" \
  "$BASE/admin/detail-pendaftar.php?id=$TARGET_ID" \
  | grep -iE '^(HTTP/|location:|content-type:)' | tee "$EV_DIR/EV-API-04-gagal-01.txt"

echo "=== Login Admin untuk mendapatkan cookie sesi ==="
curl -sS -c "$COOKIE_JAR" -b "$COOKIE_JAR" -o /dev/null -w "Login HTTP: %{http_code}\n" \
  -X POST --data-urlencode "email=$ADMIN_EMAIL" --data-urlencode "password=$ADMIN_PASSWORD" \
  "$BASE/auth/login.php"

echo "=== API-02: POST detail-pendaftar parameter tidak valid ==="
CODE_02=$(curl -sS -b "$COOKIE_JAR" -o "$EV_DIR/EV-API-02-gagal-01.json" -w "%{http_code}" \
  -X POST -H "X-Requested-With: XMLHttpRequest" \
  -d "ajax_verifikasi_dokumen=1&file_field=invalid_field&status=invalid_status" \
  "$BASE/admin/detail-pendaftar.php?id=$TARGET_ID")
echo "HTTP $CODE_02 -> $(cat "$EV_DIR/EV-API-02-gagal-01.json")"

echo "=== API-03: POST detail-pendaftar status=rejected dengan catatan kosong ==="
CODE_03=$(curl -sS -b "$COOKIE_JAR" -o "$EV_DIR/EV-API-03-gagal-01.json" -w "%{http_code}" \
  -X POST -H "X-Requested-With: XMLHttpRequest" \
  -d "ajax_verifikasi_dokumen=1&file_field=foto_siswa&status=rejected&catatan=" \
  "$BASE/admin/detail-pendaftar.php?id=$TARGET_ID")
echo "HTTP $CODE_03 -> $(cat "$EV_DIR/EV-API-03-gagal-01.json")"

echo "=== Setup sementara: ubah foto_siswa -> pending untuk menguji guard Terima (API-05) ==="
curl -sS -b "$COOKIE_JAR" -o /dev/null -X POST -H "X-Requested-With: XMLHttpRequest" \
  -d "ajax_verifikasi_dokumen=1&file_field=foto_siswa&status=pending&catatan=" \
  "$BASE/admin/detail-pendaftar.php?id=$TARGET_ID"

echo "=== API-05: GET verifikasi?action=terima saat berkas belum semua verified ==="
CODE_05=$(curl -sS -b "$COOKIE_JAR" -o "$EV_DIR/EV-API-05-gagal-01.json" -w "%{http_code}" \
  -H "X-Requested-With: XMLHttpRequest" \
  "$BASE/admin/verifikasi.php?action=terima&id=$TARGET_ID")
echo "HTTP $CODE_05 -> $(cat "$EV_DIR/EV-API-05-gagal-01.json")"

echo "=== API-01: POST detail-pendaftar valid (foto_siswa -> verified) ==="
CODE_01=$(curl -sS -b "$COOKIE_JAR" -o "$EV_DIR/EV-API-01-valid-01.json" -w "%{http_code}" \
  -X POST -H "X-Requested-With: XMLHttpRequest" \
  -d "ajax_verifikasi_dokumen=1&file_field=foto_siswa&status=verified&catatan=" \
  "$BASE/admin/detail-pendaftar.php?id=$TARGET_ID")
echo "HTTP $CODE_01 -> $(cat "$EV_DIR/EV-API-01-valid-01.json")"

echo "=== API-06: GET verifikasi?action=terima setelah seluruh berkas verified ==="
CODE_06=$(curl -sS -b "$COOKIE_JAR" -o "$EV_DIR/EV-API-06-valid-01.json" -w "%{http_code}" \
  -H "X-Requested-With: XMLHttpRequest" \
  "$BASE/admin/verifikasi.php?action=terima&id=$TARGET_ID")
echo "HTTP $CODE_06 -> $(cat "$EV_DIR/EV-API-06-valid-01.json")"

echo "SELESAI API TESTING (6/6)."
