import { desc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { resources, users } from "@/lib/db/schema";
import { mutationBlockReason } from "@/lib/server/account-status";
import { requireStaffUser, requireUser } from "@/lib/server/auth";
import { insertWithUniqueSlug, slugifyTitle } from "@/lib/slug";
import type {
  ResourceCategory,
  ResourceCurationStatus,
  ResourcePricingModel,
} from "@/lib/taxonomy";

export interface SubmitResourceInput {
  category: ResourceCategory;
  description: string;
  name: string;
  pricingModel: ResourcePricingModel;
  repoUrl?: string;
  tags?: string[];
  url: string;
}

export interface PendingResourceItem {
  category: ResourceCategory;
  createdAt: string;
  curationStatus: ResourceCurationStatus;
  description: string;
  id: string;
  name: string;
  pricingModel: ResourcePricingModel;
  repoUrl: string | null;
  slug: string;
  status: string;
  submittedByName: string | null;
  tags: string[];
  url: string;
}

export async function submitResource(input: SubmitResourceInput) {
  try {
    const user = await requireUser();
    const blocked = await mutationBlockReason(user.id);
    if (blocked) {
      return { success: false, error: blocked };
    }

    const db = getDb();
    const cleanTags = (input.tags ?? [])
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0)
      .slice(0, 8);

    const { slug } = await insertWithUniqueSlug(
      slugifyTitle(input.name),
      (candidateSlug) =>
        db.insert(resources).values({
          slug: candidateSlug,
          name: input.name.trim(),
          description: input.description.trim(),
          url: input.url.trim(),
          repoUrl: input.repoUrl?.trim() ? input.repoUrl.trim() : null,
          category: input.category,
          pricingModel: input.pricingModel,
          curationStatus: "community_pick",
          status: "pending",
          tags: cleanTags,
          submittedBy: user.id,
        })
    );

    return { success: true, slug };
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return {
        success: false,
        error: "You must be logged in to submit a resource",
      };
    }
    console.error("Unexpected error submitting resource:", error);
    return { success: false, error: "An unexpected error occurred" };
  }
}

export async function getPendingResources(): Promise<{
  resources: PendingResourceItem[];
  error?: string;
}> {
  try {
    if (!(await requireStaffUser().catch(() => null))) {
      return { resources: [], error: "Unauthorized" };
    }

    const db = getDb();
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
        status: resources.status,
        tags: resources.tags,
        createdAt: resources.createdAt,
        submittedByName: users.displayName,
      })
      .from(resources)
      .leftJoin(users, eq(resources.submittedBy, users.id))
      .where(eq(resources.status, "pending"))
      .orderBy(desc(resources.createdAt));

    return {
      resources: rows.map((row) => ({
        id: row.id,
        slug: row.slug,
        name: row.name,
        description: row.description,
        url: row.url,
        repoUrl: row.repoUrl,
        category: row.category as ResourceCategory,
        pricingModel: row.pricingModel as ResourcePricingModel,
        curationStatus: row.curationStatus as ResourceCurationStatus,
        status: row.status,
        tags: row.tags ?? [],
        createdAt: row.createdAt.toISOString(),
        submittedByName: row.submittedByName ?? null,
      })),
    };
  } catch (error) {
    console.error("Unexpected error fetching pending resources:", error);
    return { resources: [], error: "An unexpected error occurred" };
  }
}

export async function approveResource(
  resourceId: string,
  curationStatus: ResourceCurationStatus = "community_pick"
) {
  try {
    if (!(await requireStaffUser().catch(() => null))) {
      return { success: false, error: "Unauthorized" };
    }

    const db = getDb();
    const updatedRows = await db
      .update(resources)
      .set({
        status: "approved",
        curationStatus,
        approvedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(resources.id, resourceId))
      .returning({ id: resources.id });

    if (!updatedRows.length) {
      return { success: false, error: "Resource could not be approved" };
    }

    return { success: true };
  } catch (error) {
    console.error("Unexpected error approving resource:", error);
    return { success: false, error: "An unexpected error occurred" };
  }
}

export async function rejectResource(resourceId: string) {
  try {
    if (!(await requireStaffUser().catch(() => null))) {
      return { success: false, error: "Unauthorized" };
    }

    const db = getDb();
    const updatedRows = await db
      .update(resources)
      .set({ status: "rejected", updatedAt: new Date() })
      .where(eq(resources.id, resourceId))
      .returning({ id: resources.id });

    if (!updatedRows.length) {
      return { success: false, error: "Resource could not be rejected" };
    }

    return { success: true };
  } catch (error) {
    console.error("Unexpected error rejecting resource:", error);
    return { success: false, error: "An unexpected error occurred" };
  }
}
