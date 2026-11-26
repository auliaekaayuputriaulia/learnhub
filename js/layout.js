// layout.js
// Kerangka bersama semua halaman: sidebar, header, footer, toast, dan modal konfirmasi.
// Cara pakai: halaman menaruh isinya di <div id="page">, lalu memanggil mountLayout("kunci-menu").

// Konfigurasi warna Tailwind ada di js/tailwind-config.js

// ----- Daftar menu sidebar (sesuai PERANCANGAN.md) -----
// "kunci" dipakai untuk menandai menu yang sedang aktif
var MENU = [
  { kunci: "dashboard", ikon: "📊", nama: "Dashboard", href: "dashboard.html" },

  { grup: "Data Master" },
  { kunci: "course", ikon: "📚", nama: "Course", href: "course.html" },
  { kunci: "kategori", ikon: "🏷️", nama: "Kategori Course", href: "kategori.html" },
  { kunci: "user", ikon: "👥", nama: "User", href: "user.html" },

  { grup: "Pembelajaran" },
  { kunci: "module", ikon: "📖", nama: "Module &amp; Lesson", href: "module.html" },
  { kunci: "quiz", ikon: "📝", nama: "Quiz / Assignment", href: "quiz.html" },
  { kunci: "soal", ikon: "❓", nama: "Soal Kuis", href: "soal.html" },

  { grup: "Transaksi" },
  { kunci: "enrollment", ikon: "📋", nama: "Enrollment", href: "enrollment.html" },
  { kunci: "hasil", ikon: "✅", nama: "Hasil Kuis", href: "hasil.html" },
  { kunci: "progress", ikon: "📈", nama: "Progress &amp; Nilai", href: "progress.html" },

  { grup: "Laporan" },
  { kunci: "laporan", ikon: "🖨️", nama: "Laporan Course", href: "laporan.html" },
  { kunci: "sertifikat", ikon: "🎓", nama: "Sertifikat", href: "sertifikat.html" },

  { grup: "Pengaturan" },
  { kunci: "role", ikon: "🛡️", nama: "Role / Admin", href: "role.html" },
  { kunci: "profil", ikon: "⚙️", nama: "Profil Sistem", href: "profil.html" }
];

// Membuat HTML daftar menu. Menu yang kuncinya sama dengan "menuAktif" diberi tanda aktif.
function buatHtmlMenu(menuAktif) {
  var html = "";

  for (var i = 0; i < MENU.length; i++) {
    var item = MENU[i];

    if (item.grup) {
      // Judul kelompok menu
      html += '<p class="px-3 pt-4 pb-1 text-[11px] font-semibold text-slate-400">' + item.grup + "</p>";
    } else {
      var sedangAktif = item.kunci === menuAktif;
      var kelas = sedangAktif ? "active" : "text-slate-600";
      var atributAktif = sedangAktif ? 'aria-current="page"' : "";

      html += '<a href="' + item.href + '" ' + atributAktif + ' class="sidebar-link ' + kelas + ' flex items-center gap-3 px-3 py-2.5 rounded-lg transition">';
      html += '<span class="w-5 text-center">' + item.ikon + "</span>" + item.nama;
      html += "</a>";
    }
  }

  return html;
}

// ----- Memasang kerangka halaman -----
// Mode Supabase: cek apakah ada token login milik Supabase di localStorage
function adaSesiSupabase() {
  for (var i = 0; i < localStorage.length; i++) {
    var kunci = localStorage.key(i);
    if (kunci.indexOf("sb-") === 0 && kunci.slice(-11) === "-auth-token") { return true; }
  }
  return false;
}

function mountLayout(menuAktif) {
  // Penjaga login: hanya admin aktif yang boleh membuka halaman admin
  var sesi = null;
  if (typeof dbAktif !== "undefined" && dbAktif) {
    // Mode Supabase: sesi login disimpan library Supabase di localStorage
    if (adaSesiSupabase()) { sesi = { nama: localStorage.getItem("lh_admin_nama") || "Admin" }; }
  } else {
    try { sesi = getUsers().find(function (u) { return u.id == localStorage.getItem("lh_session") && u.role === "Admin" && u.status === "Aktif"; }); } catch (e) {}
  }
  if (!sesi) { location.replace("../login.html"); return; }

  var halaman = document.getElementById("page");
  var profil = getProfil();

  document.body.className = "bg-surface-bg text-slate-800 min-h-screen";

  // Seluruh kerangka dipasang di awal <body>
  document.body.insertAdjacentHTML("afterbegin", `
    <div class="app-shell flex">

      <div id="overlay" class="fixed inset-0 bg-black/30 z-30 hidden md:hidden no-print"></div>

      <!-- Sidebar -->
      <aside id="sidebar" class="fixed md:static inset-y-0 left-0 z-40 w-64 bg-white border-r border-surface-border shrink-0 flex flex-col -translate-x-full md:translate-x-0 transition-transform">
        <div class="h-16 flex items-center gap-2 px-5 border-b border-surface-border">
          <div class="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center text-white font-bold text-sm">L</div>
          <div>
            <p class="font-bold text-sm leading-tight">${esc(profil.nama)}</p>
            <p class="text-[11px] text-slate-400 leading-tight">${esc(profil.tagline)}</p>
          </div>
        </div>
        <nav class="flex-1 overflow-y-auto px-3 py-4 space-y-1 text-sm">${buatHtmlMenu(menuAktif)}</nav>
        <div class="px-4 py-3 border-t border-surface-border text-xs text-slate-400 flex items-center gap-2">
          <span class="w-2 h-2 rounded-full bg-primary-500"></span>Sistem normal 99.9%
        </div>
      </aside>

      <div class="flex-1 flex flex-col min-w-0 min-h-0">

        <!-- Header -->
        <header class="h-16 bg-white border-b border-surface-border flex items-center justify-between px-4 md:px-6 shrink-0">
          <div class="flex items-center gap-3 flex-1">
            <button id="menuBtn" aria-label="Buka menu" class="md:hidden w-9 h-9 flex items-center justify-center rounded-lg border border-surface-border">☰</button>
            <div class="relative hidden sm:block w-full max-w-xs">
              <input id="globalSearch" type="text" placeholder="Cari course lalu tekan Enter" class="w-full text-sm rounded-lg border border-surface-border bg-surface-bg pl-9 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-200">
              <span class="absolute left-3 top-1/2 -translate-y-1/2 text-sm">🔍</span>
            </div>
          </div>
          <div class="flex items-center gap-2 pl-3">
            <div class="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-semibold text-sm">${esc(sesi.nama.charAt(0))}</div>
            <div class="hidden sm:block leading-tight">
              <p class="text-sm font-semibold">${esc(sesi.nama.split(" ")[0])}</p>
              <p class="text-xs text-slate-400">Admin</p>
            </div>
            <button id="logout" class="ml-2 text-xs px-3 py-1.5 rounded-lg border border-surface-border hover:bg-surface-bg">Keluar</button>
          </div>
        </header>

        <!-- Tempat isi halaman -->
        <main id="main" class="flex-1 p-4 md:p-6 overflow-y-auto"></main>

        <!-- Footer -->
        <footer class="border-t border-surface-border px-4 md:px-6 py-3 text-xs text-slate-400 flex justify-between">
          <p>&copy; 2026 ${esc(profil.nama)}. Tugas Pemrograman Web 2.</p>
          <p>Versi 1.0.0</p>
        </footer>

      </div>
    </div>

    <!-- Tempat toast -->
    <div id="toasts" class="fixed bottom-5 right-5 z-50 space-y-2 no-print"></div>

    <!-- Modal konfirmasi (dipakai untuk konfirmasi hapus) -->
    <div id="modal" class="fixed inset-0 z-50 hidden items-center justify-center bg-black/40 p-4 no-print">
      <div class="modal-pop bg-white rounded-xl shadow-xl w-full max-w-sm p-6" role="dialog" aria-modal="true">
        <h3 id="mTitle" class="font-bold text-lg"></h3>
        <p id="mText" class="text-sm text-slate-500 mt-2"></p>
        <div class="flex justify-end gap-2 mt-5">
          <button id="mCancel" class="px-4 py-2 text-sm rounded-lg border border-surface-border hover:bg-surface-bg">Batal</button>
          <button id="mOk" class="px-4 py-2 text-sm rounded-lg bg-red-600 text-white font-medium hover:bg-red-700"></button>
        </div>
      </div>
    </div>
  `);

  // Pindahkan isi halaman ke dalam kerangka
  $("#main").appendChild(halaman);

  pasangToggleSidebar();
  pasangPencarianGlobal();
  $("#logout").onclick = function () {
    try { localStorage.removeItem("lh_session"); localStorage.removeItem("lh_admin_nama"); } catch (e) {}
    var keLogin = function () { window.location.href = "../login.html"; };
    if (typeof dbAktif !== "undefined" && dbAktif) { db.auth.signOut().then(keLogin, keLogin); return; }
    keLogin();
  };

  // Tombol Escape menutup modal
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeModal();
    }
  });
}

// Tombol ☰ membuka/menutup sidebar di layar kecil
function pasangToggleSidebar() {
  var sidebar = $("#sidebar");
  var overlay = $("#overlay");

  function aturSidebar(buka) {
    if (buka) {
      sidebar.classList.remove("-translate-x-full");
      overlay.classList.remove("hidden");
    } else {
      sidebar.classList.add("-translate-x-full");
      overlay.classList.add("hidden");
    }
  }

  $("#menuBtn").onclick = function () {
    var sedangTertutup = sidebar.classList.contains("-translate-x-full");
    aturSidebar(sedangTertutup);
  };

  overlay.onclick = function () {
    aturSidebar(false);
  };
}

// Pencarian di header: tekan Enter untuk membuka halaman course dengan kata kunci
function pasangPencarianGlobal() {
  $("#globalSearch").onkeydown = function (event) {
    var kataKunci = event.target.value.trim();
    if (event.key === "Enter" && kataKunci !== "") {
      window.location.href = "course.html?q=" + encodeURIComponent(kataKunci);
    }
  };
}

// ----- Toast: pesan kecil yang hilang sendiri setelah 2,8 detik -----
function toast(pesan) {
  var kotak = document.createElement("div");
  kotak.className = "bg-slate-800 text-white text-sm px-4 py-2.5 rounded-lg shadow-lg";
  kotak.textContent = pesan;
  $("#toasts").appendChild(kotak);

  setTimeout(function () {
    kotak.remove();
  }, 2800);
}

// ----- Modal konfirmasi -----
function closeModal() {
  var modal = $("#modal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

// Contoh: confirmDialog({ title: "Hapus?", text: "...", okLabel: "Hapus", onOk: function () { ... } })
function confirmDialog(opsi) {
  var tombolOk = opsi.okLabel || "Hapus";
  var modal = $("#modal");

  $("#mTitle").textContent = opsi.title;
  $("#mText").textContent = opsi.text;
  $("#mOk").textContent = tombolOk;

  modal.classList.remove("hidden");
  modal.classList.add("flex");

  $("#mCancel").onclick = closeModal;
  $("#mOk").onclick = function () {
    closeModal();
    opsi.onOk();
  };

  $("#mCancel").focus();
}
