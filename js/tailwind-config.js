// tailwind-config.js
// Konfigurasi warna Tailwind (hijau mint pastel), dipakai SEMUA halaman.
// Harus dimuat tepat setelah script Tailwind CDN.
tailwind.config = {
  theme: {
    extend: {
      fontFamily: {
        sans: ["Plus Jakarta Sans", "sans-serif"]
      },
      colors: {
        primary: {
          50: "#f0fdf9", 100: "#dcfdf0", 200: "#b8f5de", 300: "#8aeac8",
          400: "#5ed9ae", 500: "#3cc497", 600: "#2da87e", 700: "#238667"
        },
        surface: { bg: "#f6fbf8", card: "#ffffff", border: "#e2f3e9" }
      },
      boxShadow: {
        card: "0 1px 3px 0 rgba(22,163,74,.08), 0 1px 2px -1px rgba(22,163,74,.06)"
      }
    }
  }
};
