# PERANCANGAN.md
## Tugas Mandiri – Pemrograman Web 2

**Topik:** Learning Management System (LMS) — Platform Pembelajaran Online<br>
**Nama Sistem:** LearnHub<br>
**Style UI:** Material Design (aksen warna hijau mint pastel)<br>
**Teknologi:** HTML, Tailwind CSS (CDN), JavaScript, Chart.js. Data disimpan di `localStorage` (tanpa backend).

---

## 1. Hirarki Menu (Sidebar)

```
Admin Panel LearnHub
├── Dashboard
├── Data Master
│   ├── Course
│   ├── Kategori Course
│   └── User (Admin & Siswa)
├── Pembelajaran
│   ├── Module & Lesson
│   ├── Quiz / Assignment
│   └── Soal Kuis
├── Transaksi
│   ├── Enrollment
│   ├── Hasil Kuis
│   └── Progress & Nilai
├── Laporan
│   ├── Laporan Course
│   └── Sertifikat
└── Pengaturan
    ├── Role / Admin
    └── Profil Sistem
```

Akses ke panel admin dijaga halaman **Login**. Hanya akun dengan role Admin yang bisa masuk.
Siswa tidak punya login atau tampilan sendiri: datanya diinput dan dikelola oleh admin lewat menu User.

Rasional urutan menu: Dashboard di atas (ringkasan cepat kondisi sistem), lalu
Data Master (entitas inti yang jarang berubah: Course, Kategori, User),
Pembelajaran (konten di dalam Course: Module, Lesson, Quiz, dan Soal-nya), Transaksi
(aktivitas harian yang terus berubah: pendaftaran, hasil kuis, dan progress belajar siswa),
Laporan (hasil olahan dari proses belajar: Laporan Course dan Sertifikat), dan Pengaturan
paling bawah (jarang diakses).

Perubahan dari rancangan awal: ditambah menu **Soal Kuis** dan **Hasil Kuis** agar admin dapat
mengelola soal dan mencatat hasil kuis siswa, serta **Laporan Course** sebagai halaman cetak.
Role hanya dua (Admin dan Siswa). Instruktur dicatat sebagai nama pengajar pada data Course.

---

## 2. Konsep ER-D (Sederhana)

Pada implementasi, relasi disimpan lewat **nama** (misalnya kolom `course` berisi judul course),
bukan lewat id, supaya data di `localStorage` mudah dibaca dan dibuat dummy-nya.
Diagram di bawah menunjukkan field yang benar-benar dipakai aplikasi.

```mermaid
erDiagram
    ROLE ||--o{ USER : dimiliki
    ROLE {
        int id PK
        string nama "Admin/Siswa"
        string deskripsi
        string akses
    }

    USER ||--o{ ENROLLMENT : melakukan
    USER ||--o{ HASIL_KUIS : mengerjakan
    USER {
        int id PK
        string nama
        string email
        string role
        string status "Aktif/Nonaktif"
        date bergabung
    }

    KATEGORI ||--o{ COURSE : mengelompokkan
    KATEGORI {
        int id PK
        string nama
        string deskripsi
    }

    COURSE ||--o{ LESSON : memiliki
    COURSE ||--o{ QUIZ : memiliki
    COURSE ||--o{ ENROLLMENT : diikuti
    COURSE {
        int id PK
        string kode
        string judul
        string kategori
        string instruktur
        string level "Beginner/Intermediate/Advanced/All Levels"
        int peserta
        string status "Published/Draft"
    }

    LESSON {
        int id PK
        string course
        string module
        string lesson
        string tipe "Video/Artikel/Quiz"
        int durasi "menit"
    }

    QUIZ ||--o{ SOAL : berisi
    QUIZ ||--o{ HASIL_KUIS : menghasilkan
    QUIZ {
        int id PK
        string judul
        string course
        string tipe "Quiz/Assignment"
        int skor
        date deadline
        string status "Aktif/Nonaktif"
    }

    SOAL {
        int id PK
        string quiz
        string pertanyaan
        string a
        string b
        string c
        string d
        string benar "A/B/C/D"
    }

    HASIL_KUIS {
        int id PK
        string siswa
        string kuis
        int kuisId FK
        int benar
        int total
        int skor
        date tanggal
    }

    ENROLLMENT {
        int id PK
        string siswa
        string course
        date tanggal
        string status
    }

    PROGRESS {
        int id PK
        string siswa
        string course
        int progres "0-100"
        int nilai
    }

    CERTIFICATE {
        int id PK
        string nomor
        string siswa
        string course
        date tanggal
    }
```

Alur data utama: admin menambahkan **User** siswa, mendaftarkannya ke Course lewat **Enrollment**,
mencatat **Hasil Kuis** dari **Quiz** (berisi **Soal**), lalu memperbarui **Progress**. Admin
menerbitkan **Sertifikat** bila nilai mencapai batas lulus (default 70, diatur di Profil Sistem).

---

## 3. Design System (Figma)

**Font:** Plus Jakarta Sans (Google Fonts), cadangan `sans-serif`.

**Color Styles**
| Nama Style | Elemen sumber | Nilai HEX |
|---|---|---|
| `Surface/Background` | Background utama | `#F6FBF8` |
| `Surface/Card` | Background card statistik & tabel | `#FFFFFF` |
| `Surface/Sidebar` | Background sidebar | `#FFFFFF` |
| `Surface/Border` | Garis tepi card, tabel, input | `#E2F3E9` |
| `Primary/Mint` | Tombol utama, logo (hijau mint) | `#2DA87E` |
| `Primary/Mint Hover` | Hover tombol utama | `#238667` |
| `Primary/Mint Soft` | Menu sidebar aktif (latar) | `#DCFDF0` |
| `Primary/Mint Text` | Teks menu sidebar aktif | `#238667` |
| `Status/Success` | Badge "Published"/"Aktif"/"Lulus" (latar `#DCFDF0`, teks `#238667`) | `#238667` |
| `Status/Warning` | Badge "Draft"/"Sedang Belajar" (latar `#FEF3C7`, teks `#B45309`) | `#B45309` |
| `Status/Neutral` | Badge "Belum Mulai"/"Nonaktif" (latar `#F1F5F9`, teks `#475569`) | `#475569` |
| `Status/Danger` | Tombol & pesan error "Hapus", validasi | `#DC2626` |

**Text Styles**
| Nama Style | Elemen sumber | Font / Size |
|---|---|---|
| `Text/Heading` | Judul halaman ("Manajemen course") | Plus Jakarta Sans Bold, 24 px |
| `Text/Display` | Angka statistik (total course, total peserta) | Plus Jakarta Sans Bold, 30 px |
| `Text/Subheading` | Judul card | Plus Jakarta Sans SemiBold, 16 px |
| `Text/Body` | Isi tabel, paragraf, input | Plus Jakarta Sans Regular, 14 px |
| `Text/Label` | Header kolom tabel, label form | Plus Jakarta Sans Medium, 12–14 px |
| `Text/Muted` | Teks abu-abu sekunder | Plus Jakarta Sans Regular, 12–14 px, `#94A3B8` / `#64748B` |

**Components**
| Nama Component | Elemen |
|---|---|
| `Card/Statistik` | Card ringkasan (judul + ikon + angka) di Dashboard |
| `Button/Primary` | Tombol hijau mint "+ Tambah …", "Simpan" |
| `Button/Secondary` | Tombol outline "Reset data", "Edit", "Batal" |
| `Button/Danger` | Tombol outline merah "Hapus" dan tombol konfirmasi hapus |
| `Badge/Status` | Badge "Published"/"Draft"/"Aktif"/"Lulus"/"Sedang Belajar" |
| `Input/Search` | Kolom cari di header dan di atas tabel |
| `Input/Field` | Kolom isian form dengan pesan error di bawahnya |
| `Modal/Konfirmasi` | Dialog konfirmasi hapus/reset |
| `Toast` | Pesan kecil "Data dihapus", "Perubahan disimpan" |

**Link Figma (Design System):** <https://www.figma.com/design/nCxfK7wbKNfVBtfc2hjSsa/Tugas-Pemrograman-Web-2?node-id=0-1&t=ZeHTHdK5ZWiCjgjp-1>

---

## 4. Wireframe & Screenshot

### 4.1 Wireframe (Stitch)

Desain awal sebelum coding. Dua halaman inti yang menjadi acuan tampilan.

**Dashboard**

![Wireframe Dashboard](screenshots/dashboard.png)

**Data Master - Daftar Course**

![Wireframe Daftar Course](screenshots/daftarcourse.png)

Catatan perbedaan wireframe dan implementasi:
- Wireframe menampilkan menu inti saja. Implementasi menambah menu Pembelajaran (Module & Lesson,
  Quiz, Soal Kuis), Hasil Kuis, Laporan Course, Role/Admin, dan Profil Sistem.
- Role dibatasi Admin dan Siswa. Instruktur dicatat sebagai nama pengajar pada data Course.
- Rating bintang, filter periode, dan foto thumbnail tidak diimplementasikan karena datanya tidak ada
  (diganti blok warna dan inisial nama). Semua angka statistik dihitung dari data di aplikasi.

### 4.2 Hasil implementasi

Screenshot dari aplikasi yang sudah jalan.


**Dashboard**

![Dashboard](gambar/dashboard.png)

**Data Master - Daftar Course**

![Daftar Course](gambar/daftarcourse.png)

---

## 5. Struktur Folder

```
learnhub/
├── index.html, login.html
├── admin/    (dashboard, course, course-form, kategori, user, module, quiz, soal,
│              enrollment, hasil, progress, laporan, sertifikat, role, profil)
├── css/style.css
└── js/       (tailwind-config.js, data.js, helpers.js, layout.js, crud.js)
```
