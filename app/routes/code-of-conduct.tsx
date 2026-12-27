import { createFileRoute, Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { PageBreadcrumbs } from "@/components/seo/page-breadcrumbs";
import { Footer } from "@/components/ui/footer";
import { Navbar } from "@/components/ui/navbar";
import { staticPageHead } from "@/lib/seo/page-meta";

export const Route = createFileRoute("/code-of-conduct")({
  head: ({ match }) =>
    staticPageHead("codeOfConduct", "/code-of-conduct", match.context.locale),
  component: CodeOfConductPage,
});

function CodeOfConductPage() {
  const { t } = useTranslation("codeOfConduct");
  const { t: tCommon } = useTranslation("common");

  const expectedItems = t("sections.expected.items", {
    returnObjects: true,
  }) as string[];
  const unacceptableItems = t("sections.unacceptable.items", {
    returnObjects: true,
  }) as string[];
  const eventItems = t("sections.events.items", {
    returnObjects: true,
  }) as string[];

  const reportEmail = t("sections.reporting.email");

  return (
    <div className="bg-background min-h-svh">
      <Navbar showNavigation />
      <main
        className="mx-auto max-w-3xl px-4 pt-28 pb-16 outline-none sm:px-6 lg:px-8"
        id="main-content"
        tabIndex={-1}
      >
        <PageBreadcrumbs
          items={[
            { name: tCommon("breadcrumbs.home"), href: "/" },
            {
              name: tCommon("breadcrumbs.codeOfConduct"),
              href: "/code-of-conduct",
            },
          ]}
        />

        <header className="border-border space-y-3 border-b pb-8">
          <p className="text-primary text-xs font-semibold tracking-wider uppercase">
            {t("eyebrow")}
          </p>
          <h1 className="text-foreground text-3xl font-bold tracking-tight sm:text-4xl">
            {t("title")}
          </h1>
          <p className="text-muted-foreground text-sm">{t("updated")}</p>
          <p className="text-foreground/90 pt-2 text-base leading-relaxed">
            {t("intro")}
          </p>
        </header>

        <div className="divide-border divide-y">
          <section className="space-y-3 py-8">
            <h2 className="text-foreground text-xl font-semibold tracking-tight">
              {t("sections.spirit.title")}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed">
              {t("sections.spirit.body")}
            </p>
          </section>

          <section className="space-y-3 py-8">
            <h2 className="text-foreground text-xl font-semibold tracking-tight">
              {t("sections.expected.title")}
            </h2>
            <ul className="text-muted-foreground list-disc space-y-2 pl-5 text-base leading-relaxed">
              {Array.isArray(expectedItems)
                ? expectedItems.map((item) => <li key={item}>{item}</li>)
                : null}
            </ul>
          </section>

          <section className="space-y-3 py-8">
            <h2 className="text-foreground text-xl font-semibold tracking-tight">
              {t("sections.unacceptable.title")}
            </h2>
            <ul className="text-muted-foreground list-disc space-y-2 pl-5 text-base leading-relaxed">
              {Array.isArray(unacceptableItems)
                ? unacceptableItems.map((item) => <li key={item}>{item}</li>)
                : null}
            </ul>
          </section>

          <section className="space-y-3 py-8">
            <h2 className="text-foreground text-xl font-semibold tracking-tight">
              {t("sections.events.title")}
            </h2>
            <ul className="text-muted-foreground list-disc space-y-2 pl-5 text-base leading-relaxed">
              {Array.isArray(eventItems)
                ? eventItems.map((item) => <li key={item}>{item}</li>)
                : null}
            </ul>
          </section>

          <section className="space-y-3 py-8">
            <h2 className="text-foreground text-xl font-semibold tracking-tight">
              {t("sections.reporting.title")}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed">
              {t("sections.reporting.body")}
            </p>
            <p>
              <a
                className="text-primary font-medium hover:underline"
                href={`mailto:${reportEmail}`}
              >
                {reportEmail}
              </a>
            </p>
            <p className="text-muted-foreground text-sm leading-relaxed">
              {t("sections.reporting.note")}
            </p>
          </section>
        </div>

        <nav
          aria-label={t("relatedTitle")}
          className="border-border mt-4 space-y-3 border-t pt-8"
        >
          <h2 className="text-foreground text-sm font-semibold tracking-wider uppercase">
            {t("relatedTitle")}
          </h2>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <Link className="text-primary hover:underline" to="/privacy-policy">
              {t("privacyLink")}
            </Link>
            <Link
              className="text-primary hover:underline"
              to="/terms-of-service"
            >
              {t("termsLink")}
            </Link>
            <Link className="text-primary hover:underline" to="/about">
              {t("aboutLink")}
            </Link>
          </div>
        </nav>
      </main>
      <Footer />
    </div>
  );
}
