import { createFileRoute, stripSearchParams } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { ResourcesDirectoryClient } from "@/components/resources/resources-directory-client";
import { staticPageHead } from "@/lib/seo/page-meta";
import { fetchApprovedResources } from "@/lib/server/resources-public";

const resourcesSearchSchema = z.object({
  resourceCategory: z
    .enum([
      "all",
      "open_source_templates",
      "api_providers",
      "vibe_coding_tools",
      "ui_design_assets",
      "rules_prompts",
    ])
    .default("all")
    .catch("all"),
  pricing: z
    .enum(["all", "open_source", "free", "freemium", "paid"])
    .default("all")
    .catch("all"),
  q: z.string().default("").catch(""),
});

const loadApprovedResourcesFn = createServerFn({ method: "GET" })
  .validator(resourcesSearchSchema)
  .handler(({ data }) =>
    fetchApprovedResources({
      category: data.resourceCategory,
      pricing: data.pricing,
      q: data.q,
    })
  );

export const Route = createFileRoute("/resources")({
  validateSearch: resourcesSearchSchema,
  search: {
    middlewares: [
      stripSearchParams({
        resourceCategory: "all",
        pricing: "all",
        q: "",
      }),
    ],
  },
  loaderDeps: ({ search }) => ({ search }),
  loader: async ({ deps: { search } }) => {
    const initialResources = await loadApprovedResourcesFn({ data: search });
    return { initialResources };
  },
  head: ({ match }) =>
    staticPageHead("resources", "/resources", match.context.locale),
  component: ResourcesRoute,
});

function ResourcesRoute() {
  const { initialResources } = Route.useLoaderData();
  const search = Route.useSearch();

  return (
    <ResourcesDirectoryClient
      initialResources={initialResources}
      search={search}
    />
  );
}
