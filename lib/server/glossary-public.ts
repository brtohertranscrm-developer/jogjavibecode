import { and, asc, eq, ilike, or } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { glossaryTerms } from "@/lib/db/schema";
import type { GlossaryCategory } from "@/lib/taxonomy";
import { isGlossaryCategory } from "@/lib/taxonomy";

export interface PublicGlossaryTerm {
  category: GlossaryCategory;
  definitionEn: string;
  definitionId: string;
  exampleEn: string | null;
  exampleId: string | null;
  id: string;
  slug: string;
  sortOrder: number;
  term: string;
}

export interface PublicGlossaryFilters {
  category?: GlossaryCategory | "all";
  q?: string;
}

export async function getPublicGlossaryTerms(
  filters: PublicGlossaryFilters = {}
): Promise<PublicGlossaryTerm[]> {
  try {
    const db = getDb();
    const conditions = [eq(glossaryTerms.isPublished, true)];

    if (filters.category && filters.category !== "all") {
      conditions.push(eq(glossaryTerms.category, filters.category));
    }

    const query = filters.q?.trim();
    if (query) {
      const pattern = `%${query}%`;
      const searchCond = or(
        ilike(glossaryTerms.term, pattern),
        ilike(glossaryTerms.definitionId, pattern),
        ilike(glossaryTerms.definitionEn, pattern)
      );
      if (searchCond) {
        conditions.push(searchCond);
      }
    }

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
      })
      .from(glossaryTerms)
      .where(and(...conditions))
      .orderBy(asc(glossaryTerms.sortOrder), asc(glossaryTerms.term));

    return rows.map((row) => ({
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
    }));
  } catch (error) {
    console.error("Failed to fetch glossary terms:", error);
    return [];
  }
}
