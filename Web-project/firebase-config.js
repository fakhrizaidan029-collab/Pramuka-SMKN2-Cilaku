// Salin konfigurasi Web App dari Firebase Console ke file ini.
// Ganti alamat contoh di bawah dengan email Google khusus admin.
export const adminEmails = ["javkity@gmail.com"];
export const firebaseConfig = {
  apiKey: "AIzaSyBB128O6LwRAlJ0S-lQur9Zhwei1SU2L0Q",
  authDomain: "web-pramuka-f64cb.firebaseapp.com",
  projectId: "web-pramuka-f64cb",
  storageBucket: "web-pramuka-f64cb.firebasestorage.app",
  messagingSenderId: "854428294713",
  appId: "1:854428294713:web:dd8ce6989d120efe80b7e8",
  measurementId: "G-C1G06NJER9"
};

export const firebaseConfigured = Object.values(firebaseConfig).every(
  (value) => value && !value.includes("GANTI_DENGAN")
);


