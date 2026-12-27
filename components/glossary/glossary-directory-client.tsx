import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Search } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Footer } from "@/components/ui/footer";
import { Input } from "@/components/ui/input";
import { Navbar } from "@/components/ui/navbar";
import type { PublicGlossaryTerm } from "@/lib/server/glossary-public";
import type { GlossaryCategory } from "@/lib/taxonomy";
import { GLOSSARY_CATEGORIES } from "@/lib/taxonomy";
import { cn } from "@/lib/utils";

export interface GlossarySearchState {
  glossaryCategory: GlossaryCategory | "all";
  q: string;
}

interface GlossaryDirectoryClientProps {
  initialTerms: PublicGlossaryTerm[];
  search: GlossarySearchState;
}

export function GlossaryDirectoryClient({
  initialTerms,
  search,
}: GlossaryDirectoryClientProps) {
  const { t, i18n } = useTranslation("glossary");
  const navigate = useNavigate();
  const [query, setQuery] = useState(search.q);

  const isEnglish = i18n.language === "en";

  const updateSearch = (patch: Partial<GlossarySearchState>) => {
    navigate({
      to: "/glossary",
      search: {
        glossaryCategory: patch.glossaryCategory ?? search.glossaryCategory,
        q: patch.q ?? search.q,
      },
    });
  };

  const resetFilters = () => {
    setQuery("");
    navigate({
      to: "/glossary",
      search: { glossaryCategory: "all", q: "" },
    });
  };

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateSearch({ q: query.trim() });
  };

  return (
    <div className="bg-background min-h-svh">
      <Navbar showNavigation />
      <main
        className="mx-auto max-w-7xl px-4 pt-28 pb-16 outline-none sm:px-6 lg:px-8"
        id="main-content"
        tabIndex={-1}
      >
        <header className="border-border border-b pb-6">
          <p className="text-primary text-xs font-semibold tracking-wider uppercase">
            {t("eyebrow")}
          </p>
          <h1 className="text-foreground mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            {t("title")}
          </h1>
          <p className="text-muted-foreground mt-3 max-w-2xl text-base leading-relaxed">
            {t("subtitle")}
          </p>
        </header>

        <section className="mt-6 space-y-4">
          <form
            className="flex flex-col gap-3 sm:flex-row sm:items-center"
            onSubmit={handleSearchSubmit}
          >
            <div className="relative flex-1">
              <Search
                aria-hidden="true"
                className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
              />
              <Input
                aria-label={t("searchPlaceholder")}
                className="pl-9"
                onChange={(event) => {
                  const next = event.target.value;
                  setQuery(next);
                  if (next === "") {
                    updateSearch({ q: "" });
                  }
                }}
                placeholder={t("searchPlaceholder")}
                type="search"
                value={query}
              />
            </div>
            <Button className="min-h-10 shrink-0" type="submit">
              <Search aria-hidden="true" className="size-4" />
              <span>{t("searchPlaceholder").replace("...", "")}</span>
            </Button>
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              aria-pressed={search.glossaryCategory === "all"}
              className="min-h-9"
              onClick={() => updateSearch({ glossaryCategory: "all" })}
              size="sm"
              variant={
                search.glossaryCategory === "all" ? "default" : "outline"
              }
            >
              {t("allCategories")}
            </Button>
            {GLOSSARY_CATEGORIES.map((cat) => {
              const active = search.glossaryCategory === cat.value;
              return (
                <Button
                  aria-pressed={active}
                  className={cn("min-h-9")}
                  key={cat.value}
                  onClick={() => updateSearch({ glossaryCategory: cat.value })}
                  size="sm"
                  variant={active ? "default" : "outline"}
                >
                  {t(`categories.${cat.value}`)}
                </Button>
              );
            })}
          </div>

          <p className="text-muted-foreground text-sm">
            {t("count", { count: initialTerms.length })}
          </p>
        </section>

        {initialTerms.length === 0 ? (
          <Card className="mt-8">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <BookOpen
                aria-hidden="true"
                className="text-muted-foreground mb-3 size-8"
              />
              <h2 className="text-foreground text-lg font-semibold">
                {t("emptyTitle")}
              </h2>
              <p className="text-muted-foreground mt-1 max-w-md text-sm">
                {t("emptySubtitle")}
              </p>
              <Button className="mt-5" onClick={resetFilters} variant="outline">
                {t("resetFilters")}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <section className="mt-6 grid gap-4 md:grid-cols-2">
            {initialTerms.map((item) => {
              const definition = isEnglish
                ? item.definitionEn
                : item.definitionId;
              const example = isEnglish ? item.exampleEn : item.exampleId;
              return (
                <Card
                  className="border-border flex h-full flex-col"
                  id={item.slug}
                  key={item.id}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-3">
                      <CardTitle className="text-foreground text-lg leading-snug font-semibold">
                        {item.term}
                      </CardTitle>
                      <Badge className="shrink-0" variant="secondary">
                        {t(`categories.${item.category}`)}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-1 flex-col gap-3">
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {definition}
                    </p>
                    {example ? (
                      <div className="bg-muted/40 border-border mt-auto rounded-lg border p-3">
                        <p className="text-foreground text-xs font-semibold">
                          {t("exampleLabel")}
                        </p>
                        <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
                          {example}
                        </p>
                      </div>
                    ) : null}
                  </CardContent>
                </Card>
              );
            })}
          </section>
        )}

        <Card className="border-border bg-card mt-10">
          <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-foreground text-lg font-semibold">
                {t("resourcesCtaTitle")}
              </h2>
              <p className="text-muted-foreground mt-1 text-sm">
                {t("resourcesCtaSubtitle")}
              </p>
            </div>
            <Button asChild className="shrink-0">
              <Link to="/resources">
                <span>{t("resourcesCtaButton")}</span>
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
