-- schema.sql - Database LearnHub untuk Supabase (PostgreSQL)
-- Cara pakai: Supabase > SQL Editor > New query > tempel seluruh isi file ini > Run.
-- Aman dijalankan ulang (memakai "if not exists" dan "on conflict").

-- ============ TABEL ============

create table if not exists kategori (
  id         bigint generated always as identity primary key,
  nama       text not null unique,
  deskripsi  text
);

create table if not exists peran (
  id         bigint generated always as identity primary key,
  nama       text not null unique,
  deskripsi  text,
  akses      text
);

-- Data pengguna aplikasi (admin dan siswa). Login admin memakai Supabase Auth, terpisah dari tabel ini.
create table if not exists pengguna (
  id         bigint generated always as identity primary key,
  nama       text not null,
  email      text not null unique,
  role       text not null check (role in ('Admin', 'Siswa')),
  status     text not null default 'Aktif' check (status in ('Aktif', 'Nonaktif')),
  bergabung  date default current_date
);

create table if not exists course (
  id          bigint generated always as identity primary key,
  kode        text not null unique,
  judul       text not null,
  kategori    text not null,
  instruktur  text not null,
  level       text not null check (level in ('Beginner', 'Intermediate', 'Advanced', 'All Levels')),
  peserta     integer not null default 0 check (peserta >= 0),
  status      text not null default 'Draft' check (status in ('Published', 'Draft')),
  dibuat      timestamptz default now()
);

create table if not exists lesson (
  id       bigint generated always as identity primary key,
  course   text not null,
  module   text not null,
  lesson   text not null,
  tipe     text not null check (tipe in ('Video', 'Artikel', 'Quiz')),
  durasi   integer not null default 0
);

create table if not exists quiz (
  id        bigint generated always as identity primary key,
  judul     text not null,
  course    text not null,
  tipe      text not null check (tipe in ('Quiz', 'Assignment')),
  skor      integer not null default 100,
  deadline  date,
  status    text not null default 'Aktif'
);

create table if not exists soal (
  id          bigint generated always as identity primary key,
  quiz        text not null,
  pertanyaan  text not null,
  a text not null, b text not null, c text not null, d text not null,
  benar       text not null check (benar in ('A', 'B', 'C', 'D'))
);

create table if not exists hasil_kuis (
  id       bigint generated always as identity primary key,
  siswa    text not null,
  kuis     text not null,
  "kuisId" bigint,
  benar    integer not null default 0,
  total    integer not null default 0,
  skor     integer not null default 0,
  tanggal  date default current_date
);

create table if not exists enrollment (
  id       bigint generated always as identity primary key,
  siswa    text not null,
  course   text not null,
  tanggal  date default current_date,
  status   text not null default 'Aktif'
);

create table if not exists progress (
  id       bigint generated always as identity primary key,
  siswa    text not null,
  course   text not null,
  progres  integer not null default 0 check (progres between 0 and 100),
  nilai    integer not null default 0 check (nilai between 0 and 100)
);

create table if not exists sertifikat (
  id       bigint generated always as identity primary key,
  nomor    text not null unique,
  siswa    text not null,
  course   text not null,
  tanggal  date default current_date
);

-- Pengaturan sistem: selalu satu baris (id = 1)
create table if not exists profil_sistem (
  id        integer primary key default 1 check (id = 1),
  nama      text not null default 'LearnHub',
  tagline   text default 'Sistem Manajemen Pembelajaran',
  email     text default 'admin@learnhub.id',
  telepon   text default '021-5550123',
  alamat    text default 'Jl. Pendidikan No. 10, Jakarta',
  passing   integer not null default 70 check (passing between 0 and 100)
);

-- ============ KEAMANAN (Row Level Security) ============
-- Semua tabel dikunci. Hanya pengguna yang sudah login (admin) yang boleh baca dan ubah.
-- Pengunjung tanpa login (anon) tidak bisa apa-apa.

do $$
declare t text;
begin
  foreach t in array array['kategori','peran','pengguna','course','lesson','quiz','soal',
                           'hasil_kuis','enrollment','progress','sertifikat','profil_sistem']
  loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists "admin penuh" on %I', t);
    execute format('create policy "admin penuh" on %I for all to authenticated using (true) with check (true)', t);
  end loop;
end $$;

-- ============ DATA AWAL ============

insert into kategori (nama, deskripsi) values
  ('IT & Software', 'Pemrograman, web, mobile, dan rekayasa perangkat lunak'),
  ('Desain Grafis', 'UI/UX, ilustrasi, dan desain visual'),
  ('Data & AI',     'Data science, machine learning, dan analitik'),
  ('Bisnis',        'Pemasaran, manajemen, dan keuangan')
on conflict (nama) do nothing;

insert into peran (nama, deskripsi, akses) values
  ('Admin', 'Mengelola seluruh data dan pengaturan sistem', 'Penuh'),
  ('Siswa', 'Peserta course (datanya diinput oleh admin)', 'Hanya lihat')
on conflict (nama) do nothing;

insert into pengguna (nama, email, role, status, bergabung) values
  ('Aulia Eka Ayu Putri', 'auliaekaayuputriaulia@gmail.com', 'Admin', 'Aktif', '2026-01-05'),
  ('Anisa Dian Permata',  'anisa.dian@gmail.com',            'Siswa', 'Aktif', '2026-05-14'),
  ('Rizky Aditya Putra',  'rizky.aditya@alumni.id',          'Siswa', 'Aktif', '2026-06-02'),
  ('Muhammad Haikal',     'haikal.m@corp.id',                'Siswa', 'Aktif', '2026-07-21'),
  ('Dewi Lestari',        'dewi.lestari@mail.com',           'Siswa', 'Nonaktif', '2026-08-09')
on conflict (email) do nothing;

insert into course (kode, judul, kategori, instruktur, level, peserta, status) values
  ('CS-101', 'Full-Stack Web Developer: Next.js & TS',  'IT & Software', 'Budi Santoso',   'Advanced',     12480, 'Published'),
  ('DS-204', 'UI/UX Design Mastery with Figma',         'Desain Grafis', 'Sarah Wijaya',   'All Levels',    9840, 'Published'),
  ('AI-302', 'Data Science & Machine Learning Python',  'Data & AI',     'Hendra Pratama', 'Intermediate',  8620, 'Published'),
  ('MB-105', 'Flutter Mobile App Masterclass',          'IT & Software', 'Dimas Prasetyo', 'Intermediate',  4120, 'Draft'),
  ('MK-102', 'Digital Marketing & Growth Hacking',      'Bisnis',        'Rina Anggraini', 'Beginner',      6310, 'Published'),
  ('MN-088', 'Belajar Manajemen Keuangan UMKM',         'Bisnis',        'Agus Gunawan',   'Beginner',      5140, 'Published')
on conflict (kode) do nothing;

insert into profil_sistem (id) values (1) on conflict (id) do nothing;
