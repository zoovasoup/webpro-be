# Writeup Tracker — Tugas 10

API NestJS untuk mencatat progres dan catatan tantangan per platform. Pada branch `tugas-9`, data disimpan dalam array. Pada `tugas-10`, `WriteupsService` menggunakan `PrismaService` dan PostgreSQL tanpa mengubah controller atau kontrak API. Frontend React tetap menggunakan `/tracker.html` di repo [webpro](https://github.com/zoovasoup/webpro).

## Menjalankan demo lokal

Prasyarat: Bun, Node.js 24.9+ (untuk Jest), Docker Compose, dan OpenSSL. Gunakan branch `tugas-10` di kedua repo.

1. Di repo backend, siapkan `.env` **hanya jika belum ada**. Perintah berikut membuat kata sandi lokal acak untuk database baru:

   ```sh
   if [ ! -e .env ]; then
     password=$(openssl rand -hex 24)
     (umask 077; printf 'POSTGRES_PASSWORD=%s\nDATABASE_URL=postgresql://tracker:%s@127.0.0.1:5436/writeups\n' "$password" "$password" > .env)
     unset password
   fi
   ```

2. Jalankan PostgreSQL, terapkan migrasi, lalu mulai API:

   ```sh
   docker compose up -d --wait
   bun install --frozen-lockfile
   bunx prisma migrate dev
   bunx prisma generate
   bun run start:dev
   ```

3. Di repo frontend, jalankan `npm ci` dan `npm run dev`. Buka `/tracker.html` pada alamat Vite. Proxy `/api/writeups` mengarah ke `http://127.0.0.1:3000/writeups`. Demo ini lokal dan belum menggunakan autentikasi.

## Memeriksa hasil

- Model: [`prisma/schema.prisma`](prisma/schema.prisma). Migrasi awal membuat tabel `Writeup`, indeks unik `(platform, title)` dengan `citext`, dan empat contoh awal. Data contoh hanya dimasukkan saat migrasi, bukan setiap startup.
- Untuk melihat tabel: `docker compose exec db psql -U tracker -d writeups -c '\d "Writeup"'`.
- Uji persistensi: tambah writeup, ubah statusnya, hentikan dan jalankan ulang Nest, lalu muat ulang tracker. Entri dan status baru tetap ada. Hapus entri dan pastikan `GET /writeups/:id` mengembalikan 404. `docker compose down` menyimpan volume; **jangan gunakan `down -v` jika data ingin dipertahankan**.
- Route: `GET /writeups`, `POST /writeups`, serta `GET`, `PATCH`, dan `DELETE /writeups/:id`. Tanggal pada API tetap `YYYY-MM-DD`. Judul yang sama pada platform yang sama menghasilkan 409 tanpa membedakan kapitalisasi atau spasi tepi. Input tidak valid menghasilkan 400.
- Pemeriksaan: `bun run build`, `bun run lint`, `bun run test --runInBand`, `bun run test:e2e --runInBand`. Tes e2e memerlukan database lokal yang sudah dimigrasi; tes membuat entri unik dan tidak mereset tabel.

## Bukti Tugas 10

[Migrasi](docs/screenshots/week-10/01-migration.png) · [Tabel PostgreSQL](docs/screenshots/week-10/02-table.png) · [Create dan update](docs/screenshots/week-10/03-create-update.png) · [Data setelah restart](docs/screenshots/week-10/04-after-restart.png) · [Desktop](docs/screenshots/week-10/05-desktop.png) · [Mobile](docs/screenshots/week-10/06-mobile.png) · [Delete dan 404](docs/screenshots/week-10/07-delete.png)
