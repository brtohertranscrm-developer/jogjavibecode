import { count, desc, eq, inArray, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import {
  comments,
  likes,
  postReactions,
  posts,
  projects,
  resources,
  users,
  views,
} from "@/lib/db/schema";
import { fetchApprovedEvents } from "@/lib/server/events-public";
import type { PublicResource } from "@/lib/server/resources-public";
import { fetchApprovedResources } from "@/lib/server/resources-public";
import type { OriginBadge } from "@/lib/taxonomy";
import type { AIEvent } from "@/types/events";

export interface HomeTopArticle {
  authorAvatarUrl: string | null;
  authorName: string;
  authorOriginBadge: OriginBadge | null;
  authorUsername: string;
  commentsCount: number;
  coverImage: string | null;
  excerpt: string | null;
  id: string;
  likesCount: number;
  publishedAt: string | null;
  readTimeMinutes: number | null;
  slug: string;
  title: string;
  viewsCount: number;
}

export interface HomeTopContributor {
  avatarUrl: string | null;
  displayName: string;
  id: string;
  originBadge: OriginBadge | null;
  postCount: number;
  username: string;
}

export interface HomeCommunityStats {
  articles: number;
  members: number;
  projects: number;
  resources: number;
}

export interface HomeCommunityData {
  featuredResources: PublicResource[];
  stats: HomeCommunityStats;
  topArticles: HomeTopArticle[];
  topContributors: HomeTopContributor[];
  upcomingEvents: AIEvent[];
}

const EMPTY_COMMUNITY_DATA: HomeCommunityData = {
  topArticles: [],
  topContributors: [],
  upcomingEvents: [],
  featuredResources: [],
  stats: { articles: 0, projects: 0, members: 0, resources: 0 },
};

async function fetchTopArticles(): Promise<HomeTopArticle[]> {
  const db = getDb();
  const postRows = await db
    .select({
      id: posts.id,
      slug: posts.slug,
      title: posts.title,
      excerpt: posts.excerpt,
      coverImage: posts.coverImage,
      publishedAt: posts.publishedAt,
      createdAt: posts.createdAt,
      readTimeMinutes: posts.readTimeMinutes,
      authorName: users.displayName,
      authorUsername: users.username,
      authorAvatarUrl: users.avatarUrl,
      authorOriginBadge: users.originBadge,
    })
    .from(posts)
    .innerJoin(users, eq(posts.authorId, users.id))
    .where(eq(posts.status, "published"))
    .orderBy(desc(posts.publishedAt), desc(posts.createdAt))
    .limit(24);

  if (postRows.length === 0) {
    return [];
  }

  const postIds = postRows.map((row) => row.id);
  const [viewRows, likeRows, reactionRows, commentRows] = await Promise.all([
    db
      .select({ postId: views.postId, total: count() })
      .from(views)
      .where(inArray(views.postId, postIds))
      .groupBy(views.postId),
    db
      .select({ postId: likes.postId, total: count() })
      .from(likes)
      .where(inArray(likes.postId, postIds))
      .groupBy(likes.postId),
    db
      .select({ postId: postReactions.postId, total: count() })
      .from(postReactions)
      .where(inArray(postReactions.postId, postIds))
      .groupBy(postReactions.postId)
      .catch(() => []),
    db
      .select({ postId: comments.postId, total: count() })
      .from(comments)
      .where(inArray(comments.postId, postIds))
      .groupBy(comments.postId),
  ]);

  const viewsMap = new Map(
    viewRows.map((row) => [row.postId, Number(row.total) || 0])
  );
  const likesMap = new Map(
    likeRows.map((row) => [row.postId, Number(row.total) || 0])
  );
  const reactionsMap = new Map(
    reactionRows.map((row) => [row.postId, Number(row.total) || 0])
  );
  const commentsMap = new Map(
    commentRows.map((row) => [row.postId, Number(row.total) || 0])
  );

  return postRows
    .map((row) => {
      const viewsCount = viewsMap.get(row.id) ?? 0;
      const likesCount =
        (likesMap.get(row.id) ?? 0) + (reactionsMap.get(row.id) ?? 0);
      const commentsCount = commentsMap.get(row.id) ?? 0;
      const publishedDate = row.publishedAt ?? row.createdAt;
      return {
        id: row.id,
        slug: row.slug,
        title: row.title,
        excerpt: row.excerpt,
        coverImage: row.coverImage,
        publishedAt: publishedDate ? publishedDate.toISOString() : null,
        readTimeMinutes: row.readTimeMinutes,
        authorName: row.authorName,
        authorUsername: row.authorUsername,
        authorAvatarUrl: row.authorAvatarUrl,
        authorOriginBadge:
          (row.authorOriginBadge as OriginBadge | null) ?? null,
        viewsCount,
        likesCount,
        commentsCount,
        score: likesCount * 3 + commentsCount * 2 + viewsCount,
      };
    })
    .sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      return (b.publishedAt ?? "").localeCompare(a.publishedAt ?? "");
    })
    .slice(0, 6)
    .map(({ score: _score, ...article }) => article);
}

async function fetchTopContributors(): Promise<HomeTopContributor[]> {
  const db = getDb();
  const rows = await db
    .select({
      id: users.id,
      username: users.username,
      displayName: users.displayName,
      avatarUrl: users.avatarUrl,
      originBadge: users.originBadge,
      postCount: count(posts.id),
    })
    .from(posts)
    .innerJoin(users, eq(posts.authorId, users.id))
    .where(
      sql`${posts.status} = 'published' AND ${users.isSuspended} is not true`
    )
    .groupBy(
      users.id,
      users.username,
      users.displayName,
      users.avatarUrl,
      users.originBadge
    )
    .orderBy(desc(count(posts.id)), desc(users.displayName))
    .limit(5);

  return rows.map((row) => ({
    id: row.id,
    username: row.username,
    displayName: row.displayName,
    avatarUrl: row.avatarUrl,
    originBadge: (row.originBadge as OriginBadge | null) ?? null,
    postCount: Number(row.postCount) || 0,
  }));
}

async function fetchStats(): Promise<HomeCommunityStats> {
  const db = getDb();
  const [articleCount, projectCount, memberCount, resourceCount] =
    await Promise.all([
      db
        .select({ total: count() })
        .from(posts)
        .where(eq(posts.status, "published")),
      db.select({ total: count() }).from(projects),
      db
        .select({ total: count() })
        .from(users)
        .where(
          sql`${users.usernameClaimedAt} is not null AND ${users.isSuspended} is not true`
        ),
      db
        .select({ total: count() })
        .from(resources)
        .where(eq(resources.status, "approved")),
    ]);

  return {
    articles: Number(articleCount[0]?.total) || 0,
    projects: Number(projectCount[0]?.total) || 0,
    members: Number(memberCount[0]?.total) || 0,
    resources: Number(resourceCount[0]?.total) || 0,
  };
}

export async function fetchHomeCommunityData(): Promise<HomeCommunityData> {
  try {
    const [topArticles, topContributors, allEvents, allResources, stats] =
      await Promise.all([
        fetchTopArticles().catch((err) => {
          console.error("[home-community] topArticles failed:", err);
          return [];
        }),
        fetchTopContributors().catch((err) => {
          console.error("[home-community] topContributors failed:", err);
          return [];
        }),
        fetchApprovedEvents().catch((err) => {
          console.error("[home-community] events failed:", err);
          return [];
        }),
        fetchApprovedResources().catch((err) => {
          console.error("[home-community] resources failed:", err);
          return [];
        }),
        fetchStats().catch((err) => {
          console.error("[home-community] stats failed:", err);
          return EMPTY_COMMUNITY_DATA.stats;
        }),
      ]);

    const activeEvents = allEvents.filter((event) => event.status !== "past");
    const upcomingEvents = (
      activeEvents.length > 0 ? activeEvents : allEvents
    ).slice(0, 3);

    return {
      topArticles,
      topContributors,
      upcomingEvents,
      featuredResources: allResources.slice(0, 4),
      stats,
    };
  } catch (err) {
    console.error("[home-community] failed:", err);
    return EMPTY_COMMUNITY_DATA;
  }
}
