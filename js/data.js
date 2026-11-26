// Mock data LearnHub + helper localStorage
const DEFAULT_COURSES = [
  { id: 1, kode: "CS-101", judul: "Full-Stack Web Developer: Next.js & TS", kategori: "IT & Software", instruktur: "Budi Santoso", level: "Advanced", peserta: 12480, status: "Published" },
  { id: 2, kode: "DS-204", judul: "UI/UX Design Mastery with Figma", kategori: "Desain Grafis", instruktur: "Sarah Wijaya", level: "All Levels", peserta: 9840, status: "Published" },
  { id: 3, kode: "AI-302", judul: "Data Science & Machine Learning Python", kategori: "Data & AI", instruktur: "Hendra Pratama", level: "Intermediate", peserta: 8620, status: "Published" },
  { id: 4, kode: "MB-105", judul: "Flutter Mobile App Masterclass", kategori: "IT & Software", instruktur: "Dimas Prasetyo", level: "Intermediate", peserta: 4120, status: "Draft" },
  { id: 5, kode: "MK-102", judul: "Digital Marketing & Growth Hacking", kategori: "Bisnis", instruktur: "Rina Anggraini", level: "Beginner", peserta: 6310, status: "Published" },
  { id: 6, kode: "MN-088", judul: "Belajar Manajemen Keuangan UMKM", kategori: "Bisnis", instruktur: "Agus Gunawan", level: "Beginner", peserta: 5140, status: "Published" },
];
const KATEGORI = ["IT & Software", "Desain Grafis", "Data & AI", "Bisnis"];
const LEVELS = ["Beginner", "Intermediate", "Advanced", "All Levels"];
const ENROLL_BULANAN = { labels: ["Mei","Jun","Jul","Agu","Sep","Okt"], data: [3200,4100,3800,5200,6100,7350] };
const STATUS_BELAJAR = { labels: ["Selesai & Lulus","Sedang Belajar","Belum Mulai"], data: [64,28,8], colors: ["#2da87e","#8aeac8","#e2f3e9"] };
const ENROLL_TERBARU = [
  { nama: "Anisa Dian Permata", email: "anisa.dian@gmail.com", course: "UI/UX Design Mastery with Figma", tanggal: "Hari ini, 14:20" },
  { nama: "Rizky Aditya Putra", email: "rizky.aditya@alumni.id", course: "Full-Stack Web Developer: Next.js & TS", tanggal: "Kemarin, 09:12" },
  { nama: "Muhammad Haikal", email: "haikal.m@corp.id", course: "Data Science & Machine Learning Python", tanggal: "12 Okt, 18:45" },
];

function getCourses() {
  try { const s = localStorage.getItem("lh_courses"); if (s) return JSON.parse(s); } catch (e) {}
  return DEFAULT_COURSES.map(c => ({ ...c }));
}
function saveCourses(list) { try { localStorage.setItem("lh_courses", JSON.stringify(list)); } catch (e) {} }
function resetCourses() { try { localStorage.removeItem("lh_courses"); } catch (e) {} }

const $ = (s, r = document) => r.querySelector(s);
const fmt = n => Number(n).toLocaleString("id-ID");
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function badge(status) {
  const cls = status === "Published" ? "bg-primary-100 text-primary-700" : "bg-amber-100 text-amber-700";
  return `<span class="text-xs font-medium px-2.5 py-1 rounded-full ${cls}">${esc(status)}</span>`;
}
function groupByKategori(list) {
  const m = {};
  list.forEach(c => { m[c.kategori] = m[c.kategori] || { jumlah: 0, peserta: 0 }; m[c.kategori].jumlah++; m[c.kategori].peserta += Number(c.peserta); });
  return m;
}

// ===== Data tambahan untuk menu lain (semua disimpan di localStorage) =====
const DEFAULTS = {
  lh_kategori: [
    { id: 1, nama: "IT & Software", deskripsi: "Pemrograman, web, mobile, dan rekayasa perangkat lunak" },
    { id: 2, nama: "Desain Grafis", deskripsi: "UI/UX, ilustrasi, dan desain visual" },
    { id: 3, nama: "Data & AI", deskripsi: "Data science, machine learning, dan analitik" },
    { id: 4, nama: "Bisnis", deskripsi: "Pemasaran, manajemen, dan keuangan" },
  ],
  lh_roles: [
    { id: 1, nama: "Admin", deskripsi: "Mengelola seluruh data dan pengaturan sistem", akses: "Penuh" },
    { id: 2, nama: "Siswa", deskripsi: "Peserta course (datanya diinput oleh admin)", akses: "Hanya lihat" },
  ],
  lh_users: [
    { id: 1, nama: "Aulia Eka Ayu Putri", email: "auliaekaayuputriaulia@gmail.com", role: "Admin", status: "Aktif", bergabung: "2026-01-05" },
    { id: 2, nama: "Anisa Dian Permata", email: "anisa.dian@gmail.com", role: "Siswa", status: "Aktif", bergabung: "2026-05-14" },
    { id: 3, nama: "Rizky Aditya Putra", email: "rizky.aditya@alumni.id", role: "Siswa", status: "Aktif", bergabung: "2026-06-02" },
    { id: 4, nama: "Muhammad Haikal", email: "haikal.m@corp.id", role: "Siswa", status: "Aktif", bergabung: "2026-07-21" },
    { id: 5, nama: "Dewi Lestari", email: "dewi.lestari@mail.com", role: "Siswa", status: "Nonaktif", bergabung: "2026-08-09" },
  ],
  lh_lessons: [
    { id: 1, course: "Full-Stack Web Developer: Next.js & TS", module: "Modul 1: Dasar Next.js", lesson: "Pengenalan App Router", tipe: "Video", durasi: 12 },
    { id: 2, course: "Full-Stack Web Developer: Next.js & TS", module: "Modul 1: Dasar Next.js", lesson: "Routing & Layout", tipe: "Video", durasi: 18 },
    { id: 3, course: "Full-Stack Web Developer: Next.js & TS", module: "Modul 2: TypeScript", lesson: "Tipe Dasar TypeScript", tipe: "Artikel", durasi: 10 },
    { id: 4, course: "UI/UX Design Mastery with Figma", module: "Modul 1: Dasar Desain", lesson: "Prinsip Desain Visual", tipe: "Video", durasi: 15 },
    { id: 5, course: "UI/UX Design Mastery with Figma", module: "Modul 1: Dasar Desain", lesson: "Pengenalan Figma", tipe: "Video", durasi: 20 },
    { id: 6, course: "UI/UX Design Mastery with Figma", module: "Modul 2: Prototyping", lesson: "Auto Layout", tipe: "Video", durasi: 22 },
    { id: 7, course: "Data Science & Machine Learning Python", module: "Modul 1: Python untuk Data", lesson: "Pandas Dasar", tipe: "Video", durasi: 25 },
    { id: 8, course: "Data Science & Machine Learning Python", module: "Modul 1: Python untuk Data", lesson: "Latihan Notebook", tipe: "Dokumen", durasi: 30 },
    { id: 9, course: "Flutter Mobile App Masterclass", module: "Modul 1: Widget", lesson: "Stateless vs Stateful", tipe: "Video", durasi: 14 },
    { id: 10, course: "Digital Marketing & Growth Hacking", module: "Modul 1: SEO", lesson: "Riset Keyword", tipe: "Artikel", durasi: 8 },
  ],
  lh_quiz: [
    { id: 1, judul: "Quiz Dasar Next.js", course: "Full-Stack Web Developer: Next.js & TS", tipe: "Quiz", skor: 100, deadline: "2026-10-25", status: "Aktif" },
    { id: 2, judul: "Tugas Proyek Portofolio", course: "Full-Stack Web Developer: Next.js & TS", tipe: "Assignment", skor: 100, deadline: "2026-11-10", status: "Aktif" },
    { id: 3, judul: "Quiz Prinsip Desain", course: "UI/UX Design Mastery with Figma", tipe: "Quiz", skor: 50, deadline: "2026-10-20", status: "Aktif" },
    { id: 4, judul: "Tugas Redesign Aplikasi", course: "UI/UX Design Mastery with Figma", tipe: "Assignment", skor: 100, deadline: "2026-11-05", status: "Draft" },
    { id: 5, judul: "Quiz Pandas & NumPy", course: "Data Science & Machine Learning Python", tipe: "Quiz", skor: 100, deadline: "2026-09-30", status: "Selesai" },
    { id: 6, judul: "Tugas Strategi SEO", course: "Digital Marketing & Growth Hacking", tipe: "Assignment", skor: 80, deadline: "2026-11-15", status: "Aktif" },
  ],
  lh_soal: [
    { id: 1, quiz: "Quiz Dasar Next.js", pertanyaan: "Perintah apa yang dipakai untuk membuat project Next.js baru?", a: "npx create-next-app", b: "npm make next", c: "node new next", d: "npx start-react", benar: "A" },
    { id: 2, quiz: "Quiz Dasar Next.js", pertanyaan: "Pada App Router Next.js, file apa yang menjadi halaman dari sebuah route?", a: "index.html", b: "page.tsx", c: "route.html", d: "main.tsx", benar: "B" },
    { id: 3, quiz: "Quiz Dasar Next.js", pertanyaan: "Apa manfaat utama TypeScript dibanding JavaScript biasa?", a: "Membuat halaman tampil lebih cepat", b: "Mengecek tipe data saat menulis kode", c: "Menggantikan HTML", d: "Menyimpan data ke database", benar: "B" },
    { id: 4, quiz: "Quiz Prinsip Desain", pertanyaan: "Prinsip desain apa yang membuat elemen penting tampil lebih menonjol lewat ukuran dan warna?", a: "Hirarki visual", b: "Duplikasi", c: "Template", d: "Margin", benar: "A" },
    { id: 5, quiz: "Quiz Prinsip Desain", pertanyaan: "Fitur Figma yang membuat tata letak menyesuaikan isinya secara otomatis adalah...", a: "Auto Layout", b: "Mask", c: "Flatten", d: "Outline Stroke", benar: "A" },
    { id: 6, quiz: "Quiz Prinsip Desain", pertanyaan: "Kontras warna yang baik penting untuk...", a: "Keterbacaan teks", b: "Mengecilkan ukuran file", c: "Mempercepat internet", d: "Menambah jumlah halaman", benar: "A" },
    { id: 7, quiz: "Quiz Pandas & NumPy", pertanyaan: "Library Python apa yang dipakai untuk mengolah data berbentuk tabel (DataFrame)?", a: "pandas", b: "flask", c: "pygame", d: "tkinter", benar: "A" },
    { id: 8, quiz: "Quiz Pandas & NumPy", pertanyaan: "Fungsi NumPy untuk membuat array angka 0 sampai 9 adalah...", a: "np.range(10)", b: "np.arange(10)", c: "np.list(10)", d: "np.count(10)", benar: "B" },
    { id: 9, quiz: "Quiz Pandas & NumPy", pertanyaan: "Perintah pandas untuk melihat 5 baris pertama data adalah...", a: "df.tail()", b: "df.first()", c: "df.head()", d: "df.top()", benar: "C" },
  ],
  lh_hasil: [
    { id: 1, siswa: "Anisa Dian Permata", kuis: "Quiz Dasar Next.js", kuisId: 1, benar: 5, total: 5, skor: 100, tanggal: "2026-10-12" },
    { id: 2, siswa: "Rizky Aditya Putra", kuis: "Quiz Dasar Next.js", kuisId: 1, benar: 4, total: 5, skor: 80, tanggal: "2026-10-13" },
    { id: 3, siswa: "Muhammad Haikal", kuis: "Quiz Dasar Next.js", kuisId: 1, benar: 3, total: 5, skor: 60, tanggal: "2026-10-14" },
  ],
  lh_enroll: [
    { id: 1, siswa: "Anisa Dian Permata", course: "UI/UX Design Mastery with Figma", tanggal: "2026-10-13", status: "Aktif" },
    { id: 2, siswa: "Rizky Aditya Putra", course: "Full-Stack Web Developer: Next.js & TS", tanggal: "2026-10-12", status: "Aktif" },
    { id: 3, siswa: "Muhammad Haikal", course: "Data Science & Machine Learning Python", tanggal: "2026-10-12", status: "Aktif" },
    { id: 4, siswa: "Anisa Dian Permata", course: "Digital Marketing & Growth Hacking", tanggal: "2026-08-03", status: "Selesai" },
    { id: 5, siswa: "Rizky Aditya Putra", course: "UI/UX Design Mastery with Figma", tanggal: "2026-07-18", status: "Selesai" },
    { id: 6, siswa: "Dewi Lestari", course: "Belajar Manajemen Keuangan UMKM", tanggal: "2026-08-15", status: "Dibatalkan" },
    { id: 7, siswa: "Muhammad Haikal", course: "Full-Stack Web Developer: Next.js & TS", tanggal: "2026-09-02", status: "Aktif" },
  ],
  lh_progress: [
    { id: 1, siswa: "Anisa Dian Permata", course: "Digital Marketing & Growth Hacking", progres: 100, nilai: 92 },
    { id: 2, siswa: "Rizky Aditya Putra", course: "UI/UX Design Mastery with Figma", progres: 100, nilai: 85 },
    { id: 3, siswa: "Rizky Aditya Putra", course: "Full-Stack Web Developer: Next.js & TS", progres: 45, nilai: 78 },
    { id: 4, siswa: "Muhammad Haikal", course: "Data Science & Machine Learning Python", progres: 30, nilai: 70 },
    { id: 5, siswa: "Muhammad Haikal", course: "Full-Stack Web Developer: Next.js & TS", progres: 100, nilai: 62 },
    { id: 6, siswa: "Anisa Dian Permata", course: "UI/UX Design Mastery with Figma", progres: 0, nilai: 0 },
  ],
  lh_cert: [
    { id: 1, nomor: "LH-2026-001", siswa: "Anisa Dian Permata", course: "Digital Marketing & Growth Hacking", tanggal: "2026-08-20" },
    { id: 2, nomor: "LH-2026-002", siswa: "Rizky Aditya Putra", course: "UI/UX Design Mastery with Figma", tanggal: "2026-09-11" },
  ],
};
const PROFIL_DEFAULT = { nama: "LearnHub", tagline: "Sistem Manajemen Pembelajaran", email: "admin@learnhub.id", telepon: "021-5550123", alamat: "Jl. Pendidikan No. 10, Jakarta", passing: 70 };

function getList(key) {
  try { const s = localStorage.getItem(key); if (s) return JSON.parse(s); } catch (e) {}
  return DEFAULTS[key].map(x => ({ ...x }));
}
function saveList(key, list) { try { localStorage.setItem(key, JSON.stringify(list)); } catch (e) {} }
function resetList(key) { try { localStorage.removeItem(key); } catch (e) {} }
function getProfil() {
  try { const s = localStorage.getItem("lh_profil"); if (s) return { ...PROFIL_DEFAULT, ...JSON.parse(s) }; } catch (e) {}
  return { ...PROFIL_DEFAULT };
}
function saveProfil(p) { try { localStorage.setItem("lh_profil", JSON.stringify(p)); } catch (e) {} }
const getKategori = () => getList("lh_kategori");
const getRoles = () => getList("lh_roles");
const getUsers = () => getList("lh_users");
const fmtDate = s => s ? new Date(s + "T00:00").toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "-";
function pill(text, tone = "slate") {
  const t = { green: "bg-primary-100 text-primary-700", amber: "bg-amber-100 text-amber-700", red: "bg-red-100 text-red-700", slate: "bg-slate-100 text-slate-600", blue: "bg-sky-100 text-sky-700" }[tone];
  return `<span class="text-xs font-medium px-2.5 py-1 rounded-full whitespace-nowrap ${t}">${esc(text)}</span>`;
}
