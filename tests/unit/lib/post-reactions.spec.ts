import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { togglePostReaction } from "@/lib/actions/post-reactions";

const mocks = vi.hoisted(() => ({
  requireUser: vi.fn(),
  mutationBlockReason: vi.fn(),
  deleteReturning: vi.fn(),
  insertValues: vi.fn(),
  groupBy: vi.fn(),
  viewerWhere: vi.fn(),
}));

vi.mock("@/lib/server/auth", () => ({
  requireUser: mocks.requireUser,
}));

vi.mock("@/lib/server/account-status", () => ({
  mutationBlockReason: mocks.mutationBlockReason,
}));

vi.mock("@/lib/db", () => ({
  getDb: () => ({
    delete: () => ({
      where: () => ({
        returning: () => mocks.deleteReturning(),
      }),
    }),
    insert: () => ({
      values: (values: unknown) => {
        mocks.insertValues(values);
        return {
          onConflictDoNothing: () => Promise.resolve(),
        };
      },
    }),
    select: (fields: Record<string, unknown>) => ({
      from: () => ({
        where: () =>
          "total" in fields
            ? { groupBy: () => mocks.groupBy() }
            : mocks.viewerWhere(),
      }),
    }),
  }),
}));

beforeEach(() => {
  vi.clearAllMocks();
  mocks.requireUser.mockResolvedValue({ id: "user-1" });
  mocks.mutationBlockReason.mockResolvedValue(null);
  mocks.deleteReturning.mockResolvedValue([]);
  mocks.groupBy.mockResolvedValue([{ reactionType: "helpful", total: 1 }]);
  mocks.viewerWhere.mockResolvedValue([{ reactionType: "helpful" }]);
});

describe("togglePostReaction", () => {
  it("adds a reaction when not yet reacted", async () => {
    const result = await togglePostReaction("post-1", "helpful");
    expect(result.success).toBe(true);
    expect(mocks.insertValues).toHaveBeenCalledWith({
      postId: "post-1",
      userId: "user-1",
      reactionType: "helpful",
    });
    expect(result.summary?.counts.helpful).toBe(1);
    expect(result.summary?.viewerReactions).toEqual(["helpful"]);
  });

  it("removes a reaction when already reacted", async () => {
    mocks.deleteReturning.mockResolvedValue([{ id: "rx-1" }]);
    mocks.groupBy.mockResolvedValue([]);
    mocks.viewerWhere.mockResolvedValue([]);

    const result = await togglePostReaction("post-1", "helpful");
    expect(result.success).toBe(true);
    expect(mocks.insertValues).not.toHaveBeenCalled();
    expect(result.summary?.counts.helpful).toBe(0);
    expect(result.summary?.viewerReactions).toEqual([]);
  });

  it("blocks suspended users before writing", async () => {
    mocks.mutationBlockReason.mockResolvedValue("Account suspended");
    const result = await togglePostReaction("post-1", "like");
    expect(result).toEqual({ success: false, error: "Account suspended" });
    expect(mocks.insertValues).not.toHaveBeenCalled();
  });

  it("rejects anonymous users", async () => {
    mocks.requireUser.mockRejectedValue(new Error("Unauthorized"));
    const result = await togglePostReaction("post-1", "like");
    expect(result.success).toBe(false);
    expect(mocks.insertValues).not.toHaveBeenCalled();
  });
});
