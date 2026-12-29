const HTTP_PROTOCOL_PREFIX = /^https?:\/\//iu;
const SCHEME_PREFIX = /^[a-z][a-z0-9+.-]*:/iu;

export const RESOURCE_NAME_MIN = 2;
export const RESOURCE_NAME_MAX = 120;
export const RESOURCE_DESC_MIN = 5;
export const RESOURCE_DESC_MAX = 1000;
export const RESOURCE_MAX_TAGS = 8;
export const RESOURCE_MAX_TAG_LENGTH = 32;

export type ResourceFormValidationErrorKey =
  | "nameLength"
  | "descTooShort"
  | "descTooLong"
  | "urlInvalid"
  | "repoUrlInvalid"
  | "tooManyTags"
  | "tagTooLong";

/**
 * Normalizes a user-entered URL by trimming whitespace and prepending `https://`
 * when no scheme is present. Preserves explicit `http://` / `https://` and
 * leaves non-http schemes untouched so validation rejects them.
 */
export function normalizeResourceHttpUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) {
    return "";
  }
  if (HTTP_PROTOCOL_PREFIX.test(trimmed)) {
    return trimmed;
  }
  if (SCHEME_PREFIX.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export function isValidHttpUrl(raw: string): boolean {
  if (!HTTP_PROTOCOL_PREFIX.test(raw) || raw.length > 2048) {
    return false;
  }
  try {
    const parsed = new URL(raw);
    return (
      (parsed.protocol === "http:" || parsed.protocol === "https:") &&
      parsed.hostname.includes(".")
    );
  } catch {
    return false;
  }
}

export function parseResourceTags(raw: string): string[] {
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

export function validateResourceDraft(input: {
  description: string;
  name: string;
  repoUrl: string;
  tagsText: string;
  url: string;
}):
  | {
      data: {
        description: string;
        name: string;
        repoUrl: string | undefined;
        tags: string[];
        url: string;
      };
      ok: true;
    }
  | { errorKey: ResourceFormValidationErrorKey; ok: false } {
  const name = input.name.trim();
  if (name.length < RESOURCE_NAME_MIN || name.length > RESOURCE_NAME_MAX) {
    return { ok: false, errorKey: "nameLength" };
  }

  const description = input.description.trim();
  if (description.length < RESOURCE_DESC_MIN) {
    return { ok: false, errorKey: "descTooShort" };
  }
  if (description.length > RESOURCE_DESC_MAX) {
    return { ok: false, errorKey: "descTooLong" };
  }

  const url = normalizeResourceHttpUrl(input.url);
  if (!isValidHttpUrl(url)) {
    return { ok: false, errorKey: "urlInvalid" };
  }

  const repoUrl = normalizeResourceHttpUrl(input.repoUrl);
  if (repoUrl && !isValidHttpUrl(repoUrl)) {
    return { ok: false, errorKey: "repoUrlInvalid" };
  }

  const tags = parseResourceTags(input.tagsText);
  if (tags.length > RESOURCE_MAX_TAGS) {
    return { ok: false, errorKey: "tooManyTags" };
  }
  if (tags.some((tag) => tag.length > RESOURCE_MAX_TAG_LENGTH)) {
    return { ok: false, errorKey: "tagTooLong" };
  }

  return {
    ok: true,
    data: {
      name,
      description,
      url,
      repoUrl: repoUrl || undefined,
      tags,
    },
  };
}
