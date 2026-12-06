# Writeup Tracker — Tugas 11

Semua orang dapat membaca writeup dan profil pemilik tanpa akun. Hanya **satu admin** yang dapat menambah, mengubah, atau menghapus writeup serta memperbarui profil. Data Pekan 10 tetap tersedia; migrasi menambah tabel `users` dan `profiles`.

## Menjalankan aplikasi

Gunakan branch `tugas-11` pada repo ini dan [frontend React](https://github.com/zoovasoup/webpro). Prasyarat: Bun, Node 24.9+ untuk Jest, Docker Compose, OpenSSL, Bash. Contoh ini hanya untuk pengembangan lokal.

1. Pertahankan `.env` dari Tugas 10. Jika ini instalasi baru, buat konfigurasi database sekali:

   ```sh
   if [ ! -e .env ]; then
     password=$(openssl rand -hex 24)
     (umask 077; printf 'POSTGRES_PASSWORD=%s\nDATABASE_URL=postgresql://tracker:%s@127.0.0.1:5436/writeups\n' "$password" "$password" > .env)
     unset password
   fi
   ```

2. Tambahkan dua rahasia **berbeda**, jika belum ada. Jangan bagikan `.env`, menaruh kunci di variabel `VITE_*`, atau mengirimkannya ke browser.

   ```sh
   chmod 600 .env
   for key in JWT_SECRET ADMIN_SETUP_KEY; do
     grep -q "^${key}=" .env || printf '\n%s=%s\n' "$key" "$(openssl rand -hex 32)" >> .env
   done
   docker compose up -d --wait
   bun install --frozen-lockfile
   bunx prisma migrate deploy
   bunx prisma generate
   bun run start:dev
   ```

3. Di terminal backend kedua, jalankan `bun run admin:register` **sekali**. Masukkan kata sandi pilihan sendiri (minimal 12 karakter, maksimum 72 byte). Tidak ada password bawaan. Skrip mengirim `POST /auth/register` dengan `X-Setup-Key` ke loopback. Sesudah berhasil, hapus baris `ADMIN_SETUP_KEY` dari `.env` dan mulai ulang API untuk menonaktifkan registrasi. Walaupun kunci belum dihapus, database menolak akun kedua.
4. Di repo frontend: `npm ci` lalu `npm run dev`. Buka `/login.html` pada alamat Vite untuk masuk sebagai admin; halaman itu mengembalikan ke halaman asal. Daftar writeup dan profil terbuka untuk umum. Setelah masuk, header menampilkan aksi tambah, ubah, dan hapus writeup serta **Ubah profil** di `/profile.html`. **Keluar admin** menghapus token; token berlaku 15 menit di `sessionStorage` tab dan hilang saat tab ditutup.

## Kontrak dan keamanan

| Akses | Endpoint | Perilaku |
| --- | --- | --- |
| Publik | `GET /writeups`, `GET /writeups/:id`, `GET /profile` | Baca daftar, detail, dan profil pemilik. Profil dibuat dari nilai bawaan saat pertama kali dibaca |
| Setup sekali | `POST /auth/register` | Body `{ "password": "…" }`; kunci setup wajib. 403 jika tidak sah, 409 jika admin sudah ada. |
| Login admin | `POST /auth/login` | Body `{ "password": "…" }`; mengembalikan `accessToken` yang berlaku 15 menit. |
| Admin | `POST /writeups`, `PATCH /writeups/:id`, `DELETE /writeups/:id`, `PUT /profile` | Memerlukan `Authorization: Bearer <accessToken>`; token hilang, kedaluwarsa, atau tidak valid menghasilkan 401. `PUT /profile` mengganti seluruh profil (`name`, `headline`, `bio`, `github`, `instagram`, `x`); tautan harus kosong atau URL `https` |

`src/auth/` menangani registrasi, bcrypt (cost 12), JWT HS256, dan guard. `src/main.ts` memasang Helmet. Login dan registrasi dibatasi lima permintaan per menit per IP per endpoint pada proses API ini. Prisma meneruskan nilai lewat parameter kueri, bukan merangkai SQL dari input. Token berada di `sessionStorage` tab, bukan cookie yang dikirim otomatis pada permintaan lintas situs; skrip yang berjalan di origin yang sama tetap dapat membacanya, jadi XSS tetap harus dicegah. Logout lokal tidak mencabut token yang sudah disalin; token itu tetap berlaku sampai kedaluwarsa.

## Verifikasi dan pengumpulan

- `bun run build`, `bun run lint`, `bun run test --runInBand`, `bun run test:e2e --runInBand`. Tes e2e menggunakan database sementara di Compose; tidak mendaftarkan admin di database aplikasi.
- [Laporan Tugas 11 (PDF)](docs/tugas-11.pdf) · [Screenshot asli](docs/screenshots/week-11/). Nilai token dan bagian sensitif hash disamarkan. Bukti diambil dari database demo terpisah.
- Untuk membandingkan tugas sebelumnya, lihat branch `tugas-9` (array) dan `tugas-10` (PostgreSQL + Prisma).
