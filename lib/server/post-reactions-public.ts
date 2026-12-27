import { and, count, desc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { postReactions, posts, users } from "@/lib/db/schema";

export const POST_REACTION_TYPES = ["like", "helpful", "inspiring"] as const;
export type PostReactionType = (typeof POST_REACTION_TYPES)[number];

export interface PostReactionSummary {
  counts: Record<PostReactionType, number>;
  viewerReactions: PostReactionType[];
}

export interface QuotedPostSummary {
  authorName: string;
  authorUsername: string;
  excerpt: string | null;
  id: string;
  publishedAt: string | null;
  slug: string;
  title: string;
}

export interface PostRequoteContext {
  quotedPost: QuotedPostSummary | null;
  responses: QuotedPostSummary[];
}

export function emptyPostReactionSummary(): PostReactionSummary {
  return {
    counts: { like: 0, helpful: 0, inspiring: 0 },
    viewerReactions: [],
  };
}

export async function fetchPostReactionSummary(
  postId: string,
  viewerUserId?: string | null
): Promise<PostReactionSummary> {
  try {
    const db = getDb();
    const [groupedRows, viewerRows] = await Promise.all([
      db
        .select({
          reactionType: postReactions.reactionType,
          total: count(),
        })
        .from(postReactions)
        .where(eq(postReactions.postId, postId))
        .groupBy(postReactions.reactionType),
      viewerUserId
        ? db
            .select({ reactionType: postReactions.reactionType })
            .from(postReactions)
            .where(
              and(
                eq(postReactions.postId, postId),
                eq(postReactions.userId, viewerUserId)
              )
            )
        : Promise.resolve([]),
    ]);

    const summary = emptyPostReactionSummary();
    for (const row of groupedRows) {
      if (POST_REACTION_TYPES.includes(row.reactionType as PostReactionType)) {
        summary.counts[row.reactionType as PostReactionType] =
          Number(row.total) || 0;
      }
    }
    summary.viewerReactions = viewerRows
      .map((row) => row.reactionType as PostReactionType)
      .filter((t) => POST_REACTION_TYPES.includes(t));

    return summary;
  } catch (error) {
    console.error("Failed to fetch post reactions:", error);
    return emptyPostReactionSummary();
  }
}

export async function fetchQuotedPostSummaryBySlug(
  slug: string
): Promise<QuotedPostSummary | null> {
  try {
    const db = getDb();
    const [row] = await db
      .select({
        id: posts.id,
        slug: posts.slug,
        title: posts.title,
        excerpt: posts.excerpt,
        publishedAt: posts.publishedAt,
        authorName: users.displayName,
        authorUsername: users.username,
      })
      .from(posts)
      .innerJoin(users, eq(posts.authorId, users.id))
      .where(and(eq(posts.slug, slug), eq(posts.status, "published")))
      .limit(1);

    if (!row) {
      return null;
    }

    return {
      id: row.id,
      slug: row.slug,
      title: row.title,
      excerpt: row.excerpt,
      publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
      authorName: row.authorName,
      authorUsername: row.authorUsername,
    };
  } catch (error) {
    console.error("Failed to fetch quoted post by slug:", error);
    return null;
  }
}

export async function fetchPostRequoteContext(
  postId: string,
  quotedPostId: string | null | undefined
): Promise<PostRequoteContext> {
  try {
    const db = getDb();
    const [quotedRows, responseRows] = await Promise.all([
      quotedPostId
        ? db
            .select({
              id: posts.id,
              slug: posts.slug,
              title: posts.title,
              excerpt: posts.excerpt,
              publishedAt: posts.publishedAt,
              authorName: users.displayName,
              authorUsername: users.username,
            })
            .from(posts)
            .innerJoin(users, eq(posts.authorId, users.id))
            .where(
              and(eq(posts.id, quotedPostId), eq(posts.status, "published"))
            )
            .limit(1)
        : Promise.resolve([]),
      db
        .select({
          id: posts.id,
          slug: posts.slug,
          title: posts.title,
          excerpt: posts.excerpt,
          publishedAt: posts.publishedAt,
          authorName: users.displayName,
          authorUsername: users.username,
        })
        .from(posts)
        .innerJoin(users, eq(posts.authorId, users.id))
        .where(
          and(eq(posts.quotedPostId, postId), eq(posts.status, "published"))
        )
        .orderBy(desc(posts.publishedAt), desc(posts.createdAt))
        .limit(10),
    ]);

    const mapSummary = (row: (typeof responseRows)[number]) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      excerpt: row.excerpt,
      publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
      authorName: row.authorName,
      authorUsername: row.authorUsername,
    });

    return {
      quotedPost: quotedRows[0] ? mapSummary(quotedRows[0]) : null,
      responses: responseRows.map(mapSummary),
    };
  } catch (error) {
    console.error("Failed to fetch post requote context:", error);
    return { quotedPost: null, responses: [] };
  }
}
