-- VibeCodeJogja MVP schema additions (idempotent — safe to apply twice).

-- 1. Member profile attributes: Origin Badge, Role Tags, Open-to-Collab
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS origin_badge TEXT,
  ADD COLUMN IF NOT EXISTS role_tags TEXT[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS open_to_collab BOOLEAN NOT NULL DEFAULT false;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'users_origin_badge_check'
  ) THEN
    ALTER TABLE users
      ADD CONSTRAINT users_origin_badge_check
      CHECK (
        origin_badge IS NULL
        OR origin_badge IN ('jogja_local', 'jogja_diaspora', 'global_member')
      );
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_users_origin_badge ON users (origin_badge);
CREATE INDEX IF NOT EXISTS idx_users_open_to_collab ON users (open_to_collab);

-- 2. Project repository URL (optional GitHub/GitLab link)
ALTER TABLE projects
  ADD COLUMN IF NOT EXISTS repo_url TEXT;

-- 3. Resources & Tools Directory with member submission & admin moderation
CREATE TABLE IF NOT EXISTS resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  url TEXT NOT NULL,
  repo_url TEXT,
  category TEXT NOT NULL CHECK (
    category IN (
      'open_source_templates',
      'api_providers',
      'vibe_coding_tools',
      'ui_design_assets',
      'rules_prompts'
    )
  ),
  pricing_model TEXT NOT NULL CHECK (
    pricing_model IN ('open_source', 'free', 'freemium', 'paid')
  ),
  curation_status TEXT NOT NULL DEFAULT 'community_pick' CHECK (
    curation_status IN ('verified', 'community_pick')
  ),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (
    status IN ('pending', 'approved', 'rejected')
  ),
  tags TEXT[] NOT NULL DEFAULT '{}'::text[],
  submitted_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_resources_status_category
  ON resources (status, category);
CREATE INDEX IF NOT EXISTS idx_resources_pricing_model
  ON resources (pricing_model);
CREATE INDEX IF NOT EXISTS idx_resources_submitted_by
  ON resources (submitted_by);

-- 4. Upsert VibeCodeJogja project showcase categories (PRD Section 4.1)
INSERT INTO categories (name, display_name, description, sort_order, is_active)
VALUES
  (
    'web-apps-saas',
    'Web Apps & SaaS',
    'Aplikasi web, SaaS, dan platform digital berbasis web.',
    1,
    true
  ),
  (
    'ai-agents-automation',
    'AI Agents & Automation',
    'Agen AI, otomasi alur kerja, integrasi LLM, dan MCP server.',
    2,
    true
  ),
  (
    'mobile-mini-apps',
    'Mobile & Mini Apps',
    'Aplikasi mobile, PWA, bot, dan mini app lintas platform.',
    3,
    true
  ),
  (
    'creative-games',
    'Creative & Games',
    'Eksperimen kreatif, visual interaktif, audio, dan game.',
    4,
    true
  ),
  (
    'developer-vibe-tools',
    'Developer & Vibe Tools',
    'Developer tools, CLI, starter kit, extension, dan utilitas vibe coding.',
    5,
    true
  ),
  (
    'local-impact-jogja',
    'Local Impact (Jogja)',
    'Solusi lokal untuk UMKM, edukasi, wisata, dan ekosistem Yogyakarta.',
    6,
    true
  )
ON CONFLICT (name) DO UPDATE SET
  display_name = EXCLUDED.display_name,
  description = EXCLUDED.description,
  sort_order = EXCLUDED.sort_order,
  is_active = true,
  updated_at = NOW();
