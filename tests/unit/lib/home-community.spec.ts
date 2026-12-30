import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { fetchHomeCommunityData } from "@/lib/server/home-community";
import { makeFakeDb } from "@/tests/unit/lib/fake-db";

const h = vi.hoisted(() => {
  const state: {
    postRows: unknown[];
    countRows: unknown[];
    contributorRows: unknown[];
    statsTotalQueue: number[];
  } = {
    postRows: [],
    countRows: [],
    contributorRows: [],
    statsTotalQueue: [],
  };

  function resolveRows(
    selection: Record<string, unknown> | undefined
  ): unknown[] {
    const keys = Object.keys(selection ?? {});
    if (keys.includes("authorOriginBadge")) {
      return state.postRows;
    }
    if (keys.includes("postId") && keys.includes("total")) {
      return state.countRows;
    }
    if (keys.includes("postCount")) {
      return state.contributorRows;
    }
    if (keys.length === 1 && keys[0] === "total") {
      return [{ total: state.statsTotalQueue.shift() ?? 0 }];
    }
    return [];
  }

  return { state, resolveRows };
});

vi.mock("@/lib/db", () => ({
  getDb: () => makeFakeDb(h.resolveRows),
}));

vi.mock("@/lib/server/events-public", () => ({
  fetchApprovedEvents: () => Promise.resolve([]),
}));

vi.mock("@/lib/server/resources-public", () => ({
  fetchApprovedResources: () => Promise.resolve([]),
}));

beforeEach(() => {
  h.state.postRows = [];
  h.state.countRows = [];
  h.state.contributorRows = [];
  h.state.statsTotalQueue = [0, 0, 0, 0];
});

describe("fetchHomeCommunityData — newest article headline ordering", () => {
  it("orders articles newest first regardless of higher engagement on older posts", async () => {
    h.state.postRows = [
      {
        id: "post-older-popular",
        slug: "older-popular",
        title: "Older Popular Article",
        excerpt: "Lots of views and likes",
        coverImage: "https://img.example.com/old.png",
        publishedAt: new Date("2026-12-01T10:00:00Z"),
        createdAt: new Date("2026-12-01T09:00:00Z"),
        readTimeMinutes: 5,
        authorName: "Budi",
        authorUsername: "budi",
        authorAvatarUrl: null,
        authorOriginBadge: "local",
      },
      {
        id: "post-newest",
        slug: "newest-article",
        title: "Brand New Headline Article",
        excerpt: "Fresh off the press",
        coverImage: "https://img.example.com/new.png",
        publishedAt: new Date("2026-12-30T08:00:00Z"),
        createdAt: new Date("2026-12-30T07:50:00Z"),
        readTimeMinutes: 3,
        authorName: "Sari",
        authorUsername: "sari",
        authorAvatarUrl: null,
        authorOriginBadge: "diaspora",
      },
      {
        id: "post-middle-fallback-created",
        slug: "middle-article",
        title: "Middle Article Without PublishedAt",
        excerpt: null,
        coverImage: null,
        publishedAt: null,
        createdAt: new Date("2026-12-15T12:00:00Z"),
        readTimeMinutes: 4,
        authorName: "Adi",
        authorUsername: "adi",
        authorAvatarUrl: null,
        authorOriginBadge: "global",
      },
    ];

    // Engagement counts on the older post (views, likes, reactions, comments)
    h.state.countRows = [{ postId: "post-older-popular", total: 10 }];

    const data = await fetchHomeCommunityData();

    expect(data.topArticles.map((article) => article.slug)).toEqual([
      "newest-article",
      "middle-article",
      "older-popular",
    ]);
    expect(data.topArticles[0]?.viewsCount).toBe(0);
    expect(data.topArticles[2]?.viewsCount).toBe(10);
    expect(data.topArticles[2]?.likesCount).toBe(20);
    expect(data.topArticles[2]?.commentsCount).toBe(10);
  });

  it("caps homepage articles at 6 items", async () => {
    h.state.postRows = Array.from({ length: 8 }, (_, idx) => ({
      id: `post-${idx}`,
      slug: `post-${idx}`,
      title: `Post ${idx}`,
      excerpt: null,
      coverImage: null,
      publishedAt: new Date(`2026-12-0${idx + 1}T00:00:00Z`),
      createdAt: new Date(`2026-12-0${idx + 1}T00:00:00Z`),
      readTimeMinutes: 2,
      authorName: "User",
      authorUsername: "user",
      authorAvatarUrl: null,
      authorOriginBadge: null,
    }));

    const data = await fetchHomeCommunityData();

    expect(data.topArticles).toHaveLength(6);
    expect(data.topArticles[0]?.slug).toBe("post-7");
    expect(data.topArticles[5]?.slug).toBe("post-2");
  });
});
