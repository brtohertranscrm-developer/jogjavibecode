import { Link, useSearch } from "@tanstack/react-router";
import { Home, LayoutGrid, LogOut } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import {
  getMobileBottomTabs,
  getSidebarNavGroups,
} from "@/components/admin-panel/data/sidebar-data";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  DEFAULT_DASHBOARD_TAB,
  resolveDashboardTab,
} from "@/lib/admin/dashboard-tabs";
import { signOut } from "@/lib/auth/client";
import { USER_ROLE } from "@/lib/auth/roles";
import { cn } from "@/lib/utils";
import type { User } from "@/types/homepage";

const WHITESPACE_SPLIT_RE = /\s+/u;

interface FlattenedNavTile {
  icon?: React.ElementType;
  key: string;
  tab: string;
  title: string;
  url: string;
}

function tabOfUrl(url: string): string {
  const query = url.split("?")[1] ?? "";
  return new URLSearchParams(query).get("tab") ?? DEFAULT_DASHBOARD_TAB;
}

function getInitials(name: string): string {
  const parts = name.trim().split(WHITESPACE_SPLIT_RE).filter(Boolean);
  if (parts.length === 0) {
    return "?";
  }
  const first = parts[0]?.[0] ?? "";
  const second = parts.length > 1 ? (parts[1]?.[0] ?? "") : "";
  return `${first}${second}`.toUpperCase();
}

export function MobileBottomNav({ user }: { user: User }) {
  const { t } = useTranslation("adminMobile");
  const [menuOpen, setMenuOpen] = useState(false);

  const tabParam = useSearch({
    strict: false,
    select: (search) => (search as { tab?: unknown }).tab,
  });
  const activeTab = resolveDashboardTab(
    typeof tabParam === "string" ? tabParam : null
  );

  const primaryTabs = getMobileBottomTabs(user.role);
  const isSecondaryActive = !primaryTabs.some((item) => item.tab === activeTab);
  const navGroups = getSidebarNavGroups(user.role);

  const displayName = user.displayName || user.name || user.username || "";
  const avatarSrc = user.avatar_url || user.avatar || "";
  const roleLabel =
    user.role === USER_ROLE.ADMIN ? t("roleAdmin") : t("roleModerator");

  async function handleSignOut() {
    const { error } = await signOut();
    if (error) {
      toast.error(t("signOutError"));
      return;
    }
    window.location.assign("/");
  }

  return (
    <>
      <nav
        aria-label={t("navAriaLabel")}
        className="bg-background/95 border-border fixed inset-x-0 bottom-0 z-40 border-t backdrop-blur-md md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="grid h-16 grid-cols-5 items-stretch px-1">
          {primaryTabs.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.tab;
            return (
              <Link
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative flex min-h-11 flex-col items-center justify-center gap-1 rounded-lg px-1 text-xs font-medium transition-colors active:scale-95",
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
                key={item.tab}
                to={item.url}
              >
                {isActive ? (
                  <span
                    aria-hidden="true"
                    className="bg-primary absolute top-0 h-0.5 w-8 rounded-full"
                  />
                ) : null}
                <Icon aria-hidden="true" className="h-5 w-5 shrink-0" />
                <span className="max-w-full truncate leading-none">
                  {t(`tabs.${item.labelKey}`)}
                </span>
              </Link>
            );
          })}

          <button
            aria-label={t("openMenuAriaLabel")}
            className={cn(
              "relative flex min-h-11 flex-col items-center justify-center gap-1 rounded-lg px-1 text-xs font-medium transition-colors active:scale-95",
              menuOpen || isSecondaryActive
                ? "text-primary"
                : "text-muted-foreground hover:text-foreground"
            )}
            onClick={() => setMenuOpen(true)}
            type="button"
          >
            {menuOpen || isSecondaryActive ? (
              <span
                aria-hidden="true"
                className="bg-primary absolute top-0 h-0.5 w-8 rounded-full"
              />
            ) : null}
            <LayoutGrid aria-hidden="true" className="h-5 w-5 shrink-0" />
            <span className="max-w-full truncate leading-none">
              {t("tabs.menu")}
            </span>
          </button>
        </div>
      </nav>

      <Sheet onOpenChange={setMenuOpen} open={menuOpen}>
        <SheetContent
          className="max-h-[85dvh] overflow-y-auto rounded-t-2xl px-4 pt-3 pb-6"
          showCloseButton={true}
          side="bottom"
          style={{
            paddingBottom: "calc(1.5rem + env(safe-area-inset-bottom))",
          }}
        >
          <div
            aria-hidden="true"
            className="bg-border mx-auto mb-3 h-1 w-10 rounded-full"
          />

          <SheetHeader className="mb-4 text-left">
            <SheetTitle>{t("sheetTitle")}</SheetTitle>
            <SheetDescription>{t("sheetDescription")}</SheetDescription>
          </SheetHeader>

          <div className="bg-card border-border mb-5 flex items-center gap-3 rounded-xl border p-3">
            <Avatar className="h-10 w-10 shrink-0 rounded-lg">
              <AvatarImage alt={displayName} src={avatarSrc} />
              <AvatarFallback className="rounded-lg">
                {getInitials(displayName)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="truncate text-sm font-semibold">{displayName}</p>
                <Badge className="shrink-0" variant="secondary">
                  {roleLabel}
                </Badge>
              </div>
              <p className="text-muted-foreground truncate text-xs">
                {user.email}
              </p>
            </div>
            {user.username ? (
              <Button
                asChild
                className="min-h-11 shrink-0"
                size="sm"
                variant="outline"
              >
                <a href={`/${user.username}`}>{t("viewProfile")}</a>
              </Button>
            ) : null}
          </div>

          <div className="space-y-4">
            {navGroups.map((group) => {
              const tiles: FlattenedNavTile[] = group.items.flatMap((item) => {
                if (item.items) {
                  return item.items.map((subItem) => ({
                    key: `${item.title}-${subItem.title}`,
                    title: subItem.title,
                    url: subItem.url,
                    tab: tabOfUrl(subItem.url),
                    icon: subItem.icon ?? item.icon,
                  }));
                }
                return [
                  {
                    key: item.title,
                    title: item.title,
                    url: item.url,
                    tab: tabOfUrl(item.url),
                    icon: item.icon,
                  },
                ];
              });

              return (
                <section className="space-y-2" key={group.title}>
                  <h3 className="text-muted-foreground px-1 text-xs font-semibold tracking-wider uppercase">
                    {group.title}
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {tiles.map((tile) => {
                      const TileIcon = tile.icon;
                      const isActive = activeTab === tile.tab;
                      return (
                        <Link
                          aria-current={isActive ? "page" : undefined}
                          className={cn(
                            "flex min-h-12 items-center gap-2.5 rounded-xl border px-3 py-2 text-sm font-medium transition-colors active:scale-95",
                            isActive
                              ? "border-primary bg-primary/10 text-primary"
                              : "border-border bg-card text-foreground hover:bg-accent"
                          )}
                          key={tile.key}
                          onClick={() => setMenuOpen(false)}
                          to={tile.url}
                        >
                          {TileIcon ? (
                            <TileIcon
                              aria-hidden="true"
                              className="h-4 w-4 shrink-0"
                            />
                          ) : null}
                          <span className="truncate">{tile.title}</span>
                        </Link>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>

          <div className="border-border mt-5 grid grid-cols-2 gap-2 border-t pt-3">
            <Button asChild className="min-h-11 w-full" variant="outline">
              <Link onClick={() => setMenuOpen(false)} to="/">
                <Home aria-hidden="true" className="h-4 w-4" />
                <span>{t("backToSite")}</span>
              </Link>
            </Button>
            <Button
              className="min-h-11 w-full"
              onClick={handleSignOut}
              variant="outline"
            >
              <LogOut aria-hidden="true" className="h-4 w-4" />
              <span>{t("signOut")}</span>
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
