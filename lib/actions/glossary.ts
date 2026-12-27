import { asc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { glossaryTerms } from "@/lib/db/schema";
import { mutationBlockReason } from "@/lib/server/account-status";
import { requireStaffUser } from "@/lib/server/auth";
import { insertWithUniqueSlug, slugifyTitle } from "@/lib/slug";
import type { GlossaryCategory } from "@/lib/taxonomy";
import { isGlossaryCategory } from "@/lib/taxonomy";

export interface AdminGlossaryTerm {
  category: GlossaryCategory;
  createdAt: string;
  definitionEn: string;
  definitionId: string;
  exampleEn: string | null;
  exampleId: string | null;
  id: string;
  isPublished: boolean;
  slug: string;
  sortOrder: number;
  term: string;
  updatedAt: string;
}

export interface CreateGlossaryTermInput {
  category: GlossaryCategory;
  definitionEn: string;
  definitionId: string;
  exampleEn?: string | null;
  exampleId?: string | null;
  isPublished?: boolean;
  sortOrder?: number;
  term: string;
}

export interface UpdateGlossaryTermInput extends CreateGlossaryTermInput {
  id: string;
}

function normalizeOptionalText(
  value: string | null | undefined
): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function normalizeSortOrder(value: number | undefined): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return 0;
  }
  return Math.max(0, Math.min(9999, Math.trunc(value)));
}

export async function listAdminGlossaryTerms(): Promise<{
  terms: AdminGlossaryTerm[];
  error?: string;
}> {
  try {
    if (!(await requireStaffUser().catch(() => null))) {
      return { terms: [], error: "Unauthorized" };
    }

    const db = getDb();
    const rows = await db
      .select({
        id: glossaryTerms.id,
        slug: glossaryTerms.slug,
        term: glossaryTerms.term,
        category: glossaryTerms.category,
        definitionId: glossaryTerms.definitionId,
        definitionEn: glossaryTerms.definitionEn,
        exampleId: glossaryTerms.exampleId,
        exampleEn: glossaryTerms.exampleEn,
        sortOrder: glossaryTerms.sortOrder,
        isPublished: glossaryTerms.isPublished,
        createdAt: glossaryTerms.createdAt,
        updatedAt: glossaryTerms.updatedAt,
      })
      .from(glossaryTerms)
      .orderBy(asc(glossaryTerms.sortOrder), asc(glossaryTerms.term));

    return {
      terms: rows.map((row) => ({
        id: row.id,
        slug: row.slug,
        term: row.term,
        category: isGlossaryCategory(row.category)
          ? row.category
          : "ai_prompting",
        definitionId: row.definitionId,
        definitionEn: row.definitionEn,
        exampleId: row.exampleId,
        exampleEn: row.exampleEn,
        sortOrder: row.sortOrder,
        isPublished: row.isPublished,
        createdAt: row.createdAt.toISOString(),
        updatedAt: row.updatedAt.toISOString(),
      })),
    };
  } catch (error) {
    console.error("Failed to list glossary terms:", error);
    return { terms: [], error: "Failed to load glossary terms" };
  }
}

export async function createGlossaryTerm(input: CreateGlossaryTermInput) {
  try {
    const user = await requireStaffUser();
    const blocked = await mutationBlockReason(user.id);
    if (blocked) {
      return { success: false, error: blocked };
    }

    const db = getDb();
    const { slug } = await insertWithUniqueSlug(
      slugifyTitle(input.term),
      (candidateSlug) =>
        db.insert(glossaryTerms).values({
          slug: candidateSlug,
          term: input.term.trim(),
          category: input.category,
          definitionId: input.definitionId.trim(),
          definitionEn: input.definitionEn.trim(),
          exampleId: normalizeOptionalText(input.exampleId),
          exampleEn: normalizeOptionalText(input.exampleEn),
          sortOrder: normalizeSortOrder(input.sortOrder),
          isPublished: input.isPublished ?? true,
          createdBy: user.id,
        })
    );

    return { success: true, slug };
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("Unauthorized")) {
      return { success: false, error: "Unauthorized" };
    }
    console.error("Failed to create glossary term:", error);
    return { success: false, error: "Failed to create glossary term" };
  }
}

export async function updateGlossaryTerm(input: UpdateGlossaryTermInput) {
  try {
    const user = await requireStaffUser();
    const blocked = await mutationBlockReason(user.id);
    if (blocked) {
      return { success: false, error: blocked };
    }

    const db = getDb();
    const updated = await db
      .update(glossaryTerms)
      .set({
        term: input.term.trim(),
        category: input.category,
        definitionId: input.definitionId.trim(),
        definitionEn: input.definitionEn.trim(),
        exampleId: normalizeOptionalText(input.exampleId),
        exampleEn: normalizeOptionalText(input.exampleEn),
        sortOrder: normalizeSortOrder(input.sortOrder),
        isPublished: input.isPublished ?? true,
        updatedAt: new Date(),
      })
      .where(eq(glossaryTerms.id, input.id))
      .returning({ id: glossaryTerms.id });

    if (updated.length === 0) {
      return { success: false, error: "Glossary term not found" };
    }

    return { success: true };
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("Unauthorized")) {
      return { success: false, error: "Unauthorized" };
    }
    console.error("Failed to update glossary term:", error);
    return { success: false, error: "Failed to update glossary term" };
  }
}

export async function deleteGlossaryTerm(id: string) {
  try {
    const user = await requireStaffUser();
    const blocked = await mutationBlockReason(user.id);
    if (blocked) {
      return { success: false, error: blocked };
    }

    const db = getDb();
    const deleted = await db
      .delete(glossaryTerms)
      .where(eq(glossaryTerms.id, id))
      .returning({ id: glossaryTerms.id });

    if (deleted.length === 0) {
      return { success: false, error: "Glossary term not found" };
    }

    return { success: true };
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("Unauthorized")) {
      return { success: false, error: "Unauthorized" };
    }
    console.error("Failed to delete glossary term:", error);
    return { success: false, error: "Failed to delete glossary term" };
  }
}
