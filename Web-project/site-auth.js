import { observeAuth } from "./firebase.js";

const loginLink = document.getElementById("googleLoginLink");
const profileLink = document.getElementById("signedInProfileLink");

observeAuth((user) => {
  if (!loginLink || !profileLink) return;
  loginLink.classList.toggle("hidden", Boolean(user));
  profileLink.classList.toggle("hidden", !user);
  if (user) profileLink.textContent = user.displayName ? `Profil · ${user.displayName}` : "Profil anggota";
});
