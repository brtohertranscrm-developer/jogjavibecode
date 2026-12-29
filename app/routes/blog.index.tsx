import {
  createFileRoute,
  notFound,
  stripSearchParams,
} from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import BlogPageClient from "@/app/blog/blog-page-client";
import { staticPageHead } from "@/lib/seo/page-meta";
import {
  fetchPublishedPosts,
  fetchPublishedPostTags,
} from "@/lib/server/blog-public";

const pageSchema = z.coerce.number().int().min(1);
const blogSearchSchema = z.object({
  page: pageSchema.default(1).catch(1),
  q: z.string().default("").catch(""),
  tag: z.string().default("").catch(""),
});

const loadBlogIndexData = createServerFn({ method: "GET" })
  .validator(blogSearchSchema)
  .handler(async ({ data: { page, q, tag } }) => {
    const [postsPage, availableTags] = await Promise.all([
      fetchPublishedPosts(page, { q, tag }),
      fetchPublishedPostTags(),
    ]);
    return {
      ...postsPage,
      availableTags,
    };
  });

export const Route = createFileRoute("/blog/")({
  validateSearch: blogSearchSchema,
  // Keep defaults out of the URL: /blog stays /blog (canonical, sitemap).
  search: { middlewares: [stripSearchParams({ page: 1, q: "", tag: "" })] },
  loaderDeps: ({ search }) => ({
    page: search.page,
    q: search.q,
    tag: search.tag,
  }),
  staleTime: 60_000,
  gcTime: 5 * 60_000,
  loader: async ({ deps }) => {
    const data = await loadBlogIndexData({
      data: { page: deps.page, q: deps.q, tag: deps.tag },
    });
    // A page past the end is not a real page.
    if (deps.page > 1 && data.posts.length === 0) {
      throw notFound();
    }
    return data;
  },
  head: ({ match }) => staticPageHead("blog", "/blog", match.context.locale),
  component: BlogIndexRoute,
});

function BlogIndexRoute() {
  const { posts, hasNextPage, availableTags } = Route.useLoaderData();
  const { page, q, tag } = Route.useSearch();

  return (
    <BlogPageClient
      availableTags={availableTags}
      hasNextPage={hasNextPage}
      page={page}
      posts={posts}
      q={q}
      tag={tag}
    />
  );
}
