# SIKERANG — Sistem Informasi Kehilangan Barang
Aplikasi web full-stack + PWA untuk civitas **UIN K.H. Abdurrahman Wahid Pekalongan (UIN Gus Dur)**.
Next.js 15 (App Router) · TypeScript · Tailwind CSS 3 · Lucide · Supabase (Postgres, Auth, Storage, Realtime) · Zod · Serwist (PWA).

## Struktur proyek
```
sikerang/
├─ supabase/schema.sql            ← skema, RLS, trigger, RPC, storage, realtime (jalankan 1x)
├─ supabase/migration_performa.sql   ← OPSIONAL: indeks tambahan untuk database yang sudah berjalan
├─ supabase/migration_denah_baru.sql ← OPSIONAL: sinkronkan laporan lama dengan daftar gedung denah terbaru
├─ .env.example
├─ next.config.mjs                ← PWA (Serwist) + security headers
├─ tailwind.config.ts             ← token warna/font dari prototipe
├─ public/icons/                  ← ikon PWA dari logo resmi (192, 512, maskable)
└─ src/
   ├─ middleware.ts               ← refresh sesi + proteksi /laporkan /aktivitas /profil /chat
   ├─ app/
   │  ├─ layout.tsx, globals.css  ← font, tema anti-silau, CSS prototipe 1:1
   │  ├─ manifest.ts, sw.ts, offline/page.tsx, icon.png, apple-icon.png
   │  ├─ auth/callback/route.ts   ← tujuan email konfirmasi / reset / OAuth Google
   │  ├─ (auth)/ login, register, forgot-password, reset-password
   │  ├─ verify-voucher/[code]/   ← halaman PUBLIK kasir kantin
   │  └─ (app)/                   ← memakai Sidebar desktop + Kerang Kipas HP
   │     ├─ page.tsx (Beranda), katalog/, katalog/[id]/ (detail+klaim+verifikasi)
   │     ├─ laporkan/, aktivitas/, peta/, profil/, chat/, chat/[id]/
   ├─ actions/                    ← Server Actions (Zod): auth, items, claims, chat, profile, voucher
   ├─ components/
   │  ├─ app-shell.tsx            ← Sidebar lipat 250↔86px + logo berputar 90° + Kerang Kipas 6 tombol 50×50
   │  ├─ svg/ (logo, ombak, lencana, ilustrasi barang)
   │  └─ views/ (beranda, katalog, detail, laporkan, aktivitas, peta, profil, chat-room)
   └─ lib/  campus-map.ts (denah K1 & K2 diekstrak 1:1), constants.ts, badges.ts, validators.ts, supabase/*
```

## 1. Menghubungkan ke Supabase
1. Buat project di <https://supabase.com> (gratis).
2. **SQL Editor → New query**, tempel seluruh isi `supabase/schema.sql` → **Run**.
3. **Project Settings → API**: salin `Project URL`, `anon public key`, dan `service_role key`.
4. **Authentication → Providers → Email**: aktifkan, dan **nyalakan "Confirm email"** (wajib agar lencana email kampus tidak bisa dipalsukan).
5. **Authentication → Providers → Google**: aktifkan; isi Client ID/Secret dari Google Cloud Console (OAuth consent + Web client). Salin *Callback URL* Supabase ke "Authorized redirect URIs" Google.
6. **Authentication → URL Configuration**: *Site URL* = domain produksi Anda; tambahkan ke *Redirect URLs*: `http://localhost:3000/**` dan `https://DOMAIN-ANDA/**`.
7. Salin `.env.example` → `.env.local` lalu isi nilainya. Isi `CASHIER_PIN` (mis. 6 digit) untuk kasir kantin.

```bash
npm install
npm run dev        # http://localhost:3000  (PWA dinonaktifkan saat dev)
npm run build && npm start   # uji PWA/service worker pada build produksi
```

## 2. Deploy gratis ke Vercel
1. Push proyek ke GitHub. Di <https://vercel.com> → **Add New → Project** → impor repo (framework terdeteksi Next.js).
2. **Environment Variables**: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `CASHIER_PIN`, `NEXT_PUBLIC_SITE_URL` (domain Vercel Anda).
3. **Deploy**. Lalu tambahkan domain Vercel tsb. ke *Redirect URLs* Supabase (langkah 6 di atas) agar login Google & email berfungsi.

## 3. Memasang sebagai aplikasi HP (PWA)
- **Android/Chrome**: buka situs → menu ⋮ → *Pasang aplikasi*, atau tombol *Pasang Aplikasi di Layar Utama* di halaman Profil.
- **iOS/Safari**: Bagikan → *Tambahkan ke Layar Utama*.
Aplikasi terbuka `standalone` (tanpa address bar). Data pribadi (Supabase API & halaman dinamis) sengaja **tidak** di-cache service worker.

## Keamanan yang diterapkan
- **`secret_hint` tidak pernah keluar ke publik**: hak `SELECT` kolom itu dicabut dari `anon`/`authenticated`; hanya RPC `get_item_secret` (khusus pelapor) yang bisa membacanya. Konsekuensinya `select('*')` pada `items` ditolak — gunakan daftar kolom `ITEM_COLUMNS`.
- Poin & status tidak bisa diubah klien: hanya lewat RPC `approve_claim` (+20 poin, atomik, anti-ganda) dan `claim_canteen_voucher` (cek ≥200, kurangi 200, buat voucher dalam 1 transaksi).
- Kode voucher memakai sufiks acak 6 karakter (bukan 3 digit yang mudah ditebak); penandaan "terpakai" hanya via server (service role) + PIN kasir.
- Pin peta dihitung ulang di server dari gedung terpilih; URL foto divalidasi harus dari folder milik pengguna.
- Redirect pasca-login disaring (anti open-redirect); semua input divalidasi Zod di server.

## Perbedaan dari prototipe statis (disengaja)
- Panel "Simulasi Poin" dihapus (hanya alat uji prototipe); poin kini dari database.
- Judul panel klaim untuk laporan *kehilangan* menjadi "Saya Menemukan Barang Ini" (yang mengajukan klaim di sana adalah penemu, dan penemulah yang mendapat +20 poin).
- Ditambahkan: lonceng notifikasi realtime, halaman `/chat`, tombol "Pasang Aplikasi", dan penggeser tipis pin yang menumpuk pada gedung yang sama.

## Denah & Peta Kampus (versi terbaru)
- Denah Kampus 1 (10 titik gedung/zona) dan Kampus 2 (14 titik) diekstrak 1:1 dari prototipe terbaru → `src/lib/campus-map.ts` (kanvas 800×540).
- Daftar gedung + koordinat pin untuk dropdown **Buat Laporan** ada di `src/lib/constants.ts` (`CAMPUS_BUILDINGS`); server menghitung ulang pin dari nama gedung.
- Alamat Kampus 1: Jl. Kusumabangsa No. 9, Panjang Baru, Pekalongan.
- Jika database Anda sudah berisi laporan dengan nama gedung versi lama, jalankan `supabase/migration_denah_baru.sql` sekali. Database baru tidak perlu.

## Kinerja navigasi (perpindahan tab terasa instan)
- Semua tab (Beranda, Katalog, Laporkan, Aktivitas, Peta, Profil) memakai `next/link` dengan `prefetch={true}`, baik di sidebar desktop maupun Kerang Kipas HP; shell juga memanaskan semua tab saat pertama tampil.
- `next.config.mjs` → `experimental.staleTimes` (dynamic 30 dtk, static 180 dtk): halaman hasil prefetch dipakai ulang oleh router, bukan dibuang seperti default Next 15.
- `(app)/loading.tsx` menampilkan skeleton seketika; sidebar/navbar tidak dimuat ulang karena berada di layout.
- Sesi divalidasi **sekali** per permintaan di `middleware.ts` (tamu tanpa cookie sesi: nol panggilan jaringan). ID terverifikasi diteruskan lewat header internal `x-sk-uid` (header kiriman klien selalu dibuang), sehingga layout/halaman tidak memanggil Supabase Auth lagi — hanya 1 RPC `get_my_profile` yang dipakai bersama (di-cache per permintaan).
- Query halaman dijalankan paralel (`Promise.all`): Aktivitas 3 query sekaligus (jumlah klaim masuk kini 1 query join), Detail mengambil laporan + pengguna bersamaan; daftar Beranda/Katalog/Peta tanpa join profil; `getItem` di-cache agar `generateMetadata` tidak query ganda.
- Tindakan yang mengubah data (Server Actions) tetap memverifikasi sesi langsung ke Supabase.

## Halaman Poin & Hadiah, Tentang Aplikasi, Kebijakan Privasi
Tiga halaman khusus (desain dari prototipe terbaru), dibuka dari menu **Profil**; breadcrumb "Profil Pengguna / …" dan tombol "Kembali ke Profil".
- `/poin-hadiah` — saldo poin asli, alur 4 langkah, hadiah Voucher Rp 10.000 (klaim + QR), daftar voucher, 4 lencana. Bisa dibaca tamu.
- `/tentang` — hero dengan logo resmi, latar belakang & filosofi logo, 6 fitur, cakupan Kampus 1 & 2, kontak pengelola.
- `/kebijakan-privasi` — komitmen privasi + 6 klausul, kontak pengelola.
- **Data kontak/identitas ada di `src/lib/site-config.ts`** — isi bagian bertanda `GANTI` sebelum rilis (juga `privacyLastUpdated`, versi, dan aturan poin/voucher).
