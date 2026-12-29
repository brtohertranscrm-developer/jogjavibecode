import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { searchPublicCommunity } from "@/lib/server/public-search";
import { makeFakeDb } from "@/tests/unit/lib/fake-db";

const h = vi.hoisted(() => {
  const state: {
    events: unknown[];
    failKeys: string[];
    glossary: unknown[];
    members: unknown[];
    posts: unknown[];
    projects: unknown[];
    resources: unknown[];
  } = {
    projects: [],
    posts: [],
    resources: [],
    glossary: [],
    events: [],
    members: [],
    failKeys: [],
  };

  function resolveRows(
    selection: Record<string, unknown> | undefined
  ): unknown[] {
    const keys = Object.keys(selection ?? {});
    if (state.failKeys.some((key) => keys.includes(key))) {
      throw new Error("mocked db failure");
    }
    if (keys.includes("tagline")) {
      return state.projects;
    }
    if (keys.includes("excerpt")) {
      return state.posts;
    }
    if (keys.includes("term")) {
      return state.glossary;
    }
    if (keys.includes("date")) {
      return state.events;
    }
    if (keys.includes("username")) {
      return state.members;
    }
    if (keys.includes("name")) {
      return state.resources;
    }
    return [];
  }

  return { state, resolveRows };
});

vi.mock("@/lib/db", () => ({
  getDb: () => makeFakeDb(h.resolveRows),
}));

beforeEach(() => {
  h.state.projects = [];
  h.state.posts = [];
  h.state.resources = [];
  h.state.glossary = [];
  h.state.events = [];
  h.state.members = [];
  h.state.failKeys = [];
});

describe("searchPublicCommunity", () => {
  it("returns empty groups without querying for queries under 2 characters", async () => {
    h.state.failKeys = ["tagline"];

    const result = await searchPublicCommunity(" a ");

    expect(result).toEqual({
      projects: [],
      posts: [],
      resources: [],
      glossary: [],
      events: [],
      members: [],
    });
  });

  it("returns matching results across all public community groups", async () => {
    h.state.projects = [
      {
        id: 1,
        title: "Jogja AI Map",
        slug: "jogja-ai-map",
        tagline: "Peta komunitas",
        category: "ai_tools",
      },
    ];
    h.state.posts = [
      {
        id: "p1",
        title: "Vibe Coding Guide",
        slug: "vibe-coding-guide",
        excerpt: "Belajar bareng",
      },
    ];
    h.state.resources = [
      {
        id: "r1",
        name: "Cursor Rules",
        slug: "cursor-rules",
        category: "rules_prompts",
      },
    ];
    h.state.glossary = [
      {
        id: "g1",
        term: "Prompt",
        slug: "prompt",
        category: "ai_prompting",
      },
    ];
    h.state.events = [
      {
        id: "e1",
        name: "Kopdar Jogja",
        slug: "kopdar-jogja",
        date: "2026-12-30",
      },
    ];
    h.state.members = [
      {
        id: "u1",
        username: "budi",
        displayName: "Budi Santoso",
      },
    ];

    const result = await searchPublicCommunity("jogja");

    expect(result.projects).toHaveLength(1);
    expect(result.posts).toHaveLength(1);
    expect(result.resources).toHaveLength(1);
    expect(result.glossary).toHaveLength(1);
    expect(result.events).toHaveLength(1);
    expect(result.members).toHaveLength(1);
  });

  it("falls back to empty results when database throws", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    h.state.failKeys = ["tagline"];

    const result = await searchPublicCommunity("jogja");

    expect(result).toEqual({
      projects: [],
      posts: [],
      resources: [],
      glossary: [],
      events: [],
      members: [],
    });
    spy.mockRestore();
  });
});
