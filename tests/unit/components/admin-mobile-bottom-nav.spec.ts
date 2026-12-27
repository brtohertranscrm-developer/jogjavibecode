import { describe, expect, it } from "vite-plus/test";
import { getMobileBottomTabs } from "@/components/admin-panel/data/sidebar-data";
import { USER_ROLE } from "@/lib/auth/roles";

describe("getMobileBottomTabs", () => {
  it("returns primary admin tabs for admins", () => {
    const tabs = getMobileBottomTabs(USER_ROLE.ADMIN);
    expect(tabs.map((item) => item.tab)).toEqual([
      "overview",
      "projects",
      "events-approval",
      "resources-approval",
    ]);
  });

  it("returns moderation tabs for moderators without admin-only boards", () => {
    const tabs = getMobileBottomTabs(USER_ROLE.MODERATOR);
    expect(tabs.map((item) => item.tab)).toEqual([
      "events-approval",
      "resources-approval",
      "comments",
      "videos",
    ]);
    expect(tabs.some((item) => item.tab === "overview")).toBe(false);
    expect(tabs.some((item) => item.tab === "projects")).toBe(false);
  });

  it("returns empty array for regular members or missing role", () => {
    expect(getMobileBottomTabs(USER_ROLE.USER)).toEqual([]);
    expect(getMobileBottomTabs(null)).toEqual([]);
    expect(getMobileBottomTabs(undefined)).toEqual([]);
  });
});
