import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import HomePageClient from "@/app/home-page-client";
import { getCategories } from "@/lib/categories";
import { parseSortParam } from "@/lib/routes/helpers";
import { staticPageHead } from "@/lib/seo/page-meta";
import { fetchHomeCommunityData } from "@/lib/server/home-community";
import { loadHomeProjects } from "@/lib/server/home-projects";
import type { ProjectFilterOption, SortBy } from "@/types/homepage";

function resolveInitialFilter(
  categories: Awaited<ReturnType<typeof getCategories>>,
  requestedFilter: string | undefined
): string {
  const options = categories.map((category) => category.name);
  return requestedFilter && options.includes(requestedFilter)
    ? requestedFilter
    : "all";
}

/**
 * Server-only data fetching for the home route. Wrapped in `createServerFn` so
 * server-only Drizzle queries never execute (or get bundled) on the client
 * when the loader re-runs during client-side navigation.
 */
const loadHomeData = createServerFn({ method: "GET" })
  .validator(
    z.object({
      filter: z.string().optional(),
      sort: z.enum(["trending", "top", "newest"]).optional(),
    })
  )
  .handler(async ({ data: search }) => {
    const categoriesPromise = getCategories();
    const initialSort: SortBy = search.sort ?? "newest";
    const requestedFilter = search.filter;

    const projectsPromise = categoriesPromise.then(
      async (resolvedCategories) => {
        const initialFilter = resolveInitialFilter(
          resolvedCategories,
          requestedFilter
        );
        const page = await loadHomeProjects(
          initialSort,
          initialFilter === "all" ? undefined : initialFilter
        );
        return {
          initialFilter,
          initialProjects: page.projects,
          initialNextCursor: page.nextCursor,
          initialError: page.error,
        };
      }
    );

    const [categories, projectResult, communityData] = await Promise.all([
      categoriesPromise,
      projectsPromise,
      fetchHomeCommunityData(),
    ]);

    const categoryOptions: ProjectFilterOption[] = (categories ?? []).map(
      (category) => ({
        value: category.name,
        label: category.display_name,
      })
    );

    return {
      initialProjects: projectResult.initialProjects,
      initialNextCursor: projectResult.initialNextCursor,
      initialError: projectResult.initialError,
      initialCategories: categoryOptions,
      initialFilter: projectResult.initialFilter,
      initialSort,
      communityData,
    };
  });

export const Route = createFileRoute("/")({
  validateSearch: (
    search: Record<string, unknown>
  ): { filter?: string; sort?: SortBy } => ({
    filter: typeof search.filter === "string" ? search.filter : undefined,
    sort: parseSortParam(search.sort),
  }),
  loaderDeps: ({ search }) => ({ filter: search.filter, sort: search.sort }),
  loader: ({ deps }) =>
    loadHomeData({ data: { filter: deps.filter, sort: deps.sort } }),
  // Consolidate `?filter`/`?sort` variants onto the clean homepage URL so
  // crawlers don't treat each combination as a separate duplicate page.
  head: ({ match }) => staticPageHead("home", "/", match.context.locale),
  component: HomePageClient,
});
