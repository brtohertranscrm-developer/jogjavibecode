-- VibeCodeJogja dynamic bilingual glossary (24 basic vibe coding terms).
-- Idempotent: safe to run repeatedly on every `bun run migrate:schema`.

CREATE TABLE IF NOT EXISTS public.glossary_terms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  term text NOT NULL,
  category text NOT NULL CHECK (
    category IN ('ai_prompting', 'tools_workflow', 'web_database', 'git_deploy')
  ),
  definition_id text NOT NULL,
  definition_en text NOT NULL,
  example_id text,
  example_en text,
  sort_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_by text REFERENCES public.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_glossary_terms_category
  ON public.glossary_terms (category);

CREATE INDEX IF NOT EXISTS idx_glossary_terms_published_order
  ON public.glossary_terms (is_published, sort_order, term);

INSERT INTO public.glossary_terms (
  slug,
  term,
  category,
  definition_id,
  definition_en,
  example_id,
  example_en,
  sort_order,
  is_published
) VALUES
  -- AI & Prompting (10-60)
  (
    'vibe-coding',
    'Vibe Coding',
    'ai_prompting',
    'Cara membangun aplikasi atau web dengan menjelaskan ide, alur, dan hasil yang diinginkan menggunakan bahasa sehari-hari kepada AI, lalu menguji serta menyempurnakannya bersama.',
    'A way of building software by describing your goals, flows, and desired outcomes to AI in plain language, then reviewing, testing, and refining the result.',
    'Meminta AI membuat halaman daftar event kopdar lengkap dengan filter lokasi, lalu mencobanya langsung di browser.',
    'Asking AI to build a meetup events page with location filters, then testing it directly in the browser.',
    10,
    true
  ),
  (
    'prompt',
    'Prompt',
    'ai_prompting',
    'Instruksi atau pertanyaan yang Anda tulis untuk AI. Semakin jelas tujuan, konteks, dan batasan yang disampaikan, semakin tepat hasil yang diberikan.',
    'The instruction or question you write for AI. The clearer your goal, context, and constraints are, the more accurate the output will be.',
    'Daripada menulis "buat web toko", lebih baik: "buat katalog roti lokal dengan filter kategori dan tombol pesan ke WhatsApp."',
    'Instead of "build a shop site", write: "build a local bakery catalog with category filters and a WhatsApp order button."',
    20,
    true
  ),
  (
    'system-prompt',
    'System Prompt',
    'ai_prompting',
    'Instruksi utama yang dipasang di balik layar untuk membentuk peran, gaya bahasa, dan aturan dasar AI sebelum percakapan dimulai.',
    'Core instructions placed behind the scenes to define the AI''s role, tone, and ground rules before a conversation begins.',
    'Menetapkan aturan agar asisten selalu menjawab singkat dalam Bahasa Indonesia yang santun dan tidak mengubah file rahasia.',
    'Setting rules so the assistant always replies concisely in polite Indonesian and never edits secret files.',
    30,
    true
  ),
  (
    'context-window',
    'Context Window',
    'ai_prompting',
    'Batas daya ingat sementara AI dalam satu sesi obrolan. Semua pesan, potongan kode, dan lampiran yang dibaca dihitung di dalam ruang ini.',
    'The temporary working memory limit of an AI in a single session. All messages, code snippets, and attached files count toward it.',
    'Jika obrolan sudah sangat panjang dan AI mulai lupa detail awal, mulailah sesi baru sambil merangkum inti tugas.',
    'When a chat grows very long and the AI starts forgetting earlier details, start a fresh session with a brief summary.',
    40,
    true
  ),
  (
    'llm',
    'LLM (Large Language Model)',
    'ai_prompting',
    'Model kecerdasan buatan yang dilatih membaca dan menulis teks maupun kode dalam jumlah sangat besar, seperti keluarga GPT, Claude, dan Gemini.',
    'An AI model trained on vast amounts of text and code to understand and generate language or software, such as GPT, Claude, and Gemini.',
    'Aplikasi web Anda dapat memanggil LLM lewat API untuk merangkum artikel komunitas secara otomatis.',
    'Your web app can call an LLM via an API to automatically summarize community articles.',
    50,
    true
  ),
  (
    'hallucination',
    'Hallucination (Halusinasi AI)',
    'ai_prompting',
    'Kondisi ketika AI menjawab dengan sangat yakin padahal informasinya keliru, misalnya menyebut nama library, URL, atau fitur yang sebenarnya tidak ada.',
    'When AI answers confidently with incorrect information, such as inventing a library name, URL, or feature that does not actually exist.',
    'Selalu uji kode yang dibuat AI dengan build dan tes otomatis agar kesalahan seperti nama paket fiktif langsung ketahuan.',
    'Always verify AI-generated code with builds and automated tests so fabricated package names are caught right away.',
    60,
    true
  ),

  -- Tools & Workflow (70-120)
  (
    'ai-coding-agent',
    'AI Coding Agent',
    'tools_workflow',
    'Asisten AI yang tidak hanya memberi saran teks, tetapi juga dapat membaca folder proyek, mengedit beberapa file, dan menjalankan perintah terminal untuk Anda.',
    'An AI assistant that does more than suggest text—it can inspect your project files, edit multiple modules, and run terminal commands for you.',
    'Meminta agent mencari sumber error saat build, memperbaiki file terkait, lalu menjalankan ulang pengujian.',
    'Asking an agent to trace a build error, fix the affected files, and re-run the test suite.',
    70,
    true
  ),
  (
    'rules-file',
    'Rules File (.cursorrules / CLAUDE.md / AGENTS.md)',
    'tools_workflow',
    'File panduan teks di dalam repositori agar setiap AI coding agent memahami konvensi proyek, perintah tes, dan pantangan yang wajib dipatuhi.',
    'A plain-text guide stored inside a repository so every AI coding agent follows your project conventions, test commands, and guardrails.',
    'Mencantumkan perintah lint, typecheck, dan tes di AGENTS.md supaya agent selalu memeriksa hasil kerjanya sebelum selesai.',
    'Listing lint, typecheck, and test commands in AGENTS.md so the agent always checks its work before finishing.',
    80,
    true
  ),
  (
    'mcp',
    'MCP (Model Context Protocol)',
    'tools_workflow',
    'Standar penghubung yang memungkinkan AI agent berinteraksi aman dengan layanan luar seperti database, desain Figma, dokumentasi, atau repositori GitHub.',
    'A standard protocol that lets AI agents connect securely to external tools such as databases, Figma files, documentation, or GitHub repositories.',
    'Menghubungkan MCP database agar AI dapat membaca struktur tabel asli sebelum membantu membuat kueri.',
    'Connecting a database MCP so AI can inspect the real table schema before writing queries.',
    90,
    true
  ),
  (
    'ai-ide-builder',
    'AI IDE & Browser Builder',
    'tools_workflow',
    'Alat bantu tempat menulis dan merakit proyek bersama AI. AI IDE berjalan di komputer (seperti Cursor atau Windsurf), sedangkan browser builder langsung di web (seperti Bolt, Lovable, atau v0).',
    'Tools where you build with AI. AI IDEs run locally on your machine (like Cursor or Windsurf), while browser builders run in the web (like Bolt, Lovable, or v0).',
    'Gunakan browser builder untuk mencoba prototipe cepat, lalu lanjutkan ke AI IDE saat proyek mulai besar.',
    'Use a browser builder for rapid prototypes, then move to an AI IDE as the project grows.',
    100,
    true
  ),
  (
    'token',
    'Token',
    'tools_workflow',
    'Satuan potongan kata atau karakter yang digunakan AI untuk membaca input dan menghitung panjang jawaban serta biaya pemakaian API.',
    'The small word or character chunks AI models use to process text, measure response length, and calculate API usage costs.',
    'Satu kalimat Bahasa Indonesia pendek umumnya terdiri dari sekitar 10 hingga 20 token.',
    'A short sentence usually breaks down into roughly 10 to 20 tokens.',
    110,
    true
  ),
  (
    'iteration-loop',
    'Iteration Loop (Prompt, Preview, Perbaiki)',
    'tools_workflow',
    'Kebiasaan kerja sehat dalam vibe coding: berikan satu tugas kecil, lihat hasilnya di preview, uji, lalu perbaiki secara bertahap.',
    'The healthy vibe coding rhythm: give one small task, inspect the live preview, test it, and refine step by step.',
    'Daripada meminta sepuluh fitur sekaligus, selesaikan dulu halaman daftar, uji di HP, baru lanjut ke form tambah data.',
    'Instead of asking for ten features at once, finish the list view, check it on mobile, then add the creation form.',
    120,
    true
  ),

  -- Web & Database (130-180)
  (
    'api-and-api-key',
    'API & API Key',
    'web_database',
    'API adalah jembatan agar aplikasi saling bertukar data (misalnya mengirim email atau membaca cuaca). API Key adalah kunci rahasia untuk mengakses jembatan tersebut.',
    'An API is a bridge that lets applications exchange data (such as sending emails or fetching weather). An API key is the secret credential that unlocks access.',
    'Jangan pernah menempelkan API Key seperti RESEND_API_KEY di kode frontend atau mengirimnya ke GitHub publik.',
    'Never paste an API key like RESEND_API_KEY into frontend code or commit it to a public GitHub repository.',
    130,
    true
  ),
  (
    'env-file',
    'Environment Variable (.env)',
    'web_database',
    'Tempat menyimpan pengaturan rahasia dan konfigurasi per lingkungan (lokal vs produksi), seperti URL database, secret login, dan API Key.',
    'A way to store secret credentials and environment-specific settings (local vs production), such as database URLs, auth secrets, and API keys.',
    'Di komputer lokal Anda memakai .env.local yang tidak ikut ter-upload ke Git, sementara template aman ada di .env.example.',
    'Locally you use an ignored .env.local file, while safe placeholder names live in .env.example.',
    140,
    true
  ),
  (
    'frontend-backend',
    'Frontend & Backend',
    'web_database',
    'Frontend adalah bagian tampilan yang dilihat dan diklik pengunjung di browser. Backend adalah bagian server yang mengolah data, login, dan aturan keamanan.',
    'The frontend is the interface visitors see and interact with in the browser. The backend is the server side that handles data, authentication, and security rules.',
    'Tombol kirim form adalah frontend; proses memeriksa izin user lalu menyimpan ke database adalah backend.',
    'A submit button belongs to the frontend; checking user permissions and saving to the database belongs to the backend.',
    150,
    true
  ),
  (
    'database-postgres',
    'Database & PostgreSQL',
    'web_database',
    'Gudang terstruktur tempat aplikasi menyimpan data secara permanen dalam tabel. PostgreSQL adalah salah satu database open-source paling andal dan populer.',
    'Structured storage where an app keeps data permanently in tables. PostgreSQL is one of the most reliable and widely used open-source databases.',
    'Tabel users menyimpan profil anggota, sedangkan tabel glossary_terms menyimpan istilah kamus vibe coding.',
    'The users table stores member profiles, while glossary_terms stores vibe coding dictionary entries.',
    160,
    true
  ),
  (
    'migration',
    'Database Migration',
    'web_database',
    'File perintah SQL berurutan untuk membuat atau mengubah struktur tabel database dengan rapi sehingga kondisi lokal dan produksi tetap sama.',
    'Ordered SQL scripts that safely create or update database tables so local and production environments stay in sync.',
    'File 15_glossary_terms.sql dibuat idempoten agar aman dijalankan ulang tanpa menggandakan data.',
    'The 15_glossary_terms.sql file is written to be idempotent so re-running it never duplicates data.',
    170,
    true
  ),
  (
    'auth-and-rbac',
    'Auth (OTP) & RBAC',
    'web_database',
    'Auth memastikan identitas pengguna (di sini memakai kode OTP email). RBAC mengatur hak akses berdasarkan peran seperti Admin, Moderator, dan Member.',
    'Auth verifies who a user is (here using an email OTP code). RBAC controls what each role—Admin, Moderator, or Member—is allowed to do.',
    'Hanya Admin dan Moderator yang dapat menambah atau menyunting istilah di panel dashboard.',
    'Only Admins and Moderators can create or edit terms from the dashboard panel.',
    180,
    true
  ),

  -- Git & Deploy (190-240)
  (
    'repository-git',
    'Repository & Git',
    'git_deploy',
    'Git mencatat riwayat perubahan kode Anda seperti mesin waktu. Repository (repo) adalah folder proyek beserta seluruh riwayat tersebut, biasanya disimpan di GitHub.',
    'Git tracks your code history like a time machine. A repository (repo) holds your project files along with that history, commonly hosted on GitHub.',
    'Saat eksperimen gagal, Anda bisa kembali ke commit terakhir yang berjalan normal tanpa kehilangan pekerjaan.',
    'If an experiment breaks something, you can revert to the last working commit without losing progress.',
    190,
    true
  ),
  (
    'fork-and-pr',
    'Fork & Pull Request (PR)',
    'git_deploy',
    'Fork adalah salinan repo milik orang lain ke akun Anda agar bebas dimodifikasi. Pull Request (PR) adalah usulan untuk menggabungkan perbaikan Anda kembali ke repo tujuan.',
    'A fork is your own copy of another project to customize freely. A Pull Request (PR) proposes merging your changes back into the target repository.',
    'VibeCodeJogja dimulai dari fork open-source lalu dikembangkan sesuai kebutuhan komunitas Yogyakarta.',
    'VibeCodeJogja began as an open-source fork and evolved around the Yogyakarta community''s needs.',
    200,
    true
  ),
  (
    'localhost-preview',
    'Localhost & Dev Server',
    'git_deploy',
    'Alamat khusus (seperti http://localhost:3000) yang hanya bisa dibuka di komputer Anda sendiri untuk mencoba aplikasi sebelum dipublikasikan ke internet.',
    'A private local address (such as http://localhost:3000) visible only on your own computer for testing changes before going live.',
    'Jalankan bun run dev untuk melihat perubahan tampilan langsung di browser komputer Anda.',
    'Run bun run dev to preview UI updates immediately in your local browser.',
    210,
    true
  ),
  (
    'deploy-vps',
    'Deploy & Reverse Proxy (VPS / Cloudflare)',
    'git_deploy',
    'Deploy adalah proses menayangkan aplikasi dari komputer ke server agar bisa diakses publik. Reverse proxy (seperti Nginx atau Cloudflare) meneruskan pengunjung ke aplikasi Anda dengan aman.',
    'Deploying puts your app on a server so anyone can visit it. A reverse proxy (such as Nginx or Cloudflare) safely routes incoming traffic to your app.',
    'Di VPS, Nginx menerima trafik domain lalu meneruskannya ke server aplikasi lokal pada port 3000.',
    'On a VPS, Nginx receives domain traffic and forwards it to the local app server listening on port 3000.',
    220,
    true
  ),
  (
    'domain-dns-ssl',
    'Domain, DNS & SSL (HTTPS)',
    'git_deploy',
    'Domain adalah alamat yang mudah diingat (jogjavibecode.my.id), DNS mengarahkan domain itu ke alamat IP server, dan SSL/HTTPS mengenkripsi koneksi agar aman.',
    'A domain is a memorable address (jogjavibecode.my.id), DNS points it to your server IP, and SSL/HTTPS encrypts traffic between visitors and the server.',
    'Ikon gembok di browser menandakan koneksi HTTPS sudah aktif dan data lebih terlindungi.',
    'The padlock icon in the browser indicates HTTPS encryption is active for safer browsing.',
    230,
    true
  ),
  (
    'open-source-mit',
    'Open Source & Lisensi MIT',
    'git_deploy',
    'Open source berarti kode sumber dapat dipelajari, digunakan, dan dikembangkan bersama. Lisensi MIT sangat fleksibel asalkan mencantumkan pemberitahuan hak cipta aslinya.',
    'Open source means source code can be studied, used, and improved collaboratively. The MIT License is permissive as long as the original copyright notice stays intact.',
    'Anda bebas memakai template berlisensi MIT untuk proyek komunitas maupun UMKM selama tetap menyertakan kredit lisensinya.',
    'You may reuse an MIT-licensed template for community or small-business projects while keeping its license notice.',
    240,
    true
  )
ON CONFLICT (slug) DO NOTHING;
