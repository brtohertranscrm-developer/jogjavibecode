import { useRouter } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Compass,
  Folder,
  Laptop,
  Moon,
  PenLine,
  Shield,
  Sun,
  Users,
  Wrench,
} from "lucide-react";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { ScrollArea } from "@/components/ui/scroll-area";
import { searchPublicCommunityFn } from "@/lib/actions/search.functions";
import { canAccessDashboard } from "@/lib/admin/dashboard-tabs";
import type { PublicSearchResult } from "@/lib/server/public-search";

const EMPTY_RESULTS: PublicSearchResult = {
  projects: [],
  posts: [],
  resources: [],
  glossary: [],
  events: [],
  members: [],
};

interface PublicCommandMenuProps {
  onOpenChange: (open: boolean) => void;
  open: boolean;
  role?: number | null;
}

export function PublicCommandMenu({
  open,
  onOpenChange,
  role,
}: PublicCommandMenuProps) {
  const router = useRouter();
  const { setTheme } = useTheme();
  const { t } = useTranslation("commandPalette");
  const { t: tCommon } = useTranslation("common");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PublicSearchResult>(EMPTY_RESULTS);
  const [loading, setLoading] = useState(false);
  const requestSeq = useRef(0);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setResults(EMPTY_RESULTS);
      setLoading(false);
      return;
    }

    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults(EMPTY_RESULTS);
      setLoading(false);
      return;
    }

    requestSeq.current += 1;
    const seq = requestSeq.current;
    setLoading(true);
    const timer = window.setTimeout(async () => {
      try {
        const next = await searchPublicCommunityFn({ data: { q: trimmed } });
        if (requestSeq.current === seq) {
          setResults(next);
        }
      } catch {
        if (requestSeq.current === seq) {
          setResults(EMPTY_RESULTS);
        }
      } finally {
        if (requestSeq.current === seq) {
          setLoading(false);
        }
      }
    }, 200);

    return () => window.clearTimeout(timer);
  }, [open, query]);

  const runAction = useCallback(
    (fn: () => unknown) => {
      onOpenChange(false);
      fn();
    },
    [onOpenChange]
  );

  const navItems = useMemo(() => {
    const base = [
      { label: t("nav.home"), action: () => router.navigate({ to: "/" }) },
      {
        label: t("nav.showcase"),
        action: () => router.navigate({ to: "/showcase" }),
      },
      { label: t("nav.blog"), action: () => router.navigate({ to: "/blog" }) },
      {
        label: t("nav.resources"),
        action: () => router.navigate({ to: "/resources" }),
      },
      {
        label: t("nav.events"),
        action: () => router.navigate({ to: "/events" }),
      },
      {
        label: t("nav.members"),
        action: () => router.navigate({ to: "/members" }),
      },
      {
        label: t("nav.glossary"),
        action: () => router.navigate({ to: "/glossary" }),
      },
      {
        label: t("nav.about"),
        action: () => router.navigate({ to: "/about" }),
      },
    ];
    if (canAccessDashboard(role)) {
      base.push({
        label: t("nav.dashboard"),
        action: () => router.navigate({ to: "/dashboard" }),
      });
    }
    return base;
  }, [role, router, t]);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredNavItems = useMemo(
    () =>
      normalizedQuery.length === 0
        ? navItems
        : navItems.filter((item) =>
            item.label.toLowerCase().includes(normalizedQuery)
          ),
    [navItems, normalizedQuery]
  );

  const themeItems = useMemo(
    () => [
      { id: "light" as const, label: t("theme.light"), Icon: Sun },
      { id: "dark" as const, label: t("theme.dark"), Icon: Moon },
      { id: "system" as const, label: t("theme.system"), Icon: Laptop },
    ],
    [t]
  );

  const filteredThemeItems = useMemo(
    () =>
      normalizedQuery.length === 0
        ? themeItems
        : themeItems.filter((item) =>
            item.label.toLowerCase().includes(normalizedQuery)
          ),
    [themeItems, normalizedQuery]
  );

  const hasRemoteResults =
    results.projects.length > 0 ||
    results.posts.length > 0 ||
    results.resources.length > 0 ||
    results.glossary.length > 0 ||
    results.events.length > 0 ||
    results.members.length > 0;

  const hasAnyResults =
    hasRemoteResults ||
    filteredNavItems.length > 0 ||
    filteredThemeItems.length > 0;

  return (
    <CommandDialog
      description={t("inputPlaceholder")}
      onOpenChange={onOpenChange}
      open={open}
      shouldFilter={false}
      title={tCommon("searchAriaLabel")}
    >
      <CommandInput
        onValueChange={setQuery}
        placeholder={t("inputPlaceholder")}
        value={query}
      />
      <CommandList>
        <ScrollArea className="h-80 pr-1" type="hover">
          {loading ? (
            <p className="text-muted-foreground py-6 text-center text-sm">
              {t("searching")}
            </p>
          ) : null}

          {loading || hasAnyResults ? null : (
            <CommandEmpty>{t("empty")}</CommandEmpty>
          )}

          {results.projects.length > 0 ? (
            <CommandGroup heading={t("groups.projects")}>
              {results.projects.map((item) => (
                <CommandItem
                  key={`project-${item.id}`}
                  onSelect={() =>
                    runAction(() =>
                      router.navigate({
                        to: "/project/$slug",
                        params: { slug: item.slug },
                      })
                    )
                  }
                  value={`project-${item.id}`}
                >
                  <Folder className="mr-2 size-4 shrink-0" />
                  <span className="truncate">{item.title}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          ) : null}

          {results.posts.length > 0 ? (
            <CommandGroup heading={t("groups.posts")}>
              {results.posts.map((item) => (
                <CommandItem
                  key={`post-${item.id}`}
                  onSelect={() =>
                    runAction(() =>
                      router.navigate({
                        to: "/blog/$slug",
                        params: { slug: item.slug },
                      })
                    )
                  }
                  value={`post-${item.id}`}
                >
                  <PenLine className="mr-2 size-4 shrink-0" />
                  <span className="truncate">{item.title}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          ) : null}

          {results.resources.length > 0 ? (
            <CommandGroup heading={t("groups.resources")}>
              {results.resources.map((item) => (
                <CommandItem
                  key={`resource-${item.id}`}
                  onSelect={() =>
                    runAction(() =>
                      router.navigate({
                        to: "/resources",
                        search: {
                          resourceCategory: "all",
                          pricing: "all",
                          q: item.name,
                        },
                      })
                    )
                  }
                  value={`resource-${item.id}`}
                >
                  <Wrench className="mr-2 size-4 shrink-0" />
                  <span className="truncate">{item.name}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          ) : null}

          {results.glossary.length > 0 ? (
            <CommandGroup heading={t("groups.glossary")}>
              {results.glossary.map((item) => (
                <CommandItem
                  key={`glossary-${item.id}`}
                  onSelect={() =>
                    runAction(() =>
                      router.navigate({
                        to: "/glossary",
                        search: {
                          glossaryCategory: "all",
                          q: item.term,
                        },
                      })
                    )
                  }
                  value={`glossary-${item.id}`}
                >
                  <BookOpen className="mr-2 size-4 shrink-0" />
                  <span className="truncate">{item.term}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          ) : null}

          {results.events.length > 0 ? (
            <CommandGroup heading={t("groups.events")}>
              {results.events.map((item) => (
                <CommandItem
                  key={`event-${item.id}`}
                  onSelect={() =>
                    runAction(() =>
                      router.navigate({
                        to: "/event/$slug",
                        params: { slug: item.slug },
                      })
                    )
                  }
                  value={`event-${item.id}`}
                >
                  <CalendarDays className="mr-2 size-4 shrink-0" />
                  <span className="truncate">{item.name}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          ) : null}

          {results.members.length > 0 ? (
            <CommandGroup heading={t("groups.members")}>
              {results.members.map((item) => (
                <CommandItem
                  key={`member-${item.id}`}
                  onSelect={() =>
                    runAction(() =>
                      router.navigate({
                        to: "/$username",
                        params: { username: item.username },
                      })
                    )
                  }
                  value={`member-${item.id}`}
                >
                  <Users className="mr-2 size-4 shrink-0" />
                  <span className="truncate">
                    {item.displayName} (@{item.username})
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          ) : null}

          {hasRemoteResults && filteredNavItems.length > 0 ? (
            <CommandSeparator />
          ) : null}

          {filteredNavItems.length > 0 ? (
            <CommandGroup heading={t("groups.navigation")}>
              {filteredNavItems.map((item) => (
                <CommandItem
                  key={item.label}
                  onSelect={() => runAction(item.action)}
                  value={`nav-${item.label}`}
                >
                  {item.label === t("nav.dashboard") ? (
                    <Shield className="mr-2 size-4 shrink-0" />
                  ) : (
                    <ArrowRight className="text-muted-foreground mr-2 size-4 shrink-0" />
                  )}
                  <span>{item.label}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          ) : null}

          {filteredThemeItems.length > 0 ? (
            <>
              <CommandSeparator />
              <CommandGroup heading={t("groups.theme")}>
                {filteredThemeItems.map(({ id, label, Icon }) => (
                  <CommandItem
                    key={id}
                    onSelect={() => runAction(() => setTheme(id))}
                    value={`theme-${id}`}
                  >
                    <Icon className="mr-2 size-4 shrink-0" />
                    <span>{label}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </>
          ) : null}

          {normalizedQuery.length === 0 ? (
            <div className="text-muted-foreground flex items-center gap-2 px-3 py-2 text-xs">
              <Compass className="size-3.5 shrink-0" />
              <span>{t("inputPlaceholder")}</span>
            </div>
          ) : null}
        </ScrollArea>
      </CommandList>
    </CommandDialog>
  );
}
