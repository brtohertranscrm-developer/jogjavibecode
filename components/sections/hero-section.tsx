/**
 * Hero Section Component — Warm Night Studio split editorial layout
 * Left: hospitality greeting, animated heading, subtitle, and primary CTAs.
 * Right: community shortcut panel linking to Showcase, Resources, Events, and Members.
 */

import { Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, Compass, Users, Wrench } from "lucide-react";
import type { CSSProperties } from "react";
import { Fragment, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { JOIN_COMMUNITY_URL } from "@/lib/seo/site-url";
import { cn } from "@/lib/utils";

const HERO_WORD_STAGGER_S = 0.06;
const HERO_MAX_STAGGER_S = 0.42;
const HERO_SUBTITLE_DELAY_S = 0.3;

const HERO_ENTER =
  "animate-in fade-in fill-mode-backwards duration-500 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:animate-none";
const WORD_ENTER = `${HERO_ENTER} slide-in-from-bottom-8 blur-in-4`;

function delayStyle(seconds: number): CSSProperties {
  return { animationDelay: `${seconds}s` };
}

interface HeroSectionProps {
  handleViewShowcase: () => void;
  joinHref: string;
}

interface AnimatedWordItem {
  index: number;
  key: string;
  word: string;
}

function buildAnimatedWordItems(
  words: string[],
  prefix: string
): AnimatedWordItem[] {
  const counts = new Map<string, number>();

  return words.map((word, index) => {
    const count = (counts.get(word) ?? 0) + 1;
    counts.set(word, count);

    return {
      key: `${prefix}-${word}-${count}`,
      word,
      index,
    };
  });
}

function getWordAnimationDelay(index: number): number {
  return Math.min(index * HERO_WORD_STAGGER_S, HERO_MAX_STAGGER_S);
}

export function HeroSection({
  joinHref,
  handleViewShowcase,
}: HeroSectionProps) {
  const { t } = useTranslation("hero");

  const titleLine1Text = t("titleLine1");
  const titleLine2Text = t("titleLine2");
  const titleLine1 = useMemo(() => titleLine1Text.split(" "), [titleLine1Text]);
  const titleLine2 = useMemo(() => titleLine2Text.split(" "), [titleLine2Text]);
  const titleLine1Items = useMemo(
    () => buildAnimatedWordItems(titleLine1, "line1"),
    [titleLine1]
  );
  const titleLine2Items = useMemo(
    () => buildAnimatedWordItems(titleLine2, "line2"),
    [titleLine2]
  );
  const totalWords = titleLine1.length + titleLine2.length;
  const subtitleDelay =
    Math.min(
      Math.max(totalWords - 1, 0) * HERO_WORD_STAGGER_S,
      HERO_MAX_STAGGER_S
    ) + HERO_SUBTITLE_DELAY_S;

  const shortcuts = [
    {
      to: "/showcase" as const,
      icon: Compass,
      title: t("shortcuts.showcaseTitle"),
      description: t("shortcuts.showcaseDesc"),
    },
    {
      to: "/resources" as const,
      icon: Wrench,
      title: t("shortcuts.resourcesTitle"),
      description: t("shortcuts.resourcesDesc"),
    },
    {
      to: "/events" as const,
      icon: CalendarDays,
      title: t("shortcuts.eventsTitle"),
      description: t("shortcuts.eventsDesc"),
    },
    {
      to: "/members" as const,
      icon: Users,
      title: t("shortcuts.membersTitle"),
      description: t("shortcuts.membersDesc"),
    },
  ];

  return (
    <section className="border-border/60 relative mt-0 overflow-hidden border-b pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pt-36 lg:pb-24">
      <div className="bg-primary/8 pointer-events-none absolute -top-24 left-1/2 h-72 w-full max-w-4xl -translate-x-1/2 rounded-full blur-3xl" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-12">
          <div className="space-y-6 text-left sm:space-y-7">
            <a
              className="text-primary inline-block text-sm font-medium tracking-wide transition-colors hover:underline"
              href={JOIN_COMMUNITY_URL}
              rel="noopener noreferrer"
              target="_blank"
            >
              <span>{t("announcement")}</span>
              {t("readLatest") ? (
                <span className="text-foreground ml-2 font-semibold">
                  {t("readLatest")}
                </span>
              ) : null}
            </a>

            <h1 className="text-foreground text-4xl leading-[1.1] font-bold tracking-tight sm:text-5xl lg:text-6xl">
              {titleLine1Items.map((item) => (
                <Fragment key={item.key}>
                  <span
                    className={cn("mr-2 inline-block sm:mr-3", WORD_ENTER)}
                    style={delayStyle(getWordAnimationDelay(item.index))}
                  >
                    {item.word}
                  </span>
                </Fragment>
              ))}
              <br aria-hidden="true" />
              {titleLine2Items.map((item) => (
                <Fragment key={item.key}>
                  <span
                    className={cn(
                      "text-primary mr-2 inline-block sm:mr-3",
                      WORD_ENTER
                    )}
                    style={delayStyle(
                      getWordAnimationDelay(item.index + titleLine1.length)
                    )}
                  >
                    {item.word}
                  </span>
                </Fragment>
              ))}
            </h1>

            <p
              className={cn(
                "text-muted-foreground max-w-2xl text-base leading-relaxed sm:text-lg",
                WORD_ENTER
              )}
              style={delayStyle(subtitleDelay)}
            >
              {t("subtitle")}
            </p>

            <div
              className={cn("flex flex-wrap gap-3", WORD_ENTER)}
              style={delayStyle(subtitleDelay + 0.12)}
            >
              <Button
                asChild
                className="bg-primary text-primary-foreground hover:bg-primary/90 active:scale-[0.98]"
                size="lg"
              >
                <Link rel="noopener noreferrer" target="_blank" to={joinHref}>
                  <ArrowRight className="h-4 w-4" />
                  {t("joinCommunity")}
                </Link>
              </Button>
              <Button
                className="active:scale-[0.98]"
                onClick={handleViewShowcase}
                size="lg"
                variant="outline"
              >
                {t("ourShowcase")}
              </Button>
            </div>
          </div>

          <aside
            className={cn(
              "border-border bg-card rounded-2xl border p-5 shadow-lg",
              HERO_ENTER,
              "slide-in-from-bottom-6 duration-600"
            )}
            style={delayStyle(subtitleDelay + 0.16)}
          >
            <p className="text-muted-foreground mb-3 px-1 text-xs font-semibold tracking-wider uppercase">
              {t("shortcuts.label")}
            </p>
            <div className="grid gap-2.5">
              {shortcuts.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    className="group border-border bg-secondary/70 hover:border-primary/50 hover:bg-secondary flex items-center justify-between gap-3 rounded-xl border p-3.5 transition-colors"
                    key={item.to}
                    to={item.to}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="bg-background text-primary border-border inline-flex size-9 shrink-0 items-center justify-center rounded-lg border">
                        <Icon className="size-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-foreground truncate text-sm font-semibold">
                          {item.title}
                        </p>
                        <p className="text-muted-foreground truncate text-xs">
                          {item.description}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="text-primary size-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                );
              })}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
