import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import {
  createGlossaryTerm,
  deleteGlossaryTerm,
  listAdminGlossaryTerms,
  updateGlossaryTerm,
} from "@/lib/actions/glossary";

const mocks = vi.hoisted(() => ({
  requireStaffUser: vi.fn(),
  mutationBlockReason: vi.fn(),
  insertValues: vi.fn(),
  updateSet: vi.fn(),
  updateReturning: vi.fn(),
  deleteReturning: vi.fn(),
  selectRows: vi.fn(),
}));

vi.mock("@/lib/server/auth", () => ({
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
    delete: () => ({
      where: () => ({
        returning: () => mocks.deleteReturning(),
      }),
    }),
    select: () => ({
      from: () => ({
        orderBy: () => mocks.selectRows(),
      }),
    }),
  }),
}));

const sampleInput = {
  term: "Context Window",
  category: "ai_prompting" as const,
  definitionId: "Batas daya ingat sementara AI dalam satu sesi obrolan.",
  definitionEn: "Temporary working memory limit of an AI in one chat session.",
  exampleId: "Ringkas konteks saat obrolan sudah terlalu panjang.",
  exampleEn: "Summarize context when a chat grows too long.",
  sortOrder: 40,
  isPublished: true,
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.requireStaffUser.mockResolvedValue({ id: "admin-1" });
  mocks.mutationBlockReason.mockResolvedValue(null);
  mocks.updateReturning.mockResolvedValue([{ id: "term-1" }]);
  mocks.deleteReturning.mockResolvedValue([{ id: "term-1" }]);
  mocks.selectRows.mockResolvedValue([]);
});

describe("listAdminGlossaryTerms", () => {
  it("rejects non-staff callers", async () => {
    mocks.requireStaffUser.mockRejectedValue(
      new Error("Unauthorized: admin or moderator access required")
    );
    const result = await listAdminGlossaryTerms();
    expect(result).toEqual({ terms: [], error: "Unauthorized" });
  });

  it("maps rows for staff callers", async () => {
    const now = new Date("2026-12-27T07:00:00.000Z");
    mocks.selectRows.mockResolvedValue([
      {
        id: "term-1",
        slug: "context-window",
        term: sampleInput.term,
        category: sampleInput.category,
        definitionId: sampleInput.definitionId,
        definitionEn: sampleInput.definitionEn,
        exampleId: sampleInput.exampleId,
        exampleEn: sampleInput.exampleEn,
        sortOrder: 40,
        isPublished: true,
        createdAt: now,
        updatedAt: now,
      },
    ]);
    const result = await listAdminGlossaryTerms();
    expect(result.error).toBeUndefined();
    expect(result.terms).toHaveLength(1);
    expect(result.terms[0]).toMatchObject({
      slug: "context-window",
      category: "ai_prompting",
      createdAt: "2026-12-27T07:00:00.000Z",
    });
  });
});

describe("createGlossaryTerm", () => {
  it("inserts a new glossary term for active staff", async () => {
    const result = await createGlossaryTerm(sampleInput);
    expect(result.success).toBe(true);
    expect(result.slug).toBe("context-window");
    expect(mocks.insertValues).toHaveBeenCalledWith(
      expect.objectContaining({
        term: "Context Window",
        category: "ai_prompting",
        createdBy: "admin-1",
      })
    );
  });

  it("blocks suspended staff before inserting", async () => {
    mocks.mutationBlockReason.mockResolvedValue("This account is suspended");
    const result = await createGlossaryTerm(sampleInput);
    expect(result).toEqual({
      success: false,
      error: "This account is suspended",
    });
    expect(mocks.insertValues).not.toHaveBeenCalled();
  });

  it("rejects unauthorized callers", async () => {
    mocks.requireStaffUser.mockRejectedValue(
      new Error("Unauthorized: admin or moderator access required")
    );
    const result = await createGlossaryTerm(sampleInput);
    expect(result).toEqual({ success: false, error: "Unauthorized" });
  });
});

describe("updateGlossaryTerm", () => {
  it("updates an existing glossary term for active staff", async () => {
    const result = await updateGlossaryTerm({ id: "term-1", ...sampleInput });
    expect(result).toEqual({ success: true });
    expect(mocks.updateSet).toHaveBeenCalledWith(
      expect.objectContaining({
        term: "Context Window",
        isPublished: true,
      })
    );
  });

  it("returns not found when no row matches", async () => {
    mocks.updateReturning.mockResolvedValue([]);
    const result = await updateGlossaryTerm({ id: "missing", ...sampleInput });
    expect(result).toEqual({
      success: false,
      error: "Glossary term not found",
    });
  });

  it("blocks suspended staff before updating", async () => {
    mocks.mutationBlockReason.mockResolvedValue("This account is suspended");
    const result = await updateGlossaryTerm({ id: "term-1", ...sampleInput });
    expect(result).toEqual({
      success: false,
      error: "This account is suspended",
    });
    expect(mocks.updateSet).not.toHaveBeenCalled();
  });
});

describe("deleteGlossaryTerm", () => {
  it("deletes an existing glossary term for active staff", async () => {
    const result = await deleteGlossaryTerm("term-1");
    expect(result).toEqual({ success: true });
  });

  it("returns not found when no row matches", async () => {
    mocks.deleteReturning.mockResolvedValue([]);
    const result = await deleteGlossaryTerm("missing");
    expect(result).toEqual({
      success: false,
      error: "Glossary term not found",
    });
  });

  it("blocks suspended staff before deleting", async () => {
    mocks.mutationBlockReason.mockResolvedValue("This account is suspended");
    const result = await deleteGlossaryTerm("term-1");
    expect(result).toEqual({
      success: false,
      error: "This account is suspended",
    });
    expect(mocks.deleteReturning).not.toHaveBeenCalled();
  });
});
