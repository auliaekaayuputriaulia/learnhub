// helpers.js - fungsi tampilan yang dipakai Dashboard dan Data Master Course
var KAT_STYLE = ["bg-primary-100 text-primary-700", "bg-purple-100 text-purple-700", "bg-sky-100 text-sky-700", "bg-amber-100 text-amber-700", "bg-rose-100 text-rose-700", "bg-slate-100 text-slate-600"];
var THUMB_STYLE = ["from-primary-500 to-primary-700", "from-purple-400 to-purple-600", "from-sky-400 to-sky-600", "from-amber-400 to-amber-600", "from-rose-400 to-rose-600", "from-slate-400 to-slate-600"];

// Urutan kategori menentukan warnanya; kategori tak dikenal memakai warna abu-abu
function lhxKatIdx(kategori) {
  var i = getKategori().map(function (k) { return k.nama; }).indexOf(kategori);
  return i < 0 ? KAT_STYLE.length - 1 : i % KAT_STYLE.length;
}
function lhxBadgeKat(kategori) {
  return '<span class="text-[11px] font-medium px-2.5 py-1 rounded-full whitespace-nowrap ' + KAT_STYLE[lhxKatIdx(kategori)] + '">' + esc(kategori) + "</span>";
}
// Jumlah modul dan durasi dihitung dari data Module & Lesson
function lhxModul(judulCourse) {
  var lessons = getList("lh_lessons").filter(function (l) { return l.course === judulCourse; });
  var modul = new Set(lessons.map(function (l) { return l.module; })).size;
  var menit = lessons.reduce(function (a, l) { return a + Number(l.durasi || 0); }, 0);
  return { modul: modul, durasi: menit >= 60 ? Math.round(menit / 6) / 10 + " jam" : menit + " mnt" };
}
function lhxAvatar(nama, ukuran) {
  var inisial = String(nama).split(" ").slice(0, 2).map(function (k) { return k.charAt(0); }).join("").toUpperCase();
  return '<div class="' + (ukuran || "w-8 h-8") + ' rounded-full bg-primary-100 text-primary-700 font-semibold text-xs flex items-center justify-center shrink-0">' + esc(inisial) + "</div>";
}
