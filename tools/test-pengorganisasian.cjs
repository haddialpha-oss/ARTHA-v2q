'use strict';
/* Unit test mesin distribusi JP Pengorganisasian (tanpa dependensi eksternal).
 * Jalankan: node tools/test-pengorganisasian.js
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, '08_pengorganisasian.html'), 'utf8');
const match = html.match(/<script[^>]*>([\s\S]*?)<\/script>/);
if (!match) throw new Error('Script Pengorganisasian tidak ditemukan.');

const storage = {};
const sandbox = {
  console,
  setTimeout: function () { return 0; },
  clearTimeout: function () {},
  localStorage: {
    getItem: function (k) { return Object.prototype.hasOwnProperty.call(storage, k) ? storage[k] : null; },
    setItem: function (k, v) { storage[k] = String(v); },
    removeItem: function (k) { delete storage[k]; }
  },
  document: {
    addEventListener: function () {},
    querySelector: function () { return null; },
    getElementById: function () { return null; }
  },
  window: { addEventListener: function () {} },
  confirmDialog: function () { return Promise.resolve(true); },
  toast: function () {},
  esc: function (s) { return String(s == null ? '' : s); },
  el: function () { return null; }
};
sandbox.window.localStorage = sandbox.localStorage;
const ctx = vm.createContext(sandbox);
vm.runInContext(match[1], ctx, { filename: '08_pengorganisasian.html' });

function setOrgData(data) {
  vm.runInContext('orgData = ' + JSON.stringify(data) + ';', ctx);
}
function fn(name) {
  const f = ctx[name];
  if (typeof f !== 'function') throw new Error('Fungsi tidak ditemukan: ' + name);
  return f;
}

let passed = 0;
let failed = 0;
function test(name, body) {
  try {
    body();
    passed++;
    console.log('PASS ' + name);
  } catch (e) {
    failed++;
    console.error('FAIL ' + name + ': ' + (e && e.message ? e.message : e));
  }
}
function assert(cond, msg) {
  if (!cond) throw new Error(msg || 'assert gagal');
}
function eq(actual, expected, msg) {
  if (actual !== expected) throw new Error((msg || 'nilai tidak sama') + ': dapat ' + JSON.stringify(actual) + ', harus ' + JSON.stringify(expected));
}
function deepEq(actual, expected, msg) {
  const a = JSON.stringify(actual);
  const b = JSON.stringify(expected);
  if (a !== b) throw new Error((msg || 'nilai tidak sama') + ': dapat ' + a + ', harus ' + b);
}
function sum(arr) {
  return (arr || []).reduce(function (a, b) { return a + (Number(b) || 0); }, 0);
}

const clampInt = fn('orgClampInt_');
const normalizeTA = fn('orgNormalizeTA_');
const metaSLB = fn('getSLBMetaByTingkat');
const matchRombel = fn('orgMatchKurikulerByRombel_');
const buildInitial = fn('buildInitialMatrixForRombel');
const allocate = fn('orgAllocateProportional_');
const distribute = fn('orgDistributeRows_');
const summarize = fn('orgSummarizeRows_');
const normalizeRows = fn('orgNormalizeLoadedRows_');
const normalizeEkskul = fn('orgNormalizeEkskulLoaded_');
const healMatrix = fn('orgHealMatrixRows_');
const healEkskul = fn('orgHealEkskulRows_');

test('normalisasi Tahun Ajaran', function () {
  eq(normalizeTA('2026/2027'), '2026/2027');
  eq(normalizeTA('2026-2027'), '2026/2027');
  eq(normalizeTA('2026/27'), '2026/2027');
  eq(normalizeTA('2026/2028'), '');
});

test('clamp integer aman untuk nilai kosong/rusak', function () {
  eq(clampInt('4', 1, 20, 20), 4);
  eq(clampInt('abc', 1, 20, 16), 16);
  eq(clampInt(99, 1, 20, 20), 20);
  eq(clampInt(-5, 1, 20, 20), 1);
});

test('metadata jenjang, tingkat, dan pola SLB', function () {
  const sma = metaSLB('Sekolah Reguler', 'X');
  eq(sma.jenjangSLB, 'SMA');
  eq(sma.isSLB, false);
  eq(sma.menitPerJP, 45);
  eq(sma.mingguSem1, 20);
  eq(sma.mingguSem2, 16);
  eq(sma.intraSem1, 20);
  eq(sma.intraSem2, 16);

  const smaAkhir = metaSLB('Sekolah Reguler', 'XII');
  eq(smaAkhir.isKelasAkhir, true);
  eq(smaAkhir.mingguSem2, 12);
  eq(smaAkhir.intraSem2, 12);

  const smalb = metaSLB('Sekolah Luar Biasa', 'X');
  eq(smalb.jenjangSLB, 'SMALB');
  eq(smalb.isSLB, true);
  eq(smalb.menitPerJP, 40);
  eq(smalb.mingguSem1, 20);
  eq(smalb.mingguSem2, 16);
  eq(smalb.intraSem1, 15);
  eq(smalb.intraSem2, 12);

  const smalbAkhir = metaSLB('Sekolah Luar Biasa', 'XII');
  eq(smalbAkhir.mingguSem2, 12);
  eq(smalbAkhir.intraSem2, 9);

  const sdlb = metaSLB('SLB', 'IV');
  eq(sdlb.jenjangSLB, 'SDLB');
  eq(sdlb.isSLB, true);
  eq(sdlb.menitPerJP, 30);
  eq(sdlb.isTingkatAtas, false);
  eq(sdlb.mingguSem1, 20);
  eq(sdlb.mingguSem2, 16);
  eq(sdlb.intraSem1, 20);
  eq(sdlb.intraSem2, 16);

  const smp = metaSLB('', 'VIII');
  eq(smp.jenjangSLB, 'SMP');
  eq(smp.menitPerJP, 40);
  eq(smp.mingguSem2, 16);
  eq(metaSLB('', 'IX').mingguSem2, 12);
});

test('pemetaan fase, tingkat, jenis, dan Rombel Terkait', function () {
  const rm = { id: 'RM-X1', namaKelas: 'X IPA 1', fase: 'E', tingkat: 'X', jenisSekolah: 'Sekolah Luar Biasa' };
  const base = { id: 'K1', jenis: 'Intrakurikuler', fase: 'E', tingkat: 'X', rombelTerkait: '' };
  eq(matchRombel(base, rm), true, 'mapel fase/tingkat cocok');
  eq(matchRombel(Object.assign({}, base, { fase: 'F' }), rm), false, 'fase beda ditolak');
  eq(matchRombel(Object.assign({}, base, { tingkat: 'XI' }), rm), false, 'tingkat beda ditolak');
  eq(matchRombel(Object.assign({}, base, { tingkat: '' }), rm), true, 'mapel tanpa tingkat ikut fase cocok');
  eq(matchRombel(Object.assign({}, base, { fase: '' }), rm), true, 'mapel tanpa fase/tingkat diterima');
  eq(matchRombel(Object.assign({}, base, { jenis: 'Kokurikuler' }), rm), true, 'kokurikuler ikut intrakurikuler');
  eq(matchRombel(Object.assign({}, base, { jenis: 'Ekstrakurikuler' }), rm), false, 'ekskul bukan baris matriks');
  eq(matchRombel(Object.assign({}, base, { rombelTerkait: 'X IPA 1, XI IPA 1' }), rm), true, 'daftar Rombel Terkait cocok nama');
  eq(matchRombel(Object.assign({}, base, { rombelTerkait: 'RM-X1' }), rm), true, 'Rombel Terkait cocok ID');
  eq(matchRombel(Object.assign({}, base, { rombelTerkait: 'XI IPA 2' }), rm), false, 'Rombel Terkait lain ditolak');
  eq(matchRombel(Object.assign({}, base, { rombelTerkait: 'X IPA 10' }), rm), false, 'Rombel Terkait harus eksak');
});

test('buildInitialMatrixForRombel: filter rombel, urutan koku terakhir, ekskul dedupe', function () {
  const rm = { id: 'RM-X1', namaKelas: 'X IPA 1', fase: 'E', tingkat: 'X' };
  const src = {
    kurikulerItems: [
      { id: 'I1', jenis: 'Intrakurikuler', fase: 'E', tingkat: 'X', rombelTerkait: '', namaKurikuler: 'Matematika', kode: 'MAT', alokasiIntra: 40, alokasiKoku: 0 },
      { id: 'I2', jenis: 'Intrakurikuler', fase: 'F', tingkat: 'XI', rombelTerkait: '', namaKurikuler: 'Fisika XI', kode: 'FIS', alokasiIntra: 30 },
      { id: 'I3', jenis: 'Intrakurikuler', fase: 'E', tingkat: 'X', rombelTerkait: 'XI IPA 2', namaKurikuler: 'Kimia Lain', kode: 'KIM', alokasiIntra: 20 },
      { id: 'I4', jenis: 'Intrakurikuler', fase: 'E', tingkat: '', rombelTerkait: '', namaKurikuler: 'Sejarah', kode: 'SEJ', alokasiIntra: 24 },
      { id: 'K1', jenis: 'Kokurikuler', fase: 'E', tingkat: 'X', rombelTerkait: '', namaKurikuler: 'Projek P5', kode: 'P5', alokasiKoku: 12 },
      { id: 'E1', jenis: 'Ekstrakurikuler', fase: 'E', tingkat: 'X', rombelTerkait: '', namaKurikuler: 'Pramuka', kode: 'PRM', guruMapel: 'Bu A' },
      { id: 'E1', jenis: 'Ekstrakurikuler', fase: 'E', tingkat: 'X', rombelTerkait: '', namaKurikuler: 'Pramuka Duplikat', kode: 'PRM' },
      { id: 'E2', jenis: 'Ekstrakurikuler', fase: 'E', tingkat: 'X', rombelTerkait: 'XI IPA 2', namaKurikuler: 'PMR Lain', kode: 'PMR' }
    ]
  };
  const out = buildInitial(rm, src);
  eq(out.rows.length, 3, '2 intra + 1 koku');
  eq(out.rows.map(function (r) { return r.nama; }).join(','), 'Matematika,Sejarah,Projek P5', 'urutan: intra lalu koku');
  eq(out.rows[0].jpIntraTahun, 40);
  eq(out.rows[2].jenis, 'Kokurikuler');
  eq(out.rows[2].jpKoTahun, 12);
  eq(out.ekskuls.length, 1, 'ekskul duplikat dan milik rombel lain dibuang');
  eq(out.ekskuls[0].kurikulerId, 'E1');
  eq(out.ekskuls[0].pembina, 'Bu A');
});

test('orgAllocateProportional_ menjumlah tepat dan menghormati bobot', function () {
  deepEq(allocate(10, [1, 1, 1]), [4, 3, 3]);
  deepEq(allocate(8, [3, 1]), [6, 2]);
  deepEq(allocate(5, [0, 0]), [3, 2]);
  deepEq(allocate(0, [1, 2]), [0, 0]);
  deepEq(allocate(7, []), []);
});

test('distribusi intra reguler menjumlah tepat dan tidak memutasi input', function () {
  const meta = metaSLB('', 'X');
  const source = [
    { kurikulerId: 'A', jenis: 'Intrakurikuler', nama: 'A', jpIntraTahun: 40, jpKoTahun: 0, w1: Array(20).fill(0), w2: Array(20).fill(0) },
    { kurikulerId: 'B', jenis: 'Intrakurikuler', nama: 'B', jpIntraTahun: 20, jpKoTahun: 0, w1: Array(20).fill(0), w2: Array(20).fill(0) }
  ];
  const res = distribute(source, { meta: meta, m1: 20, m2: 16, i1: 20, i2: 16, kelMap: {} });
  const a = res.rows.find(function (r) { return r.kurikulerId === 'A'; });
  const b = res.rows.find(function (r) { return r.kurikulerId === 'B'; });
  eq(sum(a.w1) + sum(a.w2), 40, 'total minggu A harus sama dengan JP tahunan');
  eq(sum(b.w1) + sum(b.w2), 20, 'total minggu B harus sama dengan JP tahunan');
  deepEq(a.w1.slice(0, 4), [2, 2, 2, 2]);
  eq(a.w1[4], 1);
  eq(a.w2[15], 1);
  eq(sum(b.w1), 20);
  eq(sum(b.w2), 0);
  eq(res.grandIntra, 60);
  eq(res.targetPerMinggu, 2);
  eq(res.underMin, 2);
  eq(res.col1[0], 3);
  eq(res.col1[4], 2);
  eq(sum(source[0].w1), 0, 'sumber tidak boleh termutasi');
});

test('distribusi koku menyebar ke minggu dengan kekurangan dan total tepat', function () {
  const meta = metaSLB('', 'X');
  const source = [
    { kurikulerId: 'A', jenis: 'Intrakurikuler', nama: 'A', jpIntraTahun: 36, jpKoTahun: 0, w1: [], w2: [] },
    { kurikulerId: 'K', jenis: 'Kokurikuler', nama: 'Koku', jpIntraTahun: 0, jpKoTahun: 12, w1: [], w2: [] }
  ];
  const res = distribute(source, { meta: meta, m1: 20, m2: 16, i1: 20, i2: 16, kelMap: {} });
  const k = res.rows.find(function (r) { return r.kurikulerId === 'K'; });
  eq(sum(k.w1) + sum(k.w2), 12, 'total koku harus 12 JP');
  eq(res.grandKo, 12);
  eq(res.targetPerMinggu, 1);
  for (let w = 0; w < 20; w++) assert(k.w1[w] <= 1 && k.w2[w] <= 1, 'satu minggu menerima maksimal 1 JP koku');
  eq(k.w1.concat(k.w2).filter(function (v) { return v > 0; }).length, 12, 'koku tersebar ke 12 minggu');
});

test('kelompok paralel dihitung sekali dan anggota mengikuti sel representatif', function () {
  const meta = metaSLB('', 'X');
  const source = [
    { kurikulerId: 'P1', jenis: 'Intrakurikuler', nama: 'P1', jpIntraTahun: 40, jpKoTahun: 0, w1: [], w2: [] },
    { kurikulerId: 'P2', jenis: 'Intrakurikuler', nama: 'P2', jpIntraTahun: 99, jpKoTahun: 0, w1: [], w2: [] }
  ];
  const res = distribute(source, {
    meta: meta, m1: 20, m2: 16, i1: 20, i2: 16,
    kelMap: { P1: 'KEL-P', P2: 'KEL-P' }
  });
  const p1 = res.rows.find(function (r) { return r.kurikulerId === 'P1'; });
  const p2 = res.rows.find(function (r) { return r.kurikulerId === 'P2'; });
  eq(res.grandIntra, 40, 'JP kelompok paralel dihitung sekali dari representatif');
  eq(res.underMin, 1, 'underMin dihitung per kelompok');
  equalArrays(p1.w1, p2.w1, 'w1 anggota paralel');
  equalArrays(p1.w2, p2.w2, 'w2 anggota paralel');
  eq(sum(p2.w1) + sum(p2.w2), 40, 'anggota menerima sebaran representatif');
});

function equalArrays(a, b, msg) {
  if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((msg || 'array beda') + ': ' + JSON.stringify(a) + ' vs ' + JSON.stringify(b));
}

test('pola SLB tingkat atas: intra memakai minggu intra, kelompok penuh memakai semua minggu', function () {
  const meta = metaSLB('Sekolah Luar Biasa', 'X');
  const source = [
    { kurikulerId: 'M', jenis: 'Intrakurikuler', nama: 'Matematika', jpIntraTahun: 30, jpKoTahun: 0, w1: [], w2: [] },
    { kurikulerId: 'KET', jenis: 'Intrakurikuler', nama: 'Keterampilan Khusus', jpIntraTahun: 32, jpKoTahun: 0, w1: [], w2: [] }
  ];
  const res = distribute(source, { meta: meta, m1: 20, m2: 12, i1: 15, i2: 9, kelMap: {} });
  const m = res.rows.find(function (r) { return r.kurikulerId === 'M'; });
  const ket = res.rows.find(function (r) { return r.kurikulerId === 'KET'; });
  eq(sum(m.w1), 21, 'semester 1 hanya 15 minggu intra');
  eq(sum(m.w2), 9, 'semester 2 hanya 9 minggu intra');
  eq(sum(m.w1) + sum(m.w2), 30);
  eq(sum(m.w1.slice(15)), 0, 'minggu intra sem 1 setelah batas harus nol');
  eq(sum(m.w2.slice(9)), 0, 'minggu intra sem 2 setelah batas harus nol');
  eq(m.w1[0], 2, 'sisa pembagian diletakkan di minggu awal');
  eq(sum(ket.w1), 20, 'kelompok penuh memakai 20 minggu');

  eq(sum(ket.w2), 12, 'kelompok penuh memakai 12 minggu');
  eq(sum(ket.w1) + sum(ket.w2), 32);
  assert(res.underMin >= 1, 'underMin terdeteksi untuk alokasi di bawah 2 JP/minggu');
});

test('jumlah minggu mengikuti parameter m1/m2', function () {
  const meta = metaSLB('', 'XI');
  const source = [
    { kurikulerId: 'A', jenis: 'Intrakurikuler', nama: 'A', jpIntraTahun: 18, jpKoTahun: 0, w1: [], w2: [] }
  ];
  const res = distribute(source, { meta: meta, m1: 10, m2: 8, i1: 10, i2: 8, kelMap: {} });
  const a = res.rows[0];
  eq(sum(a.w1), 10);
  eq(sum(a.w2), 8);
  eq(sum(a.w1.slice(10)), 0);
  eq(sum(a.w2.slice(8)), 0);
  eq(res.col2[7], 1);
  eq(res.col2[8], 0);
});

test('ringkasan menghitung kelompok paralel sekali', function () {
  const meta = metaSLB('', 'X');
  const source = [
    { kurikulerId: 'P1', jenis: 'Intrakurikuler', nama: 'P1', jpIntraTahun: 36, jpKoTahun: 0, w1: [], w2: [] },
    { kurikulerId: 'P2', jenis: 'Intrakurikuler', nama: 'P2', jpIntraTahun: 99, jpKoTahun: 0, w1: [], w2: [] }
  ];
  const dist = distribute(source, { meta: meta, m1: 20, m2: 16, i1: 20, i2: 16, kelMap: { P1: 'G', P2: 'G' } });
  const sumry = summarize(dist.rows, { P1: 'G', P2: 'G' }, 20, 16);
  eq(sumry.grandIntra, 36);
  eq(sumry.grandKo, 0);
  eq(sumry.col1[0], 1);
  eq(sum(sumry.col1) + sum(sumry.col2), 36);
});

test('fallback JSON rusak: array minggu/baris tetap aman', function () {
  const rows = normalizeRows([null, 5, [], { kurikulerId: 'A', nama: 'A', w1: 'rusak', w2: { a: 1 } }]);
  eq(rows.length, 1);
  eq(rows[0].w1.length, 20);
  eq(rows[0].w2.length, 20);
  eq(sum(rows[0].w1), 0);
  eq(normalizeEkskul('rusak').length, 0);
  eq(normalizeEkskul([null, 1, { kurikulerId: 'E', nama: 'Pramuka' }]).length, 1);
});

test('auto-heal matriks dari Data Kurikuler dan ekskul master', function () {
  setOrgData({
    kurikulerItems: [
      { id: 'M1', jenis: 'Intrakurikuler', namaKurikuler: 'Matematika Baru', kode: 'MAT', alokasiIntra: 40, alokasiKoku: 0 },
      { id: 'E1', jenis: 'Ekstrakurikuler', namaKurikuler: 'Pramuka', kode: 'PRM', guruMapel: 'Bu A' },
      { id: 'E2', jenis: 'Ekstrakurikuler', namaKurikuler: 'PMR', kode: 'PMR', guruMapel: 'Pak B' }
    ]
  });
  const mh = healMatrix([
    { kurikulerId: 'M1', jenis: 'Intrakurikuler', nama: 'Matematika Lama', kode: 'OLD', jpIntraTahun: 10, jpKoTahun: 0, w1: [], w2: [] },
    { kurikulerId: '', jenis: 'Intrakurikuler', nama: 'Matematika Baru', kode: '', jpIntraTahun: 10, jpKoTahun: 0, w1: [], w2: [] }
  ]);
  eq(mh.changed, true);
  eq(mh.rows[0].nama, 'Matematika Baru');
  eq(mh.rows[0].kode, 'MAT');
  eq(mh.rows[0].jpIntraTahun, 40);
  eq(mh.rows[1].kurikulerId, 'M1', 'baris lama tanpa ID dipulihkan dari nama');

  const eh = healEkskul([
    { kurikulerId: 'E1', nama: 'Pramuka Lama', kode: 'X', pembina: '', jadwal: '', catatan: '' },
    { kurikulerId: 'E1', nama: 'Pramuka', kode: 'PRM', pembina: '', jadwal: '', catatan: '' },
    { kurikulerId: '', nama: 'PMR', kode: '', pembina: '', jadwal: '', catatan: '' },
    { kurikulerId: 'OLD', nama: 'Ekskul Lama', kode: 'EL', pembina: '', jadwal: '', catatan: '' },
    { kurikulerId: '', nama: 'Ekskul Lama', kode: '', pembina: '', jadwal: '', catatan: '' },
    { kurikulerId: '', nama: '', kode: '', pembina: '', jadwal: '', catatan: '' }
  ]);
  eq(eh.changed, true);
  eq(eh.rows.length, 3);
  eq(eh.rows[0].kurikulerId, 'E1');
  eq(eh.rows[0].nama, 'Pramuka');
  eq(eh.rows[0].kode, 'PRM');
  eq(eh.rows[0].pembina, 'Bu A');
  eq(eh.rows[1].kurikulerId, 'E2', 'nama cocok dipulihkan ke ID master');
  eq(eh.rows[1].pembina, 'Pak B');
  eq(eh.rows[2].kurikulerId, '', 'baris legacy dipertahankan tanpa ID');
  eq(eh.rows[2].nama, 'Ekskul Lama');
});

if (failed) {
  console.error('\nHASIL: ' + passed + ' lulus, ' + failed + ' gagal');
  process.exit(1);
}
console.log('\nHASIL: semua ' + passed + ' test lulus');


