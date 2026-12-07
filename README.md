# SiVentilasi — Sistem Informasi Inspeksi dan Pemantauan Ventilasi Rumah

**SiVentilasi** adalah aplikasi web berbasis **Next.js (App Router)**, **Prisma ORM**, dan **MySQL** yang dirancang untuk membantu petugas Sanitarian, petugas Kesehatan Lingkungan, serta mahasiswa Sanitasi Lingkungan dalam mendigitalisasi pencatatan, pengelolaan, analisis statistik, rekomendasi perbaikan, dan pelaporan hasil inspeksi kondisi ventilasi rumah.

> **Catatan Operasional:** Kategori **Memadai** dan **Terbatas** dalam aplikasi ini merupakan kategori pencatatan operasional untuk memantau kondisi rumah, bukan penetapan pemenuhan standar kesehatan secara hukum ataupun diagnosis medis/pengukuran kualitas udara laboratorium.

---

## Tujuan Aplikasi

1. Mendigitalisasi pencatatan hasil inspeksi ventilasi rumah dari kertas ke basis data terstruktur.
2. Memudahkan petugas memasukkan data hasil pemeriksaan di lapangan maupun di puskesmas.
3. Menyimpan data inspeksi secara aman dan terstruktur di database MySQL.
4. Menghitung jumlah dan persentase kondisi ventilasi rumah secara otomatis langsung dari database.
5. Menampilkan hasil inspeksi dalam bentuk grafik interaktif dan dashboard pemantauan.
6. Memberikan rekomendasi perbaikan otomatis yang tetap dapat disesuaikan oleh petugas.
7. Mempermudah pemantauan rumah yang membutuhkan tindak lanjut serta ekspor laporan.

---

## Teknologi yang Digunakan

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Lucide React, Recharts, React Hook Form, Zod, Sonner, date-fns
- **Backend & Database:** Next.js Server Actions & Route Handlers, Prisma ORM, MySQL
- **Keamanan & Autentikasi:** `bcryptjs` (hash password) & `jose` (signed HTTP-only session token)
- **Ekspor Laporan:** SheetJS (`xlsx`), `jspdf` + `jspdf-autotable`, CSV (UTF-8), dan Print Browser

---

## Persyaratan Sistem

1. **Node.js** versi LTS (disarankan v20 atau v22) dan `npm`.
2. **MySQL** Server (dapat menggunakan MySQL standalone, XAMPP, Laragon, atau Docker) yang berjalan di port `3306` (atau sesuai konfigurasi Anda).

---

## Cara Instalasi dan Menjalankan Aplikasi

### 1. Siapkan Database MySQL

Pastikan layanan MySQL aktif (misalnya melalui XAMPP Control Panel -> Start **MySQL**). Lalu buat database bernama `siventilasi`:

```sql
CREATE DATABASE IF NOT EXISTS siventilasi CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Konfigurasi File `.env`

Salin file `.env.example` menjadi `.env`:

```bash
cp .env.example .env
```

Lalu sesuaikan isinya di `.env`:

```env
DATABASE_URL="mysql://root:@localhost:3306/siventilasi"
AUTH_SECRET="ganti_dengan_secret_acak_yang_aman_minimal_32_karakter"
```

**Catatan konfigurasi `DATABASE_URL`:**
- Jika MySQL Anda menggunakan password (misal `rahasia`), ubah menjadi: `mysql://root:rahasia@localhost:3306/siventilasi`
- Jika username, host, atau port berbeda: `mysql://USER:PASSWORD@HOST:PORT/siventilasi`
- Jika password mengandung karakter khusus (seperti `@`, `#`, `:`), lakukan URL-encoding terlebih dahulu.

### 3. Install Dependencies

```bash
npm install --legacy-peer-deps
```

### 4. Generate Prisma Client & Jalankan Migration

```bash
npx prisma generate
npx prisma migrate dev --name init
```

### 5. Isi Data Dummy (Seed Database)

```bash
npm run db:seed
```

Perintah ini idempoten (aman dijalankan berulang kali tanpa menggandakan data) dan akan membuat:
- 1 akun **Administrator** (`admin@siventilasi.id`)
- 1 akun **Petugas Sanitarian** (`petugas@siventilasi.id`)
- 20 data inspeksi simulasi demonstrasi UAS (`Rumah 01` s.d. `Rumah 20` pada `Lokasi A`), terdiri dari **8 rumah ventilasi terbatas (40%)** dan **12 rumah ventilasi memadai (60%)**.

### 6. Jalankan Development Server

```bash
npm run dev
```

Buka browser dan akses: `http://localhost:3000`

---

## Akun Demo (Hasil Seed)

| Peran | Email | Password | Hak Akses Utama |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@siventilasi.id` | `Admin123!` | Akses penuh semua data, tambah/edit/hapus inspeksi, kelola pengguna, laporan |
| **Petugas Sanitarian** | `petugas@siventilasi.id` | `Petugas123!` | Lihat data, tambah inspeksi, edit inspeksi milik sendiri & kelola tindak lanjut, laporan |

---

## Daftar Fitur

- **Autentikasi & Otorisasi Server-Side:** Login, logout, proteksi route via middleware & server checks, hashing password dengan bcrypt, kontrol peran ADMIN vs PETUGAS.
- **Dashboard Pemantauan:** 4 kartu statistik real-time dari MySQL, grafik batang, grafik lingkaran, grafik tren tanggal/bulan (Recharts), daftar inspeksi terbaru, dan daftar rumah yang perlu tindak lanjut.
- **Data Inspeksi (CRUD Lengkap):** Pencarian nomor rumah/alamat, filter kondisi ventilasi, filter status tindak lanjut, filter rentang tanggal, pengurutan kolom, pagination, tampilan tabel & kartu mobile, serta konfirmasi sebelum penghapusan.
- **Formulir Inspeksi:** Validasi React Hook Form + Zod berbahasa Indonesia, ID inspeksi otomatis (CUID), serta generator rekomendasi otomatis yang dapat disesuaikan petugas.
- **Detail Inspeksi:** Informasi lengkap rumah, status tindak lanjut, panduan langkah rekomendasi otomatis, dan fitur **Cetak Detail**.
- **Analisis Ventilasi:** 8 indikator statistik aktual, grafik visualisasi, tabel ringkasan indikator, dan interpretasi otomatis berbasis data database.
- **Laporan & Ekspor:** Filter jenis laporan (seluruh inspeksi, berdasarkan tanggal, kondisi ventilasi, perlu tindak lanjut), cetak laporan resmi, ekspor **CSV**, **Excel (.xlsx)**, dan **PDF**.
- **Pengaturan:** Informasi aplikasi (`SiVentilasi v1.0.0`), pembaruan profil & password akun, serta manajemen akun pengguna khusus Administrator.

---

## Struktur Folder Proyek

```text
├── prisma/
│   ├── schema.prisma        # Skema MySQL (User, Inspection, Enums, Index)
│   └── seed.ts              # Script seed 2 akun & 20 data demonstrasi
├── src/
│   ├── actions/             # Server Actions (auth, dashboard, inspection, settings)
│   ├── app/
│   │   ├── (auth)/login/    # Halaman login
│   │   ├── (dashboard)/     # Halaman terproteksi (dashboard, inspeksi, analisis, laporan, pengaturan)
│   │   └── api/health/      # Healthcheck endpoint koneksi database
│   ├── components/          # Komponen UI, layout, grafik, form, tabel
│   ├── lib/                 # Prisma client, auth helper, Zod validations, rekomendasi, utils
│   ├── types/               # Definisi tipe TypeScript
│   └── middleware.ts        # Proteksi route sesi pengguna
├── .env.example             # Contoh konfigurasi environment tanpa kredensial asli
├── vercel.json              # Konfigurasi deployment Vercel (framework & region sin1)
└── package.json
```

---

## Panduan Deploy ke Vercel

Karena server Vercel berjalan di cloud (bukan di laptop lokal), database `localhost:3306` tidak dapat diakses oleh Vercel. Gunakan **Cloud MySQL** yang dapat diakses publik sebelum melakukan deploy.

### 1. Siapkan Database MySQL Cloud
Buat instance MySQL gratis/cloud di salah satu layanan berikut:
- **TiDB Cloud Serverless** (kompatibel MySQL, tersedia paket gratis)
- **Aiven for MySQL** (tersedia paket gratis)
- **Railway MySQL** / **AWS RDS** / **Clever Cloud**

Salin **Connection String** MySQL Anda, misalnya:
```text
mysql://USER:PASSWORD@HOST:PORT/siventilasi?sslaccept=strict
```

### 2. Jalankan Migrasi & Seed ke Database Cloud
Dari komputer Anda (sekali saja sebelum/sesudah deploy), arahkan `DATABASE_URL` ke database cloud tersebut lalu jalankan:

```bash
# PowerShell (Windows)
$env:DATABASE_URL="mysql://USER:PASSWORD@HOST:PORT/siventilasi?sslaccept=strict"
npx prisma migrate deploy
npm run db:seed
```

### 3. Deploy ke Vercel
1. Push repository ke GitHub (`git push origin main`).
2. Buka [vercel.com](https://vercel.com) → **Add New Project** → pilih repository **SIVENTILASI**.
3. Pada bagian **Environment Variables**, tambahkan:
   - `DATABASE_URL`: connection string MySQL cloud Anda.
   - `AUTH_SECRET`: string acak minimal 32 karakter (contoh generate via terminal: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`).
4. Klik **Deploy**. Vercel akan otomatis menjalankan `npm install` (`postinstall` menjalankan `prisma generate`) dan `npm run build` (`prisma generate && next build`).
5. Setelah selesai, cek koneksi database melalui `https://<domain-vercel-anda>/api/health` (harus mengembalikan `{"status":"ok","database":"connected"}`), lalu login di `/login`.

---

## Cara Mengatasi Error Umum

1. **`Can't reach database server at localhost:3306`**
   - Pastikan service MySQL (XAMPP / Laragon / MySQL Server) sudah dijalankan dan berjalan di port `3306`.
2. **`Unknown database 'siventilasi'`**
   - Buat database `siventilasi` terlebih dahulu di phpMyAdmin atau MySQL CLI sebelum menjalankan `npx prisma migrate dev`.
3. **`Authentication failed against database server`**
   - Periksa kembali username dan password pada `DATABASE_URL` di file `.env`.
4. **`Konfigurasi AUTH_SECRET belum diatur`**
   - Pastikan `AUTH_SECRET` di file `.env` (atau Environment Variables di Vercel) terisi minimal 16 karakter (disarankan 32+ karakter acak).
5. **Error SSL atau Koneksi MySQL saat Deploy di Vercel**
   - Pastikan `DATABASE_URL` menggunakan host publik (bukan `localhost`/`127.0.0.1`), firewall database mengizinkan akses publik, dan sertakan parameter SSL sesuai penyedia cloud (`?sslaccept=strict`).
