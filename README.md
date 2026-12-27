# VibeCodeJogja

**Local Roots, Global Reach** — Komunitas _vibe coding_ Yogyakarta untuk warga lokal, diaspora Jogja, dan kolaborator global.

Platform ini merupakan fork dari `julianromli/vibedevid` yang diadaptasi untuk domain produksi **https://jogjavibecode.my.id**.

## Rekomendasi Stack Mudah & Gratis

| Kebutuhan         | Layanan Rekomendasi                              | Catatan                                                                    |
| :---------------- | :----------------------------------------------- | :------------------------------------------------------------------------- |
| **Hosting App**   | Cloudflare Workers (Free Tier)                   | Sudah dikonfigurasi di `wrangler.jsonc` dengan Nitro `cloudflare_module`.  |
| **Database**      | Neon Postgres atau Supabase Postgres (Free Tier) | Pakai koneksi `DATABASE_URL` (atau pasang Hyperdrive sendiri nanti).       |
| **Email OTP**     | Resend (Free Tier)                               | Wajib di produksi; di lokal kode OTP dicetak di log server jika kosong.    |
| **Upload Gambar** | UploadThing (Free Tier)                          | Opsional untuk upload screenshot/avatar; browse data tetap jalan tanpanya. |

## Tech Stack

- **Framework:** TanStack Start (Vite + Nitro) + `@tanstack/react-router`
- **Database:** PostgreSQL 15+ dengan Drizzle ORM (`drizzle.config.ts`)
- **Auth:** Better Auth email OTP (`/api/auth/*`) + onboarding claim username
- **Styling:** Tailwind CSS v4 + Radix UI + shadcn/ui — tema **Warm Night Studio** (dark-first warm charcoal `#171412` + aksen amber `#e0a43b`, light mode hangat `#f8f6f2`) di `app/globals.css` dan `lib/theme-script.ts`.
- **Beranda Portal 3 Kolom:** Beranda (`/`) menggunakan tata letak 3 kolom bersih bergaya DEV.to (`components/home/community-portal-home.tsx`, data di `lib/server/home-community.ts`): rail kiri (sapaan polos _Sugeng Rawuh_, navigasi komunitas, dan daftar kategori karya), feed tengah (**Top Artikel** dan **Showcase Karya Komunitas**), serta rail kanan (**Top Kontributor Artikel**, **Event Terdekat**, **Resources & Tools Pilihan**, dan **Ringkasan Komunitas**).
- **i18n:** `react-i18next` (`id` default, `en`) via cookie `vcj_locale` (`lib/locale.ts`)
- **Testing & Quality:** Vitest, TypeScript, Ultracite/Biome (`biome.jsonc`)

## Struktur Penting (MVP Tahap 2A–2B)

- **Route Utama PRD:**
  - `/` — Beranda
  - `/showcase` — Galeri proyek (`app/routes/showcase.tsx`, juga tetap tersedia di `/project/list`)
  - `/resources` — Direktori Resources & Tools (`app/routes/resources.tsx`, `components/resources/resources-directory-client.tsx`) dengan pencarian, filter Kategori & Model Harga, dan form submit `pending` → moderasi admin
  - `/events` — Daftar event hybrid (`app/routes/events.tsx`, juga tetap tersedia di `/event/list`) dengan label `Offline (Jogja)` / `Online (Global)` dan format waktu **WIB & UTC**
  - `/members` — Direktori member (`app/routes/members.tsx`, `components/members/members-directory-client.tsx`) dengan filter Origin Badge, Role Tags, dan Open-to-Collab
  - `/about` — Manifesto _Local Roots, Global Reach_, kode etik komunitas, dan panduan kontribusi (`app/routes/about.tsx`)
  - `/code-of-conduct` — Kode Etik komunitas VibeCodeJogja (bilingual ID/EN, `app/routes/code-of-conduct.tsx`)
  - `/dashboard?tab=resources-approval` — Antrean moderasi Resources & Tools untuk admin/moderator (`app/(admin)/dashboard/boards/resources-approval/page.tsx`)
- `scripts/migrations/14_article_reactions_and_requote.sql` — Migrasi SQL idempoten untuk:
  - Kolom `posts.quoted_post_id` (fitur requote / tanggapi artikel melalui `/blog/editor?quote=<slug>`).
  - Tabel `post_reactions` (reaksi ikon bersih `like`, `helpful`, `inspiring` pada artikel di `/blog/$slug`).
- `lib/actions/post-reactions.ts` & `lib/actions/post-reactions.functions.ts` — Server actions toggle reaksi artikel dengan auth & suspension guard.
- `lib/server/post-reactions-public.ts` — Query ringkasan reaksi artikel dan konteks requote/tanggapan.
- `lib/taxonomy.ts` — Taksonomi resmi PRD (kategori proyek, tag geografis, AI builders, core stack, origin badge, role tags, kategori & filter resources).
- `lib/actions/resources.ts` & `lib/actions/resources.functions.ts` — Server actions Resources & Tools dengan guard `requireUser`, `mutationBlockReason`, dan `requireStaffUser`.
- `lib/server/resources-public.ts` & `lib/server/members-public.ts` — Query publik direktori Resources dan Members.
- `scripts/migrations/13_vibecodejogja_mvp.sql` — Migrasi SQL idempoten MVP:
  - Kolom baru di `users`: `origin_badge`, `role_tags`, `open_to_collab`.
  - Kolom baru di `projects`: `repo_url`.
  - Tabel baru `resources` untuk direktori Resources & Tools + alur moderasi (`pending` / `approved` / `rejected`).
  - Upsert 6 kategori proyek PRD ke tabel `categories`.
- `lib/db/schema/app.ts` — Skema Drizzle yang sudah disinkronkan dengan migrasi terbaru.
- `lib/seo/site-url.ts` — Konfigurasi domain kanonikal `https://jogjavibecode.my.id`.

## Menjalankan Secara Lokal

1. Pastikan **Bun** terpasang, lalu install dependensi:

```bash
bun install
```

2. Salin variabel lingkungan:

```bash
cp .env.example .env.local
```

3. Isi `DATABASE_URL` (Postgres lokal, Docker, Neon, atau Supabase) dan `BETTER_AUTH_SECRET`, lalu jalankan migrasi & dev server:

```bash
bun run migrate:schema
bun run dev
```

## Deploy ke VPS (`jogjavibecode.my.id`)

Aplikasi mendukung preset Nitro `node_server` untuk dijalankan langsung di VPS (di belakang Nginx/Caddy reverse proxy):

1. Clone repo di VPS dan install dependensi:

```bash
bun install --frozen-lockfile
```

2. Buat `.env.local` dari `.env.example` dan isi `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL=https://jogjavibecode.my.id`, `SITE_URL=https://jogjavibecode.my.id`, serta `RESEND_API_KEY` & `EMAIL_FROM` (wajib untuk OTP produksi).

3. Jalankan migrasi dan build VPS:

```bash
bun run migrate:schema
bun run build:vps
```

4. Jalankan server produksi (default port `3000`, bisa diatur lewat `PORT` dan `HOST`):

```bash
bun run start:vps
```

5. Arahkan reverse proxy (Nginx/Caddy) domain `jogjavibecode.my.id` ke `http://127.0.0.1:3000`.

6. **Mengangkat Admin Pertama** (setelah akun pertama login & claim username):

```sql
UPDATE users SET role = 0 WHERE username = 'username_admin_kamu';
```

Nilai role: `0` = Admin (akses penuh seluruh board), `1` = Moderator (akses board moderasi: `events-approval`, `resources-approval`, `testimonials`, `comments`, `videos`), `2` = Member biasa.

## Verifikasi

```bash
bun run lint:fix
bun run typecheck
bun run test
```

Untuk menguji sifat idempoten seluruh file migrasi SQL di `scripts/migrations/`, set `MIGRATION_TEST_DATABASE_URL` ke database Postgres kosong/sementara saat menjalankan `bun run test`.
