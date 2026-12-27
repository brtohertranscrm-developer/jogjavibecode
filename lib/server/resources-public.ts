import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { containsPattern } from "@/lib/db/like-pattern";
import { resources, users } from "@/lib/db/schema";
import type {
  ResourceCategory,
  ResourceCurationStatus,
  ResourcePricingModel,
} from "@/lib/taxonomy";

export interface PublicResource {
  approvedAt: string | null;
  category: ResourceCategory;
  createdAt: string;
  curationStatus: ResourceCurationStatus;
  description: string;
  id: string;
  name: string;
  pricingModel: ResourcePricingModel;
  repoUrl: string | null;
  slug: string;
  submittedByName: string | null;
  tags: string[];
  url: string;
}

export interface ResourceFilters {
  category?: ResourceCategory | "all";
  pricing?: ResourcePricingModel | "all";
  q?: string;
}

export async function fetchApprovedResources(
  filters: ResourceFilters = {}
): Promise<PublicResource[]> {
  try {
    const db = getDb();
    const conditions = [eq(resources.status, "approved")];

    if (filters.category && filters.category !== "all") {
      conditions.push(eq(resources.category, filters.category));
    }
    if (filters.pricing && filters.pricing !== "all") {
      conditions.push(eq(resources.pricingModel, filters.pricing));
    }
    const query = filters.q?.trim();
    if (query) {
      const pattern = containsPattern(query);
      const searchCond = or(
        ilike(resources.name, pattern),
        ilike(resources.description, pattern)
      );
      if (searchCond) {
        conditions.push(searchCond);
      }
    }

    const rows = await db
      .select({
        id: resources.id,
        slug: resources.slug,
        name: resources.name,
        description: resources.description,
        url: resources.url,
        repoUrl: resources.repoUrl,
        category: resources.category,
        pricingModel: resources.pricingModel,
        curationStatus: resources.curationStatus,
        tags: resources.tags,
        approvedAt: resources.approvedAt,
        createdAt: resources.createdAt,
        submittedByName: users.displayName,
      })
      .from(resources)
      .leftJoin(users, eq(resources.submittedBy, users.id))
      .where(and(...conditions))
      .orderBy(
        sql`CASE WHEN ${resources.curationStatus} = 'verified' THEN 0 ELSE 1 END`,
        desc(resources.approvedAt),
        desc(resources.createdAt)
      );

    return rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      description: row.description,
      url: row.url,
      repoUrl: row.repoUrl,
      category: row.category as ResourceCategory,
      pricingModel: row.pricingModel as ResourcePricingModel,
      curationStatus: row.curationStatus as ResourceCurationStatus,
      tags: row.tags ?? [],
      approvedAt: row.approvedAt ? row.approvedAt.toISOString() : null,
      createdAt: row.createdAt.toISOString(),
      submittedByName: row.submittedByName ?? null,
    }));
  } catch (error) {
    console.error("Failed to fetch approved resources:", error);
    return [];
  }
}
