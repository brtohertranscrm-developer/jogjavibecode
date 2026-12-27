import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import BlogEditorClient from "@/app/blog/editor/blog-editor-client";
import { fetchQuotedPostSummaryBySlug } from "@/lib/server/post-reactions-public";

const editorSearchSchema = z.object({
  quote: z.string().optional().catch(undefined),
});

const loadQuotedPostFn = createServerFn({ method: "GET" })
  .validator(z.object({ slug: z.string().min(1) }))
  .handler(({ data }) => fetchQuotedPostSummaryBySlug(data.slug));

// Auth gate and head live in the parent layout, blog.editor.tsx.
export const Route = createFileRoute("/blog/editor/")({
  validateSearch: editorSearchSchema,
  loaderDeps: ({ search }) => ({ quote: search.quote }),
  loader: async ({ deps }) => {
    const quotedPost = deps.quote
      ? await loadQuotedPostFn({ data: { slug: deps.quote } })
      : null;
    return { quotedPost };
  },
  component: BlogEditorIndexRoute,
});

function BlogEditorIndexRoute() {
  const { quotedPost } = Route.useLoaderData();
  return <BlogEditorClient quotedPost={quotedPost} />;
}
