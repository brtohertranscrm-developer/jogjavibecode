/**
 * Single source of truth for Jogja Vibe Code PRD taxonomy (Section 4).
 * Pure constants and types — safe to import from both browser and server code.
 */

export interface TaxonomyOption<T extends string = string> {
  readonly label: string;
  readonly labelEn?: string;
  readonly value: T;
}

/** 4.1 Project Categories (/showcase — single select) */
export const PROJECT_CATEGORIES = [
  { value: "web-apps-saas", label: "Web Apps & SaaS" },
  { value: "ai-agents-automation", label: "AI Agents & Automation" },
  { value: "mobile-mini-apps", label: "Mobile & Mini Apps" },
  { value: "creative-games", label: "Creative & Games" },
  { value: "developer-vibe-tools", label: "Developer & Vibe Tools" },
  { value: "local-impact-jogja", label: "Local Impact (Jogja)" },
] as const satisfies readonly TaxonomyOption[];

export type ProjectCategorySlug = (typeof PROJECT_CATEGORIES)[number]["value"];

/** 4.2 Project Tags (multi select) */
export const GEO_TAGS = [
  { value: "jogja-local", label: "#JogjaLocal" },
  { value: "jogja-diaspora", label: "#JogjaDiaspora" },
  { value: "global-member", label: "#GlobalMember" },
  { value: "open-collab", label: "#OpenCollab" },
] as const satisfies readonly TaxonomyOption[];

export const AI_BUILDER_TAGS = [
  { value: "cursor", label: "#Cursor" },
  { value: "windsurf", label: "#Windsurf" },
  { value: "claude-code", label: "#ClaudeCode" },
  { value: "bolt", label: "#Bolt" },
  { value: "lovable", label: "#Lovable" },
  { value: "v0", label: "#v0" },
  { value: "cline", label: "#Cline" },
  { value: "replit", label: "#Replit" },
] as const satisfies readonly TaxonomyOption[];

export const CORE_STACK_TAGS = [
  { value: "nextjs", label: "#NextJS" },
  { value: "tanstack", label: "#TanStack" },
  { value: "astro", label: "#Astro" },
  { value: "supabase", label: "#Supabase" },
  { value: "tailwindcss", label: "#TailwindCSS" },
  { value: "python", label: "#Python" },
  { value: "bun", label: "#Bun" },
] as const satisfies readonly TaxonomyOption[];

export const CONTENT_LANGUAGE_TAGS = [
  { value: "lang-id", label: "#ID" },
  { value: "lang-en", label: "#EN" },
  { value: "lang-bilingual", label: "#Bilingual" },
] as const satisfies readonly TaxonomyOption[];

export const MATURITY_STATUS_TAGS = [
  { value: "prototype", label: "Prototype" },
  { value: "mvp", label: "MVP" },
  { value: "live", label: "Live" },
  { value: "open-source", label: "Open Source" },
] as const satisfies readonly TaxonomyOption[];

/** 4.3 Member Profile Attributes (/members) */
export const ORIGIN_BADGES = [
  { value: "jogja_local", label: "Warga Lokal", labelEn: "Jogja Local" },
  { value: "jogja_diaspora", label: "Diaspora", labelEn: "Jogja Diaspora" },
  {
    value: "global_member",
    label: "Global Citizen",
    labelEn: "Global Citizen",
  },
] as const satisfies readonly TaxonomyOption[];

export type OriginBadge = (typeof ORIGIN_BADGES)[number]["value"];

export const ROLE_TAGS = [
  { value: "vibe-coder", label: "Vibe Coder" },
  { value: "software-engineer", label: "Software Engineer" },
  { value: "designer-creative", label: "Designer / Creative" },
  { value: "founder-umkm", label: "Founder / UMKM" },
] as const satisfies readonly TaxonomyOption[];

export type MemberRoleTag = (typeof ROLE_TAGS)[number]["value"];

/** 4.4 Resources & Tools Directory (/resources) */
export const RESOURCE_CATEGORIES = [
  { value: "open_source_templates", label: "Open-Source Templates" },
  { value: "api_providers", label: "API Providers" },
  { value: "vibe_coding_tools", label: "Vibe Coding Tools" },
  { value: "ui_design_assets", label: "UI & Design Assets" },
  { value: "rules_prompts", label: "Rules & Prompts" },
] as const satisfies readonly TaxonomyOption[];

export type ResourceCategory = (typeof RESOURCE_CATEGORIES)[number]["value"];

export const RESOURCE_PRICING_MODELS = [
  { value: "open_source", label: "Open Source" },
  { value: "free", label: "Free" },
  { value: "freemium", label: "Freemium" },
  { value: "paid", label: "Paid" },
] as const satisfies readonly TaxonomyOption[];

export type ResourcePricingModel =
  (typeof RESOURCE_PRICING_MODELS)[number]["value"];

export const RESOURCE_CURATION_STATUSES = [
  { value: "verified", label: "Verified" },
  { value: "community_pick", label: "Community Pick" },
] as const satisfies readonly TaxonomyOption[];

export type ResourceCurationStatus =
  (typeof RESOURCE_CURATION_STATUSES)[number]["value"];

export const RESOURCE_MODERATION_STATUSES = [
  "pending",
  "approved",
  "rejected",
] as const;

export type ResourceModerationStatus =
  (typeof RESOURCE_MODERATION_STATUSES)[number];

/** Glossary categories (/glossary) */
export const GLOSSARY_CATEGORIES = [
  { value: "ai_prompting", label: "AI & Prompting" },
  { value: "tools_workflow", label: "Tools & Workflow" },
  { value: "web_database", label: "Web & Database" },
  { value: "git_deploy", label: "Git & Deploy" },
] as const satisfies readonly TaxonomyOption[];

export type GlossaryCategory = (typeof GLOSSARY_CATEGORIES)[number]["value"];

export function isGlossaryCategory(value: string): value is GlossaryCategory {
  return GLOSSARY_CATEGORIES.some((item) => item.value === value);
}
