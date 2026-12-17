import { firebaseConfigured, observeAuth, signInWithGoogle } from "./firebase.js";

const button = document.getElementById("googleLoginButton");
const status = document.getElementById("loginStatus");
const allowedPages = new Set(["index.html", "profile.html", "absensi.html", "galeri.html", "struktur.html"]);
const requestedNext = new URLSearchParams(window.location.search).get("next");
const nextPage = allowedPages.has(requestedNext) ? requestedNext : "absensi.html";

function setStatus(message, isError = false) {
  status.textContent = message;
  status.classList.toggle("error", isError);
}

if (!firebaseConfigured) {
  button.disabled = true;
  setStatus("Firebase belum dikonfigurasi. Isi firebase-config.js terlebih dahulu.", true);
} else {
  observeAuth((user) => {
    if (user) window.location.replace(nextPage);
  });

  button.addEventListener("click", async () => {
    button.disabled = true;
    setStatus("Menghubungkan ke Google…");
    try {
      await signInWithGoogle();
      setStatus("Berhasil masuk. Membuka halaman…");
      window.location.replace(nextPage);
    } catch (error) {
      console.error("Google sign-in failed:", error);
      const message = error.code === "auth/unauthorized-domain"
        ? "Domain situs ini belum ditambahkan ke Authorized domains di Firebase."
        : error.code === "auth/popup-closed-by-user"
          ? "Jendela masuk ditutup sebelum proses selesai. Coba lagi."
          : error.code === "auth/popup-blocked"
            ? "Browser memblokir pop-up. Izinkan pop-up lalu coba lagi."
            : "Gagal masuk. Pastikan Google aktif di Firebase Authentication dan konfigurasi sudah benar.";
      setStatus(message, true);
      button.disabled = false;
    }
  });
}
