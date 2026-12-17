# Menyiapkan Firebase untuk Web Ambalan

Proyek ini memakai Firebase Authentication untuk masuk dengan Google dan Cloud Firestore untuk menyimpan profil serta riwayat absensi per akun. Firebase Web SDK dimuat dari CDN; tidak perlu memasang paket npm.

## 1. Buat dan hubungkan proyek Firebase

1. Buat proyek di [Firebase Console](https://console.firebase.google.com/).
2. Tambahkan aplikasi Web dari pengaturan proyek, lalu salin objek `firebaseConfig`.
3. Buka `firebase-config.js` dan ganti nilai `apiKey`, `authDomain`, `projectId`, serta `appId` dengan nilai dari aplikasi Web Anda.
4. Di **Authentication → Sign-in method**, aktifkan **Google**.
5. Di **Authentication → Settings → Authorized domains**, tambahkan domain situs Anda. Tambahkan `localhost` saat menguji di komputer jika belum tersedia.
6. Buat database **Cloud Firestore**.
7. Buka **Firestore Database → Rules**, salin isi `firestore.rules`, lalu tekan **Publish**.

Aturan yang disertakan membatasi data agar setiap anggota hanya membaca dan mengubah dokumen miliknya sendiri. Data profil berada di `users/{uid}`; absensi berada di `users/{uid}/attendance/{id}`.

## 2. Jalankan lokal

Jangan membuka halaman dengan alamat `file://`. Jalankan server web lokal dari folder proyek, misalnya melalui ekstensi Live Server di VS Code, lalu buka alamat `http://localhost:...` yang ditampilkan. Pastikan `localhost` diizinkan sebagai domain autentikasi.

## 3. Publikasikan dengan Firebase Hosting (opsional)

Pasang Firebase CLI, masuk dengan akun Firebase, lalu dari folder proyek jalankan:

```sh
firebase login
firebase deploy
```

Konfigurasi `firebase.json` sudah mengarah ke folder ini dan `firestore.rules`. Pastikan database Firestore telah dibuat sebelum deploy aturan.

## Yang tersinkron

- Nama, email, dan foto Google mengisi data awal profil secara otomatis.
- Isian profil tambahan tersimpan ke Firestore saat halaman profil/absensi memperbarui data.
- Absensi baru dan riwayat teks lama dapat disalin ke Firestore akun yang sedang masuk.
- Foto profil dapat dipilih dari halaman profil; gambar dikecilkan ke 256 px dan disimpan sebagai data kecil pada dokumen Firestore milik pengguna.\n- Bukti foto absensi tetap disimpan di browser perangkat. Foto tidak diunggah ke Firebase Storage.
- Riwayat tersimpan terpisah untuk tiap akun Google.

Panel admin yang sudah ada pada aplikasi tetap berjalan pada perangkat dan akun yang sedang dibuka. Aturan aman saat ini tidak memberikan akses admin untuk membaca data seluruh akun. Untuk dasbor lintas anggota dibutuhkan aturan peran admin yang tepercaya melalui backend atau Firebase custom claims.

## Catatan paket gratis

Firebase menyediakan paket tanpa biaya dengan batas pemakaian. Kuota dan aturan penagihan dapat berubah; periksa halaman harga Firestore dan paket Firebase sebelum digunakan dalam skala besar. Jika melebihi kuota gratis, layanan dapat berhenti berfungsi untuk sisa periode sesuai ketentuan Firebase.


## Menetapkan akun admin absensi

Buka `firebase-config.js` dan ganti email contoh pada `adminEmails` dengan alamat Google admin, misalnya:

```js
export const adminEmails = ["admin-sekolah@gmail.com"];
```

Untuk beberapa admin, pisahkan alamat dengan koma. Setelah itu login di aplikasi menggunakan akun Google yang terdaftar. Hanya akun tersebut yang akan melihat menu dan panel admin absensi.
