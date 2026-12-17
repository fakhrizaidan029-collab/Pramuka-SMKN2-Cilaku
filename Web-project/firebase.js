import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import {
  collection,
  doc,
  getDoc,
  getFirestore,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
import { firebaseConfig, firebaseConfigured } from "./firebase-config.js";

let app = null;
let auth = null;
let db = null;

if (firebaseConfigured) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
}

export { app, auth, db, firebaseConfigured };

export function observeAuth(callback) {
  if (!firebaseConfigured || !auth) {
    callback(null, new Error("Konfigurasi Firebase belum diisi."));
    return () => {};
  }

  return onAuthStateChanged(auth, (user) => callback(user, null), (error) => callback(null, error));
}

export async function signInWithGoogle() {
  if (!firebaseConfigured || !auth) throw new Error("Konfigurasi Firebase belum diisi.");
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const result = await signInWithPopup(auth, provider);
  const profile = await ensureUserProfile(result.user);
  return { user: result.user, profile };
}

export async function ensureUserProfile(user) {
  if (!db || !user) throw new Error("Akun Firebase tidak tersedia.");
  const profileRef = doc(db, "users", user.uid);
  const snapshot = await getDoc(profileRef);
  const existing = snapshot.exists() ? snapshot.data() : {};
  const initialName = user.displayName || user.email?.split("@")[0] || "Anggota Ambalan";

  const profile = {
    uid: user.uid,
    fullName: existing.fullName || initialName,
    email: user.email || existing.email || "",
    photoURL: existing.photoURL || user.photoURL || "",
    nta: existing.nta || "",
    birthDate: existing.birthDate || "",
    gender: existing.gender || "",
    ambalan: existing.ambalan || "Teuku Umar / Cut Nyak Dhien",
    sku: existing.sku || "",
    councilRole: existing.councilRole || "",
    classMajor: existing.classMajor || "",
    phone: existing.phone || "",
    address: existing.address || ""
  };

  await setDoc(profileRef, {
    ...profile,
    createdAt: existing.createdAt || serverTimestamp(),
    updatedAt: serverTimestamp()
  }, { merge: true });

  return profile;
}

export async function saveProfileFields(user, updates) {
  if (!db || !user) throw new Error("Harus masuk untuk menyimpan profil.");
  const editableFields = ["fullName", "birthDate", "gender", "ambalan", "sku", "classMajor", "phone", "address", "photoURL"];
  const safeUpdates = Object.fromEntries(
    Object.entries(updates).filter(([key, value]) => editableFields.includes(key) && typeof value === "string")
  );
  await setDoc(doc(db, "users", user.uid), {
    ...safeUpdates,
    uid: user.uid,
    updatedAt: serverTimestamp()
  }, { merge: true });
}

export async function saveAttendanceRecord(user, record) {
  if (!db || !user) throw new Error("Harus masuk untuk menyimpan absensi.");
  const attendanceRef = collection(db, "users", user.uid, "attendance");
  const recordId = String(record.id || Date.now());
  const { photo, ...textRecord } = record;
  await setDoc(doc(attendanceRef, recordId), {
    ...textRecord,
    id: recordId,
    userId: user.uid,
    email: user.email || "",
    userName: record.userName || user.displayName || "Anggota Ambalan",
    createdAt: serverTimestamp()
  });
  return recordId;
}

export function watchAttendance(user, callback, onError = () => {}) {
  if (!db || !user) return () => {};
  const records = collection(db, "users", user.uid, "attendance");
  const recordsQuery = query(records, orderBy("createdAt", "desc"));

  return onSnapshot(recordsQuery, (snapshot) => {
    const data = snapshot.docs.map((item) => {
      const record = item.data();
      return {
        ...record,
        id: item.id,
        createdAt: record.createdAt?.toDate?.().toISOString() || null
      };
    });
    callback(data);
  }, onError);
}

export async function logout() {
  if (auth) await signOut(auth);
}

window.ambalanFirebase = {
  configured: firebaseConfigured,
  signInWithGoogle,
  ensureUserProfile,
  saveProfileFields,
  saveAttendanceRecord,
  logout
};

export function watchUserDirectory(callback, onError = () => {}) {
  const usersQuery = query(
    collection(db, "directory"),
    orderBy("fullName")
  );

  return onSnapshot(
    usersQuery,
    (snapshot) => {
      callback(snapshot.docs.map((item) => ({
        ...item.data(),
        uid: item.id
      })));
    },
    onError
  );
}

await setDoc(doc(db, "directory", user.uid), {
  uid: user.uid,
  fullName: profile.fullName || user.displayName || "Anggota Ambalan",
  email: user.email || "",
  ambalan: profile.ambalan || "Teuku Umar / Cut Nyak Dhien",
  classMajor: profile.classMajor || "",
  updatedAt: serverTimestamp()
}, { merge: true });


