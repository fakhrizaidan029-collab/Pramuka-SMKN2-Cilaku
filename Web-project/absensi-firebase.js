import { adminEmails, firebaseConfigured } from "./firebase-config.js";
import { ensureUserProfile, observeAuth, saveAttendanceRecord, watchAttendance } from "./firebase.js";

const loading = document.getElementById("authLoading");
function goToLogin() {
  const next = encodeURIComponent("absensi.html");
  window.location.replace(`login.html?next=${next}`);
}

if (!firebaseConfigured) {
  goToLogin();
} else {
  observeAuth(async (user) => {
    if (!user) {
      goToLogin();
      return;
    }

    const isAdmin = Array.isArray(adminEmails)
      && adminEmails.some((email) => email.trim().toLowerCase() === (user.email || "").toLowerCase());
    let profile;
    try {
      profile = await ensureUserProfile(user);
    } catch (error) {
      console.error("Could not load the Firebase profile:", error);
      profile = {
        uid: user.uid,
        fullName: user.displayName || user.email?.split("@")[0] || "Anggota Ambalan",
        email: user.email || "",
        photoURL: user.photoURL || ""
      };
      if (typeof window.showToast === "function") {
        window.showToast("Profil Firestore belum tersinkron. Periksa konfigurasi dan Security Rules.");
      }
    }

    document.body.classList.remove("is-auth-pending");
    document.body.classList.toggle("admin-enabled", isAdmin);
    loading?.classList.add("hidden");
    window.dispatchEvent(new CustomEvent("ambalan:firebase-auth-ready", {
      detail: { user, profile, isAdmin }
    }));

    watchAttendance(user, (records) => {
      window.dispatchEvent(new CustomEvent("ambalan:firebase-attendance", { detail: { records } }));
    }, (error) => {
      console.error("Attendance sync failed:", error);
      if (typeof window.showToast === "function") window.showToast("Riwayat cloud gagal dimuat. Periksa Firestore Rules.");
    });
  });
}
