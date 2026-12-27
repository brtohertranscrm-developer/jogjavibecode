import { createFileRoute, stripSearchParams } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { GlossaryDirectoryClient } from "@/components/glossary/glossary-directory-client";
import { staticPageHead } from "@/lib/seo/page-meta";
import { getPublicGlossaryTerms } from "@/lib/server/glossary-public";

const glossarySearchSchema = z.object({
  glossaryCategory: z
    .enum([
      "all",
      "ai_prompting",
      "tools_workflow",
      "web_database",
      "git_deploy",
    ])
    .default("all")
    .catch("all"),
  q: z.string().default("").catch(""),
});

const loadGlossaryTermsFn = createServerFn({ method: "GET" })
  .validator(glossarySearchSchema)
  .handler(({ data }) =>
    getPublicGlossaryTerms({
      category: data.glossaryCategory,
      q: data.q,
    })
  );

export const Route = createFileRoute("/glossary")({
  validateSearch: glossarySearchSchema,
  search: {
    middlewares: [
      stripSearchParams({
        glossaryCategory: "all",
        q: "",
      }),
    ],
  },
  loaderDeps: ({ search }) => ({ search }),
  loader: async ({ deps: { search } }) => {
    const initialTerms = await loadGlossaryTermsFn({ data: search });
    return { initialTerms };
  },
  head: ({ match }) =>
    staticPageHead("glossary", "/glossary", match.context.locale),
  component: GlossaryRoute,
});

function GlossaryRoute() {
  const { initialTerms } = Route.useLoaderData();
  const search = Route.useSearch();

  return (
    <GlossaryDirectoryClient initialTerms={initialTerms} search={search} />
  );
}
