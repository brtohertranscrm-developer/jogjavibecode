import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Clock,
  Compass,
  ExternalLink,
  Eye,
  FileText,
  Heart,
  Home,
  Info,
  Lock,
  MessageSquare,
  PenLine,
  ShieldCheck,
  Users,
  Wrench,
} from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/ui/user-avatar";
import { useLocale } from "@/hooks/use-locale";
import { formatDisplayDate } from "@/lib/date-format";
import { formatEventWibUtc } from "@/lib/events-utils";
import type { HomeCommunityData } from "@/lib/server/home-community";
import type { ProjectFilterOption } from "@/types/homepage";

interface CommunityPortalHomeProps {
  categories?: ProjectFilterOption[];
  communityData: HomeCommunityData;
  showcaseSlot: ReactNode;
}

export function CommunityPortalHome({
  communityData,
  showcaseSlot,
  categories = [],
}: CommunityPortalHomeProps) {
  const { t } = useTranslation("homePortal");
  const { t: tCommon } = useTranslation("common");
  const { t: tProfile } = useTranslation("profile");
  const { t: tEventList } = useTranslation("eventList");
  const { t: tResources } = useTranslation("resources");
  const locale = useLocale();

  const {
    topArticles,
    topContributors,
    upcomingEvents,
    featuredResources,
    stats,
  } = communityData;

  const railLinks = [
    { to: "/" as const, label: tCommon("breadcrumbs.home"), icon: Home },
    { to: "/blog" as const, label: t("quickNav.articles"), icon: PenLine },
    { to: "/showcase" as const, label: t("quickNav.showcase"), icon: Compass },
    { to: "/resources" as const, label: t("quickNav.resources"), icon: Wrench },
    {
      to: "/events" as const,
      label: t("quickNav.events"),
      icon: CalendarDays,
    },
    { to: "/members" as const, label: t("quickNav.members"), icon: Users },
    { to: "/about" as const, label: t("aboutLink"), icon: Info },
  ];

  const locationTypeLabels = {
    offline: tEventList("offlineJogja"),
    online: tEventList("onlineGlobal"),
    hybrid: tEventList("hybrid"),
  };

  const statItems = [
    { label: t("stats.articles"), value: stats.articles },
    { label: t("stats.projects"), value: stats.projects },
    { label: t("stats.members"), value: stats.members },
    { label: t("stats.resources"), value: stats.resources },
  ];

  const nextEvent = upcomingEvents[0] ?? null;

  return (
    <div className="mx-auto max-w-7xl px-4 pt-24 pb-16 sm:px-6 lg:px-8">
      {/* Next Meetup Event Banner */}
      {nextEvent ? (
        <section
          aria-label={t("eventBanner.label")}
          className="border-border bg-secondary/40 mb-6 flex flex-col gap-3 rounded-xl border px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
        >
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-primary font-semibold tracking-wider uppercase">
                {t("eventBanner.label")}
              </span>
              <span className="text-muted-foreground">
                {"· "}
                {locationTypeLabels[nextEvent.locationType]}
              </span>
              <span className="text-muted-foreground">
                {"· "}
                {formatDisplayDate(nextEvent.date, locale, "medium")}
              </span>
              <span className="text-muted-foreground">
                {"· "}
                {formatEventWibUtc(nextEvent.date, nextEvent.time)}
              </span>
            </div>
            <p className="text-foreground truncate text-sm font-semibold sm:text-base">
              <Link
                className="hover:text-primary transition-colors"
                params={{ slug: nextEvent.slug }}
                to="/event/$slug"
              >
                {nextEvent.name}
              </Link>
              {nextEvent.locationDetail ? (
                <span className="text-muted-foreground font-normal">
                  {" — "}
                  {nextEvent.locationDetail}
                </span>
              ) : null}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <Link
              className="text-muted-foreground hover:text-foreground text-xs font-medium hover:underline"
              to="/events"
            >
              {t("eventBanner.allEvents")}
            </Link>
            <Button asChild size="sm">
              <Link params={{ slug: nextEvent.slug }} to="/event/$slug">
                {t("eventBanner.rsvpButton")}
              </Link>
            </Button>
          </div>
        </section>
      ) : null}

      {/* Mobile / Tablet Compact Header */}
      <header className="border-border mb-6 border-b pb-5 lg:hidden">
        <p className="text-primary text-xs font-semibold tracking-wider uppercase">
          {t("greeting")}
        </p>
        <h1 className="text-foreground mt-1 text-2xl font-bold tracking-tight">
          {t("headline")}
        </h1>
        <p className="text-muted-foreground mt-1.5 text-sm leading-relaxed">
          {t("subheadline")}
        </p>
        <nav
          aria-label={t("greeting")}
          className="mt-4 flex [scrollbar-width:none] items-center gap-4 overflow-x-auto text-sm"
        >
          {railLinks.slice(1, 6).map((item) => (
            <Link
              className="text-muted-foreground hover:text-primary shrink-0 font-medium transition-colors"
              key={item.to}
              to={item.to}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>

      {/* DEV.to-Style 3-Column Layout */}
      <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)_300px] lg:gap-8">
        {/* Column 1: Left Navigation & Topics Rail */}
        <aside className="hidden lg:sticky lg:top-24 lg:block lg:self-start">
          <div className="space-y-6">
            <div className="border-border space-y-2.5 border-b pb-5">
              <p className="text-primary text-xs font-semibold tracking-wider uppercase">
                {t("greeting")}
              </p>
              <h1 className="text-foreground text-lg leading-snug font-bold tracking-tight">
                {t("headline")}
              </h1>
              <p className="text-muted-foreground text-xs leading-relaxed">
                {t("subheadline")}
              </p>
            </div>

            <nav aria-label={t("greeting")} className="space-y-1">
              {railLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    className="text-muted-foreground hover:bg-secondary/60 hover:text-foreground flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors"
                    key={item.to}
                    to={item.to}
                  >
                    <Icon className="size-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            {categories.length > 0 ? (
              <div className="border-border space-y-2 border-t pt-5">
                <h2 className="text-foreground px-2.5 text-xs font-semibold tracking-wider uppercase">
                  {t("topicsTitle")}
                </h2>
                <ul className="space-y-0.5">
                  {categories.map((cat) => (
                    <li key={cat.value}>
                      <Link
                        className="text-muted-foreground hover:bg-secondary/60 hover:text-primary block truncate rounded-lg px-2.5 py-1.5 text-sm transition-colors"
                        search={{ filter: cat.value }}
                        to="/showcase"
                      >
                        {"#"}
                        {cat.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="border-border space-y-2 border-t pt-5">
              <h2 className="text-foreground px-2.5 text-xs font-semibold tracking-wider uppercase">
                {t("otherTitle")}
              </h2>
              <ul className="space-y-0.5">
                <li>
                  <Link
                    className="text-muted-foreground hover:bg-secondary/60 hover:text-foreground flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors"
                    to="/glossary"
                  >
                    <BookOpen className="size-4 shrink-0" />
                    <span className="truncate">{t("glossary")}</span>
                  </Link>
                </li>
                <li>
                  <Link
                    className="text-muted-foreground hover:bg-secondary/60 hover:text-foreground flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors"
                    to="/code-of-conduct"
                  >
                    <ShieldCheck className="size-4 shrink-0" />
                    <span className="truncate">{t("codeOfConduct")}</span>
                  </Link>
                </li>
                <li>
                  <Link
                    className="text-muted-foreground hover:bg-secondary/60 hover:text-foreground flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors"
                    to="/privacy-policy"
                  >
                    <Lock className="size-4 shrink-0" />
                    <span className="truncate">{t("privacyPolicy")}</span>
                  </Link>
                </li>
                <li>
                  <Link
                    className="text-muted-foreground hover:bg-secondary/60 hover:text-foreground flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors"
                    to="/terms-of-service"
                  >
                    <FileText className="size-4 shrink-0" />
                    <span className="truncate">{t("termsOfUse")}</span>
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </aside>

        {/* Column 2: Center Community Feed (Articles + Showcase) */}
        <div className="min-w-0 space-y-10">
          {/* Articles Feed (DEV.to anatomy) */}
          <section
            aria-labelledby="community-feed-heading"
            className="space-y-4"
          >
            <div className="flex items-baseline justify-between gap-4">
              <div>
                <h2
                  className="text-foreground text-xl font-bold tracking-tight"
                  id="community-feed-heading"
                >
                  {t("topArticles.title")}
                </h2>
                <p className="text-muted-foreground text-sm">
                  {t("topArticles.subtitle")}
                </p>
              </div>
              <Link
                className="text-primary inline-flex shrink-0 items-center gap-1 text-sm font-medium hover:underline"
                to="/blog"
              >
                {t("topArticles.viewAll")}
                <ArrowRight className="size-3.5" />
              </Link>
            </div>

            {topArticles.length === 0 ? (
              <div className="border-border space-y-2 border-y py-10 text-center">
                <p className="text-foreground font-semibold">
                  {t("topArticles.emptyTitle")}
                </p>
                <p className="text-muted-foreground mx-auto max-w-md text-sm">
                  {t("topArticles.emptyDesc")}
                </p>
                <div className="pt-2">
                  <Button asChild size="sm">
                    <Link to="/blog/editor">{t("topArticles.emptyCta")}</Link>
                  </Button>
                </div>
              </div>
            ) : (
              <div className="border-border divide-border divide-y border-y">
                {topArticles.map((article, index) => {
                  const isFeatured = index === 0;
                  return (
                    <article
                      className="space-y-3 py-5 first:pt-4 last:pb-4"
                      key={article.id}
                    >
                      {isFeatured && article.coverImage ? (
                        <Link
                          className="bg-muted block overflow-hidden rounded-lg"
                          params={{ slug: article.slug }}
                          to="/blog/$slug"
                        >
                          <img
                            alt={article.title}
                            className="aspect-video w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                            height={720}
                            src={article.coverImage}
                            width={1280}
                          />
                        </Link>
                      ) : null}

                      {/* Author meta row */}
                      <div className="flex items-center gap-2.5">
                        <UserAvatar
                          className="size-8 shrink-0"
                          size="sm"
                          user={{
                            username: article.authorUsername,
                            display_name: article.authorName,
                            avatar_url: article.authorAvatarUrl ?? undefined,
                          }}
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5 text-sm">
                            <Link
                              className="text-foreground hover:text-primary font-medium"
                              params={{ username: article.authorUsername }}
                              to="/$username"
                            >
                              {article.authorName}
                            </Link>
                            {article.authorOriginBadge ? (
                              <span className="text-muted-foreground text-xs">
                                {"· "}
                                {tProfile(
                                  `origins.${article.authorOriginBadge}`
                                )}
                              </span>
                            ) : null}
                          </div>
                          {article.publishedAt ? (
                            <p className="text-muted-foreground text-xs">
                              {formatDisplayDate(
                                article.publishedAt,
                                locale,
                                "medium"
                              )}
                            </p>
                          ) : null}
                        </div>
                      </div>

                      {/* Title + excerpt + metrics (indented to align with author name on md+) */}
                      <div className="space-y-2 sm:pl-10">
                        <h3
                          className={
                            isFeatured
                              ? "text-foreground text-xl leading-snug font-bold tracking-tight sm:text-2xl"
                              : "text-foreground text-lg leading-snug font-bold tracking-tight"
                          }
                        >
                          <Link
                            className="hover:text-primary transition-colors"
                            params={{ slug: article.slug }}
                            to="/blog/$slug"
                          >
                            {article.title}
                          </Link>
                        </h3>

                        {article.excerpt ? (
                          <p className="text-muted-foreground line-clamp-2 text-sm leading-relaxed">
                            {article.excerpt}
                          </p>
                        ) : null}

                        <div className="text-muted-foreground flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
                          <div className="flex items-center gap-4 tabular-nums">
                            <span
                              className="inline-flex items-center gap-1"
                              title={t("topArticles.likes")}
                            >
                              <Heart className="size-3.5" />
                              {article.likesCount}
                            </span>
                            <span
                              className="inline-flex items-center gap-1"
                              title={t("topArticles.comments")}
                            >
                              <MessageSquare className="size-3.5" />
                              {article.commentsCount}
                            </span>
                            <span
                              className="inline-flex items-center gap-1"
                              title={t("topArticles.views")}
                            >
                              <Eye className="size-3.5" />
                              {article.viewsCount}
                            </span>
                          </div>
                          {article.readTimeMinutes ? (
                            <span className="inline-flex items-center gap-1">
                              <Clock className="size-3" />
                              {t("topArticles.readMin", {
                                count: article.readTimeMinutes,
                              })}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Community Project Showcase */}
          <section className="space-y-4">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-foreground text-xl font-bold tracking-tight">
                {t("showcaseHeading.title")}
              </h2>
              <Link
                className="text-primary inline-flex shrink-0 items-center gap-1 text-sm font-medium hover:underline"
                to="/showcase"
              >
                {t("showcaseHeading.viewAll")}
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
            {showcaseSlot}
          </section>
        </div>

        {/* Column 3: Right Listings Rail (flat hairline-separated) */}
        <aside className="border-border space-y-8 lg:sticky lg:top-24 lg:self-start lg:border-l lg:pl-6">
          {/* Top Kontributor Artikel */}
          <section className="space-y-3">
            <div>
              <h2 className="text-foreground text-sm font-semibold tracking-wide uppercase">
                {t("topContributors.title")}
              </h2>
              <p className="text-muted-foreground text-xs">
                {t("topContributors.subtitle")}
              </p>
            </div>
            {topContributors.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                {t("topContributors.empty")}
              </p>
            ) : (
              <ol className="divide-border divide-y">
                {topContributors.map((person, index) => (
                  <li
                    className="flex items-center gap-2.5 py-2.5 first:pt-0 last:pb-0"
                    key={person.id}
                  >
                    <span className="text-primary w-4 shrink-0 font-mono text-xs font-bold tabular-nums">
                      {index + 1}
                    </span>
                    <UserAvatar
                      className="size-7 shrink-0"
                      size="sm"
                      user={{
                        id: person.id,
                        username: person.username,
                        display_name: person.displayName,
                        avatar_url: person.avatarUrl ?? undefined,
                      }}
                    />
                    <div className="min-w-0 flex-1">
                      <Link
                        className="text-foreground hover:text-primary block truncate text-sm font-medium"
                        params={{ username: person.username }}
                        to="/$username"
                      >
                        {person.displayName}
                      </Link>
                      <p className="text-muted-foreground truncate text-xs">
                        @{person.username}
                        {person.originBadge
                          ? ` · ${tProfile(`origins.${person.originBadge}`)}`
                          : ""}
                      </p>
                    </div>
                    <span className="text-muted-foreground shrink-0 text-xs tabular-nums">
                      {t("topContributors.articlesCount", {
                        count: person.postCount,
                      })}
                    </span>
                  </li>
                ))}
              </ol>
            )}
            <Link
              className="text-primary inline-flex items-center gap-1 text-xs font-medium hover:underline"
              to="/members"
            >
              {t("topContributors.viewMembers")}
              <ArrowRight className="size-3" />
            </Link>
          </section>

          {/* Event Terdekat */}
          <section className="border-border space-y-3 border-t pt-6">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-foreground text-sm font-semibold tracking-wide uppercase">
                {t("upcomingEvents.title")}
              </h2>
              <Link
                className="text-primary text-xs font-medium hover:underline"
                to="/events"
              >
                {t("upcomingEvents.viewAll")}
              </Link>
            </div>
            {upcomingEvents.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                {t("upcomingEvents.empty")}
              </p>
            ) : (
              <ul className="divide-border divide-y">
                {upcomingEvents.map((event) => (
                  <li
                    className="space-y-1 py-2.5 first:pt-0 last:pb-0"
                    key={event.id}
                  >
                    <p className="text-muted-foreground text-xs">
                      <span className="text-primary font-medium">
                        {locationTypeLabels[event.locationType]}
                      </span>
                      {" · "}
                      {formatDisplayDate(event.date, locale, "medium")}
                    </p>
                    <Link
                      className="text-foreground hover:text-primary block text-sm leading-snug font-medium"
                      params={{ slug: event.slug }}
                      to="/event/$slug"
                    >
                      {event.name}
                    </Link>
                    <p className="text-muted-foreground text-xs">
                      {formatEventWibUtc(event.date, event.time)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Resources & Tools Pilihan */}
          <section className="border-border space-y-3 border-t pt-6">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-foreground text-sm font-semibold tracking-wide uppercase">
                {t("featuredResources.title")}
              </h2>
              <Link
                className="text-primary text-xs font-medium hover:underline"
                to="/resources"
              >
                {t("featuredResources.viewAll")}
              </Link>
            </div>
            {featuredResources.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                {t("featuredResources.empty")}
              </p>
            ) : (
              <ul className="divide-border divide-y">
                {featuredResources.map((item) => (
                  <li
                    className="space-y-0.5 py-2.5 first:pt-0 last:pb-0"
                    key={item.id}
                  >
                    <a
                      className="text-foreground hover:text-primary inline-flex items-center gap-1 text-sm font-medium"
                      href={item.url}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      <span className="truncate">{item.name}</span>
                      <ExternalLink className="size-3 shrink-0" />
                    </a>
                    <p className="text-muted-foreground text-xs">
                      {tResources(`categories.${item.category}`)}
                      {" · "}
                      {tResources(`pricing.${item.pricingModel}`)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Ringkasan Komunitas */}
          <section className="border-border space-y-3 border-t pt-6">
            <h2 className="text-foreground text-sm font-semibold tracking-wide uppercase">
              {t("stats.title")}
            </h2>
            <dl className="divide-border divide-y text-sm">
              {statItems.map((item) => (
                <div
                  className="flex items-center justify-between py-2 first:pt-0 last:pb-0"
                  key={item.label}
                >
                  <dt className="text-muted-foreground">{item.label}</dt>
                  <dd className="text-foreground font-semibold tabular-nums">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </aside>
      </div>
    </div>
  );
}
