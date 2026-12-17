import { ensureUserProfile, firebaseConfigured, logout, observeAuth, saveProfileFields } from "./firebase.js";

const page = document.body;
const status = document.getElementById("profileAuthStatus");
const signOutButton = document.getElementById("profileSignOut");
const form = document.getElementById("profileEditForm");
const modal = document.getElementById("profileEditModal");
const modalStatus = document.getElementById("profileModalStatus");
const saveButton = document.getElementById("profileSaveButton");
const photoInput = document.getElementById("profilePhotoInput");
const photoButton = document.getElementById("profilePhotoButton");
let selectedPhotoData = "";
let activeUser = null;

function setField(key, value, fallback = "Belum diatur") {
  const element = document.querySelector(`[data-profile-field="${key}"]`);
  if (!element) return;
  element.textContent = value || fallback;
  element.classList.toggle("empty", !value);
}

function setFormValues(profile, user) {
  const values = {
    fullName: profile.fullName || user.displayName || "",
    birthDate: profile.birthDate || "",
    gender: profile.gender || "",
    email: profile.email || user.email || "",
    ambalan: profile.ambalan || "Teuku Umar / Cut Nyak Dhien",
    sku: profile.sku || "",
    classMajor: profile.classMajor || "",
    phone: profile.phone || "",
    address: profile.address || ""
  };

  for (const [key, value] of Object.entries(values)) {
    const field = form.elements.namedItem(key);
    if (field) field.value = value;
    setField(key, value, key === "ambalan" ? "Teuku Umar / Cut Nyak Dhien" : undefined);
  }
  setField("photoStatus", profile.photoURL ? (profile.photoURL === user.photoURL ? "Foto Google" : "Foto pilihan") : user.photoURL ? "Foto Google" : "Belum ada foto", "Belum ada foto");

  document.getElementById("profileName").textContent = values.fullName || "Anggota Ambalan";
  document.getElementById("profileSubtitle").textContent = values.email || "Profil anggota Ambalan";
  const image = document.getElementById("profileGooglePhoto");
  const icon = document.getElementById("profileAvatarIcon");
  if (profile.photoURL || user.photoURL) {
    image.src = profile.photoURL || user.photoURL;
    image.hidden = false;
    icon.hidden = true;
  } else {
    image.removeAttribute("src");
    image.hidden = true;
    icon.hidden = false;
  }
}

function openEditor() {
  modal.classList.remove("hidden");
  document.body.classList.add("profile-modal-open");
  modalStatus.textContent = "";
  form.elements.namedItem("fullName").focus();
}
function closeEditor() {
  modal.classList.add("hidden");
  document.body.classList.remove("profile-modal-open");
}

document.getElementById("profileEditOpen")?.addEventListener("click", openEditor);
photoButton?.addEventListener("click", () => photoInput?.click());
photoInput?.addEventListener("change", async () => {
  const file = photoInput.files?.[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) { status.textContent = "Pilih file gambar (JPG, PNG, atau WebP)."; photoInput.value = ""; return; }
  try {
    selectedPhotoData = await compressPhoto(file);
    const image = document.getElementById("profileGooglePhoto");
    image.src = selectedPhotoData; image.hidden = false;
    document.getElementById("profileAvatarIcon").hidden = true;
    status.textContent = "Foto dipilih. Tekan Simpan perubahan di Edit profil untuk menyimpan.";
  } catch (error) {
    console.error("Photo processing failed:", error);
    status.textContent = "Foto tidak dapat dibaca. Coba pilih gambar lain.";
    photoInput.value = "";
  }
});
document.getElementById("profileEditClose")?.addEventListener("click", closeEditor);
modal?.addEventListener("click", (event) => { if (event.target === modal) closeEditor(); });
document.addEventListener("keydown", (event) => { if (event.key === "Escape" && !modal.classList.contains("hidden")) closeEditor(); });

function compressPhoto(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("File gambar gagal dibaca."));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("Format gambar tidak didukung."));
      image.onload = () => {
        const maxSide = 256;
        const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.72));
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
if (!firebaseConfigured) {
  status.textContent = "Firebase belum dikonfigurasi. Lengkapi firebase-config.js untuk mengedit profil.";
} else {
  observeAuth(async (user) => {
    if (!user) {
      window.location.replace(`login.html?next=${encodeURIComponent("profile.html")}`);
      return;
    }
    activeUser = user;
    try {
      const profile = await ensureUserProfile(user);
      setFormValues(profile, user);
      status.textContent = "Profil berhasil dimuat.";
      page.classList.add("profile-ready");
    } catch (error) {
      console.error("Profile load failed:", error);
      status.textContent = "Profil belum dapat dimuat. Periksa koneksi Firestore dan Security Rules.";
      page.classList.add("profile-ready");
    }
  });
}

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!activeUser) {
    modalStatus.textContent = "Masuk dengan Google terlebih dahulu untuk menyimpan profil.";
    return;
  }
  const formData = new FormData(form);
  const keys = ["fullName", "birthDate", "gender", "ambalan", "sku", "classMajor", "phone", "address"];
  const updates = Object.fromEntries(keys.map((key) => [key, String(formData.get(key) || "").trim()]));
  if (selectedPhotoData) updates.photoURL = selectedPhotoData;
  if (!updates.fullName) {
    modalStatus.textContent = "Nama lengkap harus diisi.";
    form.elements.namedItem("fullName").focus();
    return;
  }

  saveButton.disabled = true;
  saveButton.innerHTML = "<i class='bx bx-loader-alt bx-spin'></i> Menyimpan…";
  modalStatus.textContent = "Menyimpan perubahan…";
  try {
    await saveProfileFields(activeUser, updates);
    setFormValues({ ...updates, email: activeUser.email, photoURL: updates.photoURL || activeUser.photoURL }, activeUser);
    status.textContent = "Profil berhasil diperbarui.";
    selectedPhotoData = "";
    if (photoInput) photoInput.value = "";
    closeEditor();
  } catch (error) {
    console.error("Profile save failed:", error);
    modalStatus.textContent = "Gagal menyimpan. Periksa Firestore Rules dan koneksi internet.";
  } finally {
    saveButton.disabled = false;
    saveButton.innerHTML = "<i class='bx bx-save'></i> Simpan perubahan";
  }
});

signOutButton?.addEventListener("click", async () => {
  signOutButton.disabled = true;
  try {
    await logout();
    window.location.replace("index.html");
  } catch (error) {
    console.error("Sign-out failed:", error);
    signOutButton.disabled = false;
  }
});






