<div align="center">
  <img src="public/og-image.png" alt="Jogja Vibe Code — Local Roots, Global Reach" width="100%" />

  <h1>Jogja Vibe Code</h1>

  <p><strong>Local Roots, Global Reach</strong></p>
  <p>
    Ruang kolaborasi komunitas <em>vibe coding</em> yang berakar di Yogyakarta dan terbuka untuk warga lokal, diaspora Jogja, serta kontributor global.
  </p>

  <p>
    <a href="https://jogjavibecode.my.id"><img src="https://img.shields.io/badge/Live-jogjavibecode.my.id-e0a43b?style=flat-square" alt="Live Site" /></a>
    <img src="https://img.shields.io/badge/Stack-TanStack%20Start-171412?style=flat-square" alt="TanStack Start" />
    <img src="https://img.shields.io/badge/Database-PostgreSQL-336791?style=flat-square" alt="PostgreSQL" />
    <img src="https://img.shields.io/badge/Bahasa-ID%20%7C%20EN-4b5563?style=flat-square" alt="Bilingual ID/EN" />
    <img src="https://img.shields.io/badge/Runtime-Bun-f472b6?style=flat-square" alt="Bun" />
  </p>

  <p>
    <a href="https://jogjavibecode.my.id">Kunjungi Website</a> &bull;
    <a href="#fitur-utama">Fitur Utama</a> &bull;
    <a href="#tech-stack">Tech Stack</a> &bull;
    <a href="#menjalankan-secara-lokal">Jalankan Lokal</a> &bull;
    <a href="#deploy-ke-vps-jogjavibecodemyid">Deploy VPS</a> &bull;
    <a href="#berkontribusi">Berkontribusi</a>
  </p>
</div>

---

## Sugeng Rawuh di Jogja Vibe Code

**Jogja Vibe Code** adalah platform web komunitas untuk berbagi karya, menulis catatan belajar, bertukar _tools_ dan _template open-source_, hingga bertemu dalam _kopdar offline_ di Yogyakarta maupun sesi _online_ lintas zona waktu.

Platform ini dirancang untuk tiga kelompok anggota yang saling terhubung:

- **Warga Lokal Jogja** — Developer, desainer, mahasiswa, _vibe coder_ pemula, dan pelaku UMKM di DIY yang ingin belajar, memamerkan karya, dan ikut temu komunitas langsung.
- **Diaspora Jogja** — Warga atau alumni Yogyakarta di luar daerah maupun luar negeri yang ingin tetap terhubung dengan ekosistem lokal.
- **Global Citizens** — Penggiat _vibe coding_ internasional yang ingin berdiskusi, bertukar alur kerja AI, dan berkolaborasi lintas zona waktu.

> Platform ini merupakan fork dari proyek _open-source_ [`julianromli/vibedevid`](https://github.com/julianromli/vibedevid) yang dikembangkan dan disesuaikan untuk ekosistem **https://jogjavibecode.my.id**.

---

## Fitur Utama

| Halaman / Modul                                        | Fungsi untuk Komunitas                                                                                                                                                                                                                                                                                                                                                                              |
| :----------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Beranda Portal 3 Kolom (`/`)**                       | Tata letak komunitas bersih dengan banner event _meetup_ terdekat, rail navigasi & kategori karya, feed **Artikel Terbaru** (artikel terbaru tampil paling atas sebagai headline) & **Showcase**, serta panel **Top Kontributor Artikel**, **Event Terdekat**, **Resources Pilihan**, dan ringkasan statistik (`components/home/community-portal-home.tsx`).                                        |
| **Showcase Karya (`/showcase`)**                       | Galeri proyek anggota dengan filter kategori, AI builder/tech stack, cakupan wilayah, bahasa konten, dan sistem _upvote_ (`app/routes/showcase.tsx`).                                                                                                                                                                                                                                               |
| **Artikel, Reaksi & Requote (`/blog`)**                | Ruang menulis cerita, tutorial, dan catatan eksperimen dengan pencarian artikel, filter topik/tag, reaksi ikon (`like`, `helpful`, `inspiring`), serta fitur **requote / tanggapi artikel** melalui `/blog/editor?quote=<slug>`.                                                                                                                                                                    |
| **Kamus Dasar Vibe Coding (`/glossary`)**              | Glosarium dinamis bilingual (ID/EN) dengan **24 istilah awal** ramah pemula (AI & Prompting, Tools & Workflow, Web & Database, Git & Deploy), pencarian cepat, filter kelompok, dan contoh praktis (`app/routes/glossary.tsx`, `components/glossary/glossary-directory-client.tsx`).                                                                                                                |
| **Resources & Tools (`/resources`)**                   | Direktori kurasi _template open-source_, penyedia API, _tools vibe coding_, aset UI, serta _rules & prompts_ dengan filter kategori & model harga. Anggota yang login dapat mengusulkan resource baru (`pending`) untuk ditinjau moderator (`app/routes/resources.tsx`).                                                                                                                            |
| **Event Hybrid (`/events`)**                           | Jadwal _kopdar offline_ di Yogyakarta dan sesi _online_ global dengan label `Offline (Jogja)` / `Online (Global)` serta tampilan waktu **WIB & UTC** (`app/routes/events.tsx`).                                                                                                                                                                                                                     |
| **Direktori Member (`/members`)**                      | Daftar anggota dengan _Origin Badge_ (`Warga Lokal`, `Diaspora`, `Global Citizen`), _Role Tags_, dan status **Open-to-Collab** (`app/routes/members.tsx`).                                                                                                                                                                                                                                          |
| **Kode Etik & Tentang (`/code-of-conduct`, `/about`)** | Manifesto _Local Roots, Global Reach_, pedoman diskusi & kolaborasi komunitas (bilingual ID/EN), serta cara ikut berkontribusi (`app/routes/about.tsx`, `app/routes/code-of-conduct.tsx`).                                                                                                                                                                                                          |
| **Pencarian Global (`Cmd/Ctrl+K`)**                    | Command Palette cepat di navbar (`components/public-command-menu.tsx`) untuk mencari showcase karya, artikel, resources, kamus glosarium, event, dan member sekaligus berpindah halaman atau mengganti tema.                                                                                                                                                                                        |
| **Admin & Moderator Dashboard (`/dashboard`)**         | Panel moderasi untuk mengelola proyek, artikel, event, resource, komentar, video beranda, pengguna, dan kamus glosarium, dilengkapi shortcut langsung di menu profil untuk Admin & Moderator. Pada layar mobile (`< md`), tampil bergaya aplikasi dengan **bottom navigation bar** dan **bottom sheet menu** (`components/admin-panel/mobile-bottom-nav.tsx`, `components/admin-panel/header.tsx`). |

---

## Sistem Akses (RBAC)

Akses dashboard dan seluruh aksi tulis dijaga di sisi server menggunakan peran dari `lib/auth/roles.ts` dan aturan board di `lib/admin/dashboard-tabs.ts`:

| Role ID | Peran                  | Hak Akses                                                                                                            |
| :-----: | :--------------------- | :------------------------------------------------------------------------------------------------------------------- |
|   `0`   | **Admin**              | Akses penuh ke seluruh board dashboard, pengelolaan user & suspend, serta manajemen peran Admin/Moderator.           |
|   `1`   | **Moderator**          | Akses ke board moderasi (`events-approval`, `resources-approval`, `glossary`, `testimonials`, `comments`, `videos`). |
|   `2`   | **Member** _(default)_ | Mengelola proyek, artikel, dan profil milik sendiri, memberi komentar/reaksi, serta mengusulkan event dan resource.  |

---

## Tech Stack

- **Framework:** TanStack Start (Vite + Nitro) + `@tanstack/react-router`
- **Database:** PostgreSQL 15+ dengan Drizzle ORM (`drizzle.config.ts`, `lib/db/schema/app.ts`)
- **Autentikasi:** Better Auth berbasis email OTP (`/api/auth/*`) + **Passkey (WebAuthn)** + sesi aktif 30 hari + onboarding klaim username
- **Tampilan:** Tailwind CSS v4 + Radix UI + shadcn/ui dengan tema **Warm Night Studio** (dark-first warm charcoal `#171412`, aksen amber `#e0a43b`, light mode hangat `#f8f6f2`) di `app/globals.css` dan `lib/theme-script.ts`
- **Dwibahasa (i18n):** `react-i18next` (default `id`, opsi `en`) melalui cookie `vcj_locale` (`lib/locale.ts`, `messages/id.json`, `messages/en.json`)
- **Kualitas Kode & Tes:** Vitest, TypeScript, dan Ultracite/Biome (`biome.jsonc`)
- **Hosting Fleksibel:** Siap berjalan di **VPS** (`NITRO_PRESET=node_server` via `bun run build:vps`) maupun **Cloudflare Workers** (`wrangler.jsonc`)

| Kebutuhan Produksi | Rekomendasi Gratis / Mudah                                                |
| :----------------- | :------------------------------------------------------------------------ |
| **Database**       | Neon Postgres atau Supabase Postgres (Free Tier)                          |
| **Email OTP**      | Resend (Free Tier — wajib di produksi)                                    |
| **Upload Gambar**  | Cloudflare R2 (Free Tier 10 GB, 0 egress — opsional fallback UploadThing) |

---

## Struktur Penting & Migrasi

- `lib/taxonomy.ts` — Taksonomi tunggal kategori proyek, tag, profil member, resources, dan kelompok glosarium.
- `lib/seo/site-url.ts` & `lib/seo/page-meta.ts` — Konfigurasi domain kanonikal `https://jogjavibecode.my.id` serta metadata Open Graph / Twitter.
- `lib/server/r2.ts` & `app/routes/api/upload.ts` — Adapter upload & hapus gambar ke **Cloudflare R2** (SigV4 Web Crypto, validasi ukuran + magic bytes, fallback otomatis ke UploadThing jika variabel R2 kosong).
- `lib/server/glossary-public.ts`, `lib/actions/glossary.ts`, `lib/actions/glossary.functions.ts` — Query publik dan server actions CRUD untuk `/glossary` dan `/dashboard?tab=glossary`.
- `lib/server/resources-public.ts`, `lib/actions/resources.ts`, `lib/actions/resources.functions.ts` — Direktori dan alur moderasi `/resources`.
- `lib/server/members-public.ts` — Query direktori `/members`.
- `lib/server/post-reactions-public.ts`, `lib/actions/post-reactions.ts`, `lib/actions/post-reactions.functions.ts` — Reaksi ikon artikel dan konteks requote.
- `lib/server/public-search.ts`, `lib/actions/search.functions.ts`, `components/public-command-menu.tsx` — Pencarian global lintas entitas publik (`Cmd/Ctrl+K`).
- `app/(admin)/dashboard/boards/glossary/page.tsx` — Board manajemen kamus glosarium untuk Admin & Moderator.
- `app/(admin)/dashboard/boards/resources-approval/page.tsx` — Antrean persetujuan `/resources`.
- `scripts/migrations/13_vibecodejogja_mvp.sql` — Skema MVP (`origin_badge`, `role_tags`, `open_to_collab`, `repo_url`, tabel `resources`, dan 6 kategori proyek PRD).
- `scripts/migrations/14_article_reactions_and_requote.sql` — Kolom `posts.quoted_post_id` dan tabel `post_reactions`.
- `scripts/migrations/15_glossary_terms.sql` — Tabel `glossary_terms` beserta 24 istilah dasar _vibe coding_ (idempoten).
- `scripts/migrations/16_rebrand_jogja_vibe_code.sql` — Pembaruan contoh glosarium ke brand **Jogja Vibe Code** (idempoten).
- `scripts/migrations/17_passkey.sql` — Tabel `passkey` untuk login WebAuthn/Passkey (`@better-auth/passkey`), serta pengelolaan perangkat di tab **Passkey** profil (`components/profile/passkey-manager.tsx`).

---

## Menjalankan Secara Lokal

1. Pastikan **Bun** sudah terpasang, lalu install dependensi:

```bash
bun install
```

2. Salin contoh variabel lingkungan:

```bash
cp .env.example .env.local
```

3. Isi `DATABASE_URL` (Postgres lokal, Docker, Neon, atau Supabase) dan `BETTER_AUTH_SECRET` (`openssl rand -base64 32`). Pada mode dev lokal, jika `RESEND_API_KEY` dikosongkan, kode OTP login akan dicetak langsung di terminal server.

4. Jalankan migrasi database dan server pengembangan:

```bash
bun run migrate:schema
bun run dev
```

Buka `http://localhost:3000` di browser Anda.

---

## Deploy ke VPS (`jogjavibecode.my.id`)

Aplikasi mendukung preset Nitro `node_server` untuk dijalankan langsung di belakang reverse proxy (Nginx/Caddy):

1. Clone repositori dan install dependensi:

```bash
bun install --frozen-lockfile
```

2. Buat `.env.local` dari `.env.example`, lalu isi:
   - `DATABASE_URL`
   - `BETTER_AUTH_SECRET`
   - `BETTER_AUTH_URL=https://jogjavibecode.my.id`
   - `SITE_URL=https://jogjavibecode.my.id`
   - `RESEND_API_KEY` dan `EMAIL_FROM` _(wajib di produksi untuk email OTP)_
   - `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_PUBLIC_URL` _(opsional, direkomendasikan untuk upload gambar via Cloudflare R2)_

3. Jalankan migrasi database dan build produksi:

```bash
bun run migrate:schema
bun run build:vps
```

4. Jalankan server produksi (default port `3000`, dapat diatur via `PORT` dan `HOST`):

```bash
bun run start:vps
```

5. Arahkan reverse proxy (Nginx/Caddy) domain `jogjavibecode.my.id` ke `http://127.0.0.1:3000`.

6. **Mengangkat Admin Pertama** (setelah akun pertama login dan klaim username):

```sql
UPDATE users SET role = 0 WHERE username = 'username_admin_kamu';
```

---

## Verifikasi

Sebelum mengirim _Pull Request_, jalankan seluruh pemeriksaan berikut:

```bash
bun run lint:fix
bun run typecheck
bun run test
```

Untuk menguji sifat idempoten seluruh file SQL di `scripts/migrations/`, atur `MIGRATION_TEST_DATABASE_URL` ke database Postgres kosong/sementara saat menjalankan `bun run test`.

---

## Berkontribusi

Pintu selalu terbuka untuk kontributor dari Yogyakarta, diaspora, maupun mana saja:

1. **Fork** repositori ini dan buat branch baru untuk perubahan Anda.
2. Ikuti pedoman kode, gaya bahasa santun, serta aturan otomatis di `tests/unit/repo-rules/`.
3. Pastikan `bun run lint:fix`, `bun run typecheck`, dan `bun run test` lulus tanpa error.
4. Kirim **Pull Request** dengan penjelasan singkat mengenai manfaat perubahan Anda.

Jika Anda ingin berbagi ide, melaporkan bug, atau mengusulkan topik _kopdar_, silakan kunjungi [jogjavibecode.my.id](https://jogjavibecode.my.id) atau baca panduan di halaman [Kode Etik](https://jogjavibecode.my.id/code-of-conduct).

---

<div align="center">
  <p>
    Dibangun bersama komunitas <strong>Jogja Vibe Code</strong> &bull;
    Yogyakarta untuk Dunia
  </p>
  <p>
    <em
      >Basis kode awal diadaptasi dari
      <a href="https://github.com/julianromli/vibedevid"
        >julianromli/vibedevid</a
      >.</em
    >
  </p>
</div>
