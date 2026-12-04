<?php
/**
 * White-box Testing (Basis Path) untuk fungsi fmtTglSingkat($tgl)
 * Sumber asli: ppdb-slb/admin/detail-pendaftar.php baris 275-279
 */
date_default_timezone_set('Asia/Jakarta');

$srcFile = __DIR__ . '/../src/ppdbslbsanadharma-main/ppdb-slb/admin/detail-pendaftar.php';
if (file_exists($srcFile)) {
    $lines = file($srcFile);
    $funcCode = implode('', array_slice($lines, 274, 5));
    eval($funcCode);
    $loadMode = 'Extracted directly from source file (lines 275-279)';
} else {
    // Salinan verbatim baris 275-279 admin/detail-pendaftar.php saat dijalankan standalone dari repo QA
    function fmtTglSingkat($tgl) {
        if (empty($tgl)) return '-';
        $t = strtotime($tgl);
        return $t ? date('d/m/Y', $t) : '-';
    }
    $loadMode = 'Standalone verbatim copy of admin/detail-pendaftar.php (lines 275-279)';
}

$evDir = __DIR__ . '/../evidence';
if (!is_dir($evDir)) mkdir($evDir, 0777, true);

$cases = [
    [
        'id' => 'WB-01',
        'path' => 'N1 -> N3 -> N4 -> N6 (input tidak kosong, strtotime valid)',
        'input' => '2009-06-20',
        'expected' => '20/06/2009',
        'ev_file' => 'EV-WB-01-valid-01.txt',
    ],
    [
        'id' => 'WB-02',
        'path' => 'N1 -> N2 -> N6 (input kosong / empty)',
        'input' => '',
        'expected' => '-',
        'ev_file' => 'EV-WB-02-gagal-01.txt',
    ],
    [
        'id' => 'WB-03',
        'path' => 'N1 -> N3 -> N5 -> N6 (input tidak kosong, strtotime false)',
        'input' => 'bukan-tanggal',
        'expected' => '-',
        'ev_file' => 'EV-WB-03-gagal-01.txt',
    ],
];

$pass = 0;
foreach ($cases as $c) {
    $actual = fmtTglSingkat($c['input']);
    $status = ($actual === $c['expected']) ? 'PASS' : 'FAIL';
    if ($status === 'PASS') $pass++;
    $out  = "=== WHITE-BOX BASIS PATH EXECUTION ===\n";
    $out .= "Timestamp : " . date('Y-m-d H:i:s T') . "\n";
    $out .= "PHP CLI   : " . PHP_VERSION . "\n";
    $out .= "Source    : ppdb-slb/admin/detail-pendaftar.php (lines 275-279)\n";
    $out .= "Mode      : {$loadMode}\n";
    $out .= "Function  : fmtTglSingkat(\$tgl)\n";
    $out .= "Test ID   : {$c['id']}\n";
    $out .= "Path      : {$c['path']}\n";
    $out .= "Input     : " . var_export($c['input'], true) . "\n";
    $out .= "Expected  : " . var_export($c['expected'], true) . "\n";
    $out .= "Actual    : " . var_export($actual, true) . "\n";
    $out .= "Status    : {$status}\n";
    file_put_contents($evDir . '/' . $c['ev_file'], $out);
    echo "{$c['id']} | input=" . var_export($c['input'], true) . " | expected={$c['expected']} | actual={$actual} | {$status}\n";
}
echo "RINGKASAN WHITE-BOX: {$pass}/" . count($cases) . " PASS\n";
