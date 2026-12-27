import {
  BookOpen,
  CalendarDays,
  Folder,
  LayoutDashboard,
  MessageCircle,
  Newspaper,
  Quote,
  Shield,
  Users,
  Wrench,
} from "lucide-react";
import { BrandYoutube } from "@/components/icons/brand-icons";
import type { DashboardTabValue } from "@/lib/admin/dashboard-tabs";
import {
  canAccessDashboardTab,
  DEFAULT_DASHBOARD_TAB,
  isDashboardTabValue,
} from "@/lib/admin/dashboard-tabs";
import { USER_ROLE } from "@/lib/auth/roles";
import type { NavGroup, NavItem } from "../types";

// Navigation groups for admin sidebar
export const sidebarData: { navGroups: NavGroup[] } = {
  navGroups: [
    {
      title: "General",
      items: [
        {
          title: "Dashboard",
          icon: LayoutDashboard,
          items: [
            {
              title: "Overview",
              url: "/dashboard",
            },
            {
              title: "Analytics",
              url: "/dashboard?tab=analytics",
            },
          ],
        },
      ],
    },
    {
      title: "Content",
      items: [
        {
          title: "Projects",
          url: "/dashboard?tab=projects",
          icon: Folder,
        },
        {
          title: "Blog Posts",
          url: "/dashboard?tab=blog",
          icon: Newspaper,
        },
        {
          title: "Events",
          url: "/dashboard?tab=events-approval",
          icon: CalendarDays,
        },
        {
          title: "Resources",
          url: "/dashboard?tab=resources-approval",
          icon: Wrench,
        },
        {
          title: "Glossary",
          url: "/dashboard?tab=glossary",
          icon: BookOpen,
        },
        {
          title: "Testimonials",
          url: "/dashboard?tab=testimonials",
          icon: Quote,
        },
        {
          title: "Homepage videos",
          url: "/dashboard?tab=videos",
          icon: BrandYoutube,
        },
      ],
    },
    {
      title: "Community",
      items: [
        {
          title: "Users",
          url: "/dashboard?tab=users",
          icon: Users,
        },
        {
          title: "Admin management",
          url: "/dashboard?tab=admin-management",
          icon: Shield,
        },
        {
          title: "Comments",
          url: "/dashboard?tab=comments",
          icon: MessageCircle,
        },
      ],
    },
  ],
};

/** Board tab a sidebar url points at ("/dashboard" is the overview). */
function tabOfUrl(url: string): string {
  const query = url.split("?")[1] ?? "";
  return new URLSearchParams(query).get("tab") ?? DEFAULT_DASHBOARD_TAB;
}

function canSeeUrl(role: number | null | undefined, url: string): boolean {
  const tab = tabOfUrl(url);
  return isDashboardTabValue(tab) && canAccessDashboardTab(role, tab);
}

function filterNavItem(
  role: number | null | undefined,
  item: NavItem
): NavItem | null {
  if (item.items) {
    const items = item.items.filter((sub) => canSeeUrl(role, sub.url));
    return items.length > 0 ? { ...item, items } : null;
  }
  return canSeeUrl(role, item.url) ? item : null;
}

/**
 * Sidebar groups for a viewer's role: admins get every board, moderators only
 * the moderation boards. Empty groups are dropped.
 */
export function getSidebarNavGroups(
  role: number | null | undefined
): NavGroup[] {
  return sidebarData.navGroups
    .map((group) => ({
      ...group,
      items: group.items
        .map((item) => filterNavItem(role, item))
        .filter((item): item is NavItem => item !== null),
    }))
    .filter((group) => group.items.length > 0);
}

export type MobileBottomTabLabelKey =
  "overview" | "projects" | "events" | "resources" | "comments" | "videos";

export interface MobileBottomTabItem {
  icon: React.ElementType;
  labelKey: MobileBottomTabLabelKey;
  tab: DashboardTabValue;
  url: string;
}

const ADMIN_MOBILE_BOTTOM_TABS: MobileBottomTabItem[] = [
  {
    tab: "overview",
    labelKey: "overview",
    url: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    tab: "projects",
    labelKey: "projects",
    url: "/dashboard?tab=projects",
    icon: Folder,
  },
  {
    tab: "events-approval",
    labelKey: "events",
    url: "/dashboard?tab=events-approval",
    icon: CalendarDays,
  },
  {
    tab: "resources-approval",
    labelKey: "resources",
    url: "/dashboard?tab=resources-approval",
    icon: Wrench,
  },
];

const MODERATOR_MOBILE_BOTTOM_TABS: MobileBottomTabItem[] = [
  {
    tab: "events-approval",
    labelKey: "events",
    url: "/dashboard?tab=events-approval",
    icon: CalendarDays,
  },
  {
    tab: "resources-approval",
    labelKey: "resources",
    url: "/dashboard?tab=resources-approval",
    icon: Wrench,
  },
  {
    tab: "comments",
    labelKey: "comments",
    url: "/dashboard?tab=comments",
    icon: MessageCircle,
  },
  {
    tab: "videos",
    labelKey: "videos",
    url: "/dashboard?tab=videos",
    icon: BrandYoutube,
  },
];

/** Primary mobile bottom-bar destinations filtered by viewer role. */
export function getMobileBottomTabs(
  role: number | null | undefined
): MobileBottomTabItem[] {
  const candidates =
    role === USER_ROLE.ADMIN
      ? ADMIN_MOBILE_BOTTOM_TABS
      : MODERATOR_MOBILE_BOTTOM_TABS;
  return candidates.filter((item) => canAccessDashboardTab(role, item.tab));
}
