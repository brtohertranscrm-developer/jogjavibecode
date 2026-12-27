import { and, desc, eq, ilike, isNotNull, or, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { containsPattern } from "@/lib/db/like-pattern";
import { users } from "@/lib/db/schema";
import type { OriginBadge } from "@/lib/taxonomy";

export interface PublicMember {
  avatarUrl: string | null;
  bio: string | null;
  displayName: string;
  id: string;
  location: string | null;
  openToCollab: boolean;
  originBadge: OriginBadge | null;
  role: number;
  roleTags: string[];
  username: string;
}

export interface MembersFilters {
  collabOnly?: boolean;
  origin?: OriginBadge | "all";
  q?: string;
  roleTag?: string;
}

export async function fetchPublicMembers(
  filters: MembersFilters = {}
): Promise<PublicMember[]> {
  try {
    const db = getDb();
    const conditions = [
      isNotNull(users.username),
      isNotNull(users.usernameClaimedAt),
      sql`${users.isSuspended} is not true`,
    ];

    if (filters.origin && filters.origin !== "all") {
      conditions.push(eq(users.originBadge, filters.origin));
    }
    if (filters.collabOnly) {
      conditions.push(eq(users.openToCollab, true));
    }
    const roleTag = filters.roleTag?.trim();
    if (roleTag && roleTag !== "all") {
      conditions.push(sql`${roleTag} = ANY(${users.roleTags})`);
    }
    const query = filters.q?.trim();
    if (query) {
      const pattern = containsPattern(query);
      const searchCond = or(
        ilike(users.displayName, pattern),
        ilike(users.username, pattern)
      );
      if (searchCond) {
        conditions.push(searchCond);
      }
    }

    const rows = await db
      .select({
        id: users.id,
        username: users.username,
        displayName: users.displayName,
        bio: users.bio,
        avatarUrl: users.avatarUrl,
        location: users.location,
        originBadge: users.originBadge,
        roleTags: users.roleTags,
        openToCollab: users.openToCollab,
        role: users.role,
      })
      .from(users)
      .where(and(...conditions))
      .orderBy(desc(users.openToCollab), desc(users.joinedAt))
      .limit(120);

    return rows.map((row) => ({
      id: row.id,
      username: row.username,
      displayName: row.displayName,
      bio: row.bio,
      avatarUrl: row.avatarUrl,
      location: row.location,
      originBadge: (row.originBadge as OriginBadge | null) ?? null,
      roleTags: row.roleTags ?? [],
      openToCollab: row.openToCollab ?? false,
      role: row.role,
    }));
  } catch (error) {
    console.error("Failed to fetch public members:", error);
    return [];
  }
}
