import { and, desc, eq, ilike, isNotNull, isNull, or } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { containsPattern } from "@/lib/db/like-pattern";
import {
  events,
  glossaryTerms,
  posts,
  projects,
  resources,
  users,
} from "@/lib/db/schema";

const MAX_RESULTS_PER_GROUP = 5;
const MIN_SEARCH_CHARS = 2;

export interface PublicSearchProjectItem {
  category: string;
  id: number;
  slug: string;
  tagline: string | null;
  title: string;
}

export interface PublicSearchPostItem {
  excerpt: string | null;
  id: string;
  slug: string;
  title: string;
}

export interface PublicSearchResourceItem {
  category: string;
  id: string;
  name: string;
  slug: string;
}

export interface PublicSearchGlossaryItem {
  category: string;
  id: string;
  slug: string;
  term: string;
}

export interface PublicSearchEventItem {
  date: string;
  id: string;
  name: string;
  slug: string;
}

export interface PublicSearchMemberItem {
  displayName: string;
  id: string;
  username: string;
}

export interface PublicSearchResult {
  events: PublicSearchEventItem[];
  glossary: PublicSearchGlossaryItem[];
  members: PublicSearchMemberItem[];
  posts: PublicSearchPostItem[];
  projects: PublicSearchProjectItem[];
  resources: PublicSearchResourceItem[];
}

const EMPTY_RESULT: PublicSearchResult = {
  projects: [],
  posts: [],
  resources: [],
  glossary: [],
  events: [],
  members: [],
};

/**
 * Searches public community content across showcase projects, published blog
 * posts, approved resources, published glossary terms, approved events, and
 * claimed members. Returns empty groups for queries shorter than 2 chars.
 */
export async function searchPublicCommunity(
  rawQuery: string
): Promise<PublicSearchResult> {
  const trimmed = rawQuery.trim();
  if (trimmed.length < MIN_SEARCH_CHARS) {
    return EMPTY_RESULT;
  }

  try {
    const db = getDb();
    const pattern = containsPattern(trimmed);

    const [
      projectRows,
      postRows,
      resourceRows,
      glossaryRows,
      eventRows,
      memberRows,
    ] = await Promise.all([
      db
        .select({
          id: projects.id,
          title: projects.title,
          slug: projects.slug,
          tagline: projects.tagline,
          category: projects.category,
        })
        .from(projects)
        .where(
          or(
            ilike(projects.title, pattern),
            ilike(projects.tagline, pattern),
            ilike(projects.description, pattern)
          )
        )
        .orderBy(desc(projects.createdAt))
        .limit(MAX_RESULTS_PER_GROUP),
      db
        .select({
          id: posts.id,
          title: posts.title,
          slug: posts.slug,
          excerpt: posts.excerpt,
        })
        .from(posts)
        .where(
          and(
            eq(posts.status, "published"),
            isNotNull(posts.publishedAt),
            or(ilike(posts.title, pattern), ilike(posts.excerpt, pattern))
          )
        )
        .orderBy(desc(posts.publishedAt))
        .limit(MAX_RESULTS_PER_GROUP),
      db
        .select({
          id: resources.id,
          name: resources.name,
          slug: resources.slug,
          category: resources.category,
        })
        .from(resources)
        .where(
          and(
            eq(resources.status, "approved"),
            or(
              ilike(resources.name, pattern),
              ilike(resources.description, pattern)
            )
          )
        )
        .orderBy(desc(resources.approvedAt), desc(resources.createdAt))
        .limit(MAX_RESULTS_PER_GROUP),
      db
        .select({
          id: glossaryTerms.id,
          term: glossaryTerms.term,
          slug: glossaryTerms.slug,
          category: glossaryTerms.category,
        })
        .from(glossaryTerms)
        .where(
          and(
            eq(glossaryTerms.isPublished, true),
            or(
              ilike(glossaryTerms.term, pattern),
              ilike(glossaryTerms.definitionId, pattern),
              ilike(glossaryTerms.definitionEn, pattern)
            )
          )
        )
        .limit(MAX_RESULTS_PER_GROUP),
      db
        .select({
          id: events.id,
          name: events.name,
          slug: events.slug,
          date: events.date,
        })
        .from(events)
        .where(
          and(
            eq(events.approved, true),
            or(
              ilike(events.name, pattern),
              ilike(events.locationDetail, pattern)
            )
          )
        )
        .orderBy(desc(events.date))
        .limit(MAX_RESULTS_PER_GROUP),
      db
        .select({
          id: users.id,
          username: users.username,
          displayName: users.displayName,
        })
        .from(users)
        .where(
          and(
            isNotNull(users.usernameClaimedAt),
            or(eq(users.isSuspended, false), isNull(users.isSuspended)),
            or(
              ilike(users.username, pattern),
              ilike(users.displayName, pattern)
            )
          )
        )
        .limit(MAX_RESULTS_PER_GROUP),
    ]);

    return {
      projects: projectRows,
      posts: postRows,
      resources: resourceRows,
      glossary: glossaryRows,
      events: eventRows,
      members: memberRows,
    };
  } catch (error) {
    console.error(
      "Public community search failed:",
      error instanceof Error ? error.message : String(error)
    );
    return EMPTY_RESULT;
  }
}
