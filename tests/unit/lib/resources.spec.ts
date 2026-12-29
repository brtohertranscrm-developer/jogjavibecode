import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import {
  approveResource,
  getPendingResources,
  rejectResource,
  submitResource,
} from "@/lib/actions/resources";
import { ResourceSubmissionSchema } from "@/lib/actions/resources.functions";
import {
  normalizeResourceHttpUrl,
  validateResourceDraft,
} from "@/lib/resources-form";

const mocks = vi.hoisted(() => ({
  requireUser: vi.fn(),
  requireStaffUser: vi.fn(),
  mutationBlockReason: vi.fn(),
  insertValues: vi.fn(),
  updateSet: vi.fn(),
  updateReturning: vi.fn(),
  selectRows: vi.fn(),
}));

vi.mock("@/lib/server/auth", () => ({
  requireUser: mocks.requireUser,
  requireStaffUser: mocks.requireStaffUser,
}));

vi.mock("@/lib/server/account-status", () => ({
  mutationBlockReason: mocks.mutationBlockReason,
}));

vi.mock("@/lib/db", () => ({
  getDb: () => ({
    insert: () => ({
      values: (values: unknown) => {
        mocks.insertValues(values);
        return Promise.resolve();
      },
    }),
    update: () => ({
      set: (values: unknown) => {
        mocks.updateSet(values);
        return {
          where: () => ({
            returning: () => mocks.updateReturning(),
          }),
        };
      },
    }),
    select: () => ({
      from: () => ({
        leftJoin: () => ({
          where: () => ({
            orderBy: () => mocks.selectRows(),
          }),
        }),
      }),
    }),
  }),
}));

const sampleResource = {
  name: "Cursor Rules Starter",
  description: "Starter rules for TanStack Start projects.",
  url: "https://example.com/cursor-rules",
  repoUrl: "https://github.com/example/cursor-rules",
  category: "rules_prompts" as const,
  pricingModel: "open_source" as const,
  tags: ["cursor", "rules"],
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.requireUser.mockResolvedValue({ id: "user-1" });
  mocks.requireStaffUser.mockResolvedValue({ id: "admin-1" });
  mocks.mutationBlockReason.mockResolvedValue(null);
  mocks.updateReturning.mockResolvedValue([{ id: "res-1" }]);
  mocks.selectRows.mockResolvedValue([]);
});

describe("submitResource", () => {
  it("stores a pending community_pick resource for signed-in users", async () => {
    const result = await submitResource(sampleResource);
    expect(result.success).toBe(true);
    expect(mocks.insertValues).toHaveBeenCalledWith(
      expect.objectContaining({
        name: sampleResource.name,
        category: "rules_prompts",
        pricingModel: "open_source",
        status: "pending",
        curationStatus: "community_pick",
        submittedBy: "user-1",
      })
    );
  });

  it("blocks suspended users before writing", async () => {
    mocks.mutationBlockReason.mockResolvedValue("Account suspended");
    const result = await submitResource(sampleResource);
    expect(result).toEqual({ success: false, error: "Account suspended" });
    expect(mocks.insertValues).not.toHaveBeenCalled();
  });

  it("rejects anonymous callers", async () => {
    mocks.requireUser.mockRejectedValue(new Error("Unauthorized"));
    const result = await submitResource(sampleResource);
    expect(result.success).toBe(false);
    expect(mocks.insertValues).not.toHaveBeenCalled();
  });
});

describe("staff resource moderation", () => {
  it("lists pending resources only for staff", async () => {
    mocks.selectRows.mockResolvedValue([
      {
        id: "res-1",
        slug: "cursor-rules",
        name: "Cursor Rules",
        description: "Desc",
        url: "https://example.com",
        repoUrl: null,
        category: "rules_prompts",
        pricingModel: "free",
        curationStatus: "community_pick",
        status: "pending",
        tags: [],
        createdAt: new Date("2026-12-27T00:00:00.000Z"),
        submittedByName: "Ana",
      },
    ]);
    const result = await getPendingResources();
    expect(result.resources).toHaveLength(1);
    expect(result.error).toBeUndefined();

    mocks.requireStaffUser.mockRejectedValue(new Error("Forbidden"));
    const denied = await getPendingResources();
    expect(denied).toEqual({ resources: [], error: "Unauthorized" });
  });

  it("approves a resource as verified or community_pick", async () => {
    const result = await approveResource("res-1", "verified");
    expect(result).toEqual({ success: true });
    expect(mocks.updateSet).toHaveBeenCalledWith(
      expect.objectContaining({
        status: "approved",
        curationStatus: "verified",
      })
    );
  });

  it("rejects a resource when called by staff", async () => {
    const result = await rejectResource("res-1");
    expect(result).toEqual({ success: true });
    expect(mocks.updateSet).toHaveBeenCalledWith(
      expect.objectContaining({ status: "rejected" })
    );
  });

  it("denies non-staff moderation calls", async () => {
    mocks.requireStaffUser.mockRejectedValue(new Error("Forbidden"));
    expect(await approveResource("res-1", "verified")).toEqual({
      success: false,
      error: "Unauthorized",
    });
    expect(await rejectResource("res-1")).toEqual({
      success: false,
      error: "Unauthorized",
    });
    expect(mocks.updateSet).not.toHaveBeenCalled();
  });
});

describe("resource form validation", () => {
  it("normalizes missing https:// prefix on valid domains", () => {
    expect(normalizeResourceHttpUrl("example.com/tool")).toBe(
      "https://example.com/tool"
    );
    expect(normalizeResourceHttpUrl("http://example.com")).toBe(
      "http://example.com"
    );
    expect(normalizeResourceHttpUrl("javascript:alert(1)")).toBe(
      "javascript:alert(1)"
    );
  });

  it("validates descriptions up to 1000 characters and normalizes URLs", () => {
    const parsed = ResourceSubmissionSchema.parse({
      name: "Cursor Rules Starter",
      description: "a".repeat(800),
      url: "example.com/rules",
      repoUrl: "",
      category: "rules_prompts",
      pricingModel: "open_source",
      tags: ["cursor"],
    });
    expect(parsed.url).toBe("https://example.com/rules");
  });

  it("returns specific validation keys for invalid drafts", () => {
    expect(
      validateResourceDraft({
        name: "A",
        description: "Valid description",
        url: "https://example.com",
        repoUrl: "",
        tagsText: "",
      })
    ).toEqual({ ok: false, errorKey: "nameLength" });

    expect(
      validateResourceDraft({
        name: "Valid Name",
        description: "Test",
        url: "https://example.com",
        repoUrl: "",
        tagsText: "",
      })
    ).toEqual({ ok: false, errorKey: "descTooShort" });

    expect(
      validateResourceDraft({
        name: "Valid Name",
        description: "Valid description",
        url: "javascript:alert(1)",
        repoUrl: "",
        tagsText: "",
      })
    ).toEqual({ ok: false, errorKey: "urlInvalid" });
  });
});
