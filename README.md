# LearnHub Admin Panel

Platform kursus online (LMS) - Tugas Pemrograman Web 2. HTML + Tailwind (CDN) + JavaScript, tanpa build.
Hanya admin yang bisa masuk. Data siswa dikelola admin lewat menu User.

## Struktur folder
```
learnhub/
├── index.html, login.html
├── admin/    dashboard, course, course-form, kategori, user, module, quiz, soal,
│             enrollment, hasil, progress, laporan, sertifikat, role, profil
├── css/style.css
├── js/       tailwind-config.js, config.js, supabase.js, data.js, helpers.js, layout.js, crud.js
└── supabase/ schema.sql (struktur tabel + data awal)
```

## Menyambung ke Supabase
1. Supabase > SQL Editor: tempel isi `supabase/schema.sql`, Run.
2. Authentication > Users > Add user (email admin + password, centang Auto Confirm). Matikan "Allow new users to sign up".
3. Project Settings > API: salin Project URL dan anon public key ke `js/config.js`.
4. Selesai. Login memakai akun dari langkah 2. Jangan pernah memakai service_role key di frontend.

Saat ini yang tersambung ke Supabase: login, Course, Dashboard, dan Laporan. Menu lain masih memakai localStorage.
Kalau `config.js` dikosongkan, aplikasi berjalan dalam mode demo (localStorage) dengan akun di bawah.

## Akun demo (mode demo)
- Admin: auliaekaayuputriaulia@gmail.com / admin123

## Catatan
Data disimpan di localStorage (key `lh_*`); tiap halaman punya tombol "Reset data".
Deploy: upload folder ke GitHub, lalu import di Vercel (framework "Other", tanpa build).
