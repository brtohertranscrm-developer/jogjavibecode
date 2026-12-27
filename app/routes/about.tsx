import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Globe2, HeartHandshake, MapPin } from "lucide-react";
import { useTranslation } from "react-i18next";
import { BrandGithub } from "@/components/icons/brand-icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Footer } from "@/components/ui/footer";
import { Navbar } from "@/components/ui/navbar";
import { staticPageHead } from "@/lib/seo/page-meta";

const GITHUB_REPO_URL =
  "https://github.com/brtohertranscrm-developer/jogjavibecode";

export const Route = createFileRoute("/about")({
  head: ({ match }) => staticPageHead("about", "/about", match.context.locale),
  component: AboutPage,
});

function AboutPage() {
  const { t } = useTranslation("about");

  const pillars = [
    {
      icon: MapPin,
      title: t("pillars.localTitle"),
      description: t("pillars.localDesc"),
    },
    {
      icon: HeartHandshake,
      title: t("pillars.diasporaTitle"),
      description: t("pillars.diasporaDesc"),
    },
    {
      icon: Globe2,
      title: t("pillars.globalTitle"),
      description: t("pillars.globalDesc"),
    },
  ];

  const cocItems = [
    t("cocItems.one"),
    t("cocItems.two"),
    t("cocItems.three"),
    t("cocItems.four"),
  ];

  return (
    <div className="bg-background min-h-svh">
      <Navbar showNavigation />
      <main
        className="mx-auto max-w-5xl px-4 pt-28 pb-16 outline-none sm:px-6 lg:px-8"
        id="main-content"
        tabIndex={-1}
      >
        <section className="space-y-4">
          <Badge variant="secondary">{t("eyebrow")}</Badge>
          <h1 className="text-foreground text-3xl font-bold tracking-tight sm:text-5xl">
            {t("title")}
          </h1>
          <p className="text-muted-foreground max-w-3xl text-base leading-relaxed sm:text-lg">
            {t("intro")}
          </p>
        </section>

        <section className="mt-12 space-y-6">
          <h2 className="text-foreground text-2xl font-semibold tracking-tight">
            {t("pillarsTitle")}
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <Card key={pillar.title}>
                  <CardHeader className="space-y-3">
                    <div className="bg-muted text-foreground inline-flex size-10 items-center justify-center rounded-lg">
                      <Icon className="size-5" />
                    </div>
                    <CardTitle className="text-lg">{pillar.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {pillar.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        <section className="mt-12 grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">{t("cocTitle")}</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="text-muted-foreground list-disc space-y-2 pl-5 text-sm leading-relaxed">
                {cocItems.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-xl">{t("contributeTitle")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <p className="text-muted-foreground text-sm leading-relaxed">
                {t("contributeDesc")}
              </p>
              <div className="flex flex-wrap gap-3">
                <Button asChild size="sm">
                  <Link to="/showcase">
                    {t("ctaShowcase")}
                    <ArrowRight className="ml-1.5 size-4" />
                  </Link>
                </Button>
                <Button asChild size="sm" variant="outline">
                  <Link to="/resources">{t("ctaResources")}</Link>
                </Button>
                <Button asChild size="sm" variant="outline">
                  <a
                    href={GITHUB_REPO_URL}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    <BrandGithub className="mr-1.5 size-4" />
                    {t("ctaGithub")}
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>
      </main>
      <Footer />
    </div>
  );
}
