// supabase.js - Penghubung ke database Supabase (Course dan semua menu data lain)
// Dimuat setelah config.js, data.js, dan library supabase-js.
// Kalau URL/key di config.js belum diisi, semua fungsi di sini memakai localStorage seperti biasa.

var dbAktif = typeof SUPABASE_URL === "string" && SUPABASE_URL.indexOf("https://") === 0 &&
              typeof SUPABASE_ANON_KEY === "string" && SUPABASE_ANON_KEY.length > 20;
var db = null;

if (dbAktif && window.supabase) {
  db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
} else {
  if (dbAktif) { console.warn("Library Supabase gagal dimuat, memakai localStorage."); }
  dbAktif = false;
}

// ----- Course -----

// Mengambil semua course. Hasilnya juga disimpan ke localStorage supaya halaman lain
// (misalnya dropdown course di menu Module) memakai daftar yang sama.
function ambilCourse() {
  if (!dbAktif) { return Promise.resolve(getCourses()); }

  return db.from("course").select("*").order("id", { ascending: true }).then(function (hasil) {
    if (hasil.error) { throw hasil.error; }
    saveCourses(hasil.data);
    return hasil.data;
  });
}

// Menyimpan course. Kalau id diisi = edit, kalau null = tambah baru.
function simpanCourse(data, id) {
  if (!dbAktif) {
    var daftar = getCourses();

    if (id) {
      for (var i = 0; i < daftar.length; i++) {
        if (String(daftar[i].id) === String(id)) { Object.assign(daftar[i], data); }
      }
    } else {
      var idTerbesar = 0;
      for (var j = 0; j < daftar.length; j++) {
        if (daftar[j].id > idTerbesar) { idTerbesar = daftar[j].id; }
      }
      data.id = idTerbesar + 1;
      daftar.push(data);
    }
    saveCourses(daftar);
    return Promise.resolve();
  }

  var perintah = id ? db.from("course").update(data).eq("id", id) : db.from("course").insert(data);
  return perintah.then(function (hasil) {
    if (hasil.error) { throw hasil.error; }
    return ambilCourse();
  });
}

// Menghapus satu atau beberapa course berdasarkan daftar id
function hapusCourse(daftarId) {
  if (!dbAktif) {
    var sisa = getCourses().filter(function (c) { return daftarId.indexOf(c.id) < 0; });
    saveCourses(sisa);
    return Promise.resolve();
  }

  return db.from("course").delete().in("id", daftarId).then(function (hasil) {
    if (hasil.error) { throw hasil.error; }
    return ambilCourse();
  });
}

// Menampilkan pesan error dari database dalam bahasa yang mudah dimengerti
function tampilkanErrorDb(error) {
  var pesan = error && error.message ? error.message : "Terjadi kesalahan.";

  // Sesi login habis: kembali ke halaman login
  if (error && (error.status === 401 || /jwt|not authenticated/i.test(pesan))) {
    toast("Sesi berakhir, silakan masuk lagi.");
    setTimeout(function () { window.location.href = "../login.html"; }, 1200);
    return;
  }
  // Kode course harus unik
  if (error && error.code === "23505") { pesan = "Kode course sudah dipakai course lain."; }

  toast(pesan);
}

// ----- Tabel lain (Kategori, User, Module, Quiz, dan seterusnya) -----
//
// Tiap menu punya "kunci" localStorage (kiri) yang dipetakan ke nama tabel di Supabase (tabel)
// dan daftar kolom yang boleh dikirim (kolom).
// PENTING: nama kolom di sini harus SAMA PERSIS dengan di Supabase, termasuk huruf besar/kecil
// (misalnya "kuisId" memakai I besar). Kolom di luar daftar ini tidak akan dikirim.
var TABEL_DB = {
  lh_kategori: { tabel: "kategori",   kolom: ["nama", "deskripsi"] },
  lh_roles:    { tabel: "peran",      kolom: ["nama", "deskripsi", "akses"] },
  lh_users:    { tabel: "pengguna",   kolom: ["nama", "email", "role", "status", "bergabung"] },
  lh_lessons:  { tabel: "lesson",     kolom: ["course", "module", "lesson", "tipe", "durasi"] },
  lh_quiz:     { tabel: "quiz",       kolom: ["judul", "course", "tipe", "skor", "deadline", "status"] },
  lh_soal:     { tabel: "soal",       kolom: ["quiz", "pertanyaan", "a", "b", "c", "d", "benar"] },
  lh_hasil:    { tabel: "hasil_kuis", kolom: ["siswa", "kuis", "kuisId", "benar", "total", "skor", "tanggal"] },
  lh_enroll:   { tabel: "enrollment", kolom: ["siswa", "course", "tanggal", "status"] },
  lh_progress: { tabel: "progress",   kolom: ["siswa", "course", "progres", "nilai"] },
  lh_cert:     { tabel: "sertifikat", kolom: ["nomor", "siswa", "course", "tanggal"] }
};

// Kolom bertipe tanggal: isian kosong harus dikirim sebagai null, bukan teks kosong
var KOLOM_TANGGAL = ["tanggal", "deadline", "bergabung"];

// Kalau nama kategori/role diubah, nama itu ikut diganti di tabel yang memakainya
var RAMBAT_NAMA = {
  lh_kategori: { tabel: "course",   kolom: "kategori" },
  lh_roles:    { tabel: "pengguna", kolom: "role" }
};

// Ambil hanya kolom yang dikenal dari sebuah baris
function siapkanBaris(baris, daftarKolom) {
  var hasil = {};
  daftarKolom.forEach(function (k) {
    if (baris[k] === undefined) { return; }
    hasil[k] = (baris[k] === "" && KOLOM_TANGGAL.indexOf(k) >= 0) ? null : baris[k];
  });
  return hasil;
}

// Ambil satu tabel dari Supabase dan simpan ke localStorage (sebagai cadangan baca cepat)
function muatTabel(kunci) {
  if (kunci === "lh_courses") { return ambilCourse(); }
  var def = TABEL_DB[kunci];
  return db.from(def.tabel).select("*").order("id", { ascending: true }).then(function (hasil) {
    if (hasil.error) { throw hasil.error; }
    saveList(kunci, hasil.data);
    return hasil.data;
  });
}

// Ambil SEMUA tabel sekaligus. Dipanggil setiap membuka halaman admin yang memakai data.
function muatSemuaTabel() {
  if (!dbAktif) { return Promise.resolve(); }
  var daftar = Object.keys(TABEL_DB).map(muatTabel);
  daftar.push(ambilCourse());
  return Promise.all(daftar);
}

// Tambah (baru = true) atau ubah satu baris. "lama" = isi baris sebelum diedit.
function simpanBarisDb(kunci, baris, baru, lama) {
  var def = TABEL_DB[kunci];
  var data = siapkanBaris(baris, def.kolom);
  var perintah = baru ? db.from(def.tabel).insert(data) : db.from(def.tabel).update(data).eq("id", baris.id);

  return perintah.then(function (hasil) {
    if (hasil.error) { throw hasil.error; }

    // Nama kategori/role berubah -> perbarui juga tabel yang memakainya
    var rambat = RAMBAT_NAMA[kunci];
    if (!baru && rambat && lama && lama.nama !== baris.nama) {
      var perubahan = {};
      perubahan[rambat.kolom] = baris.nama;
      return db.from(rambat.tabel).update(perubahan).eq(rambat.kolom, lama.nama).then(function (h) {
        if (h.error) { throw h.error; }
      });
    }
  });
}

function hapusBarisDb(kunci, id) {
  return db.from(TABEL_DB[kunci].tabel).delete().eq("id", id).then(function (hasil) {
    if (hasil.error) { throw hasil.error; }
  });
}