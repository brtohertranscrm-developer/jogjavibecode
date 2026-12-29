import { createFileRoute, notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { BlogPostDataProps } from "@/app/blog/[slug]/blog-post-data";
import BlogPostData from "@/app/blog/[slug]/blog-post-data";
import NotFoundError from "@/components/errors/not-found-error";
import { getComments } from "@/lib/actions/comments";
import { escapeHtml } from "@/lib/auth/html";
import { contentToHtml } from "@/lib/blog-utils";
import { metaT, publicPageHead } from "@/lib/seo/page-meta";
import { blogPostingSchema } from "@/lib/seo/schema-templates";
import { getServerSession } from "@/lib/server/auth";
import { fetchPostDetailBySlug } from "@/lib/server/blog-public";
import {
  fetchPostReactionSummary,
  fetchPostRequoteContext,
} from "@/lib/server/post-reactions-public";

type BlogPostLoaderData = BlogPostDataProps & { slug: string };

const loadBlogPostData = createServerFn({ method: "GET" })
  .validator(z.object({ slug: z.string().min(1) }))
  .handler(async ({ data: { slug } }): Promise<BlogPostLoaderData | null> => {
    const detail = await fetchPostDetailBySlug(slug);
    if (!detail) {
      return null;
    }

    const session = await getServerSession();
    const [{ comments: initialComments }, initialReactions, requoteContext] =
      await Promise.all([
        getComments("post", detail.post.id),
        fetchPostReactionSummary(detail.post.id, session?.user?.id ?? null),
        fetchPostRequoteContext(detail.post.id, detail.post.quoted_post_id),
      ]);

    // Render the TipTap JSON to sanitized HTML here, once, so the browser
    // gets a string and never loads the serializer or DOMPurify.
    const { content, ...post } = detail.post;
    const contentHtml =
      typeof content === "object"
        ? contentToHtml(content as Record<string, unknown>)
        : `<p>${escapeHtml(content)}</p>`;

    return {
      post,
      contentHtml,
      viewCount: detail.viewCount,
      initialComments,
      initialReactions,
      quotedPost: requoteContext.quotedPost,
      responses: requoteContext.responses,
      slug,
    };
  });

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    const data = await loadBlogPostData({ data: { slug: params.slug } });
    if (!data) {
      throw notFound();
    }
    return data;
  },
  head: ({ loaderData, match }) => {
    const { locale } = match.context;
    const t = metaT(locale);
    const post = loaderData?.post;
    if (!post) {
      return {
        meta: [
          { title: t("postNotFound") },
          { name: "description", content: t("postNotFoundDescription") },
        ],
      };
    }

    const authorName = post.author?.display_name || "Jogja Vibe Code";
    const postTagsList = post.tags
      .map((tag) => tag.post_tags?.name)
      .filter((name): name is string => Boolean(name));
    const description =
      post.excerpt || t("postDescription", { title: post.title });
    const page = publicPageHead({
      title: `${post.title} | Jogja Vibe Code`,
      description,
      path: `/blog/${loaderData.slug}`,
      image: post.cover_image,
      type: "article",
      locale,
    });

    return {
      meta: [
        ...page.meta,
        ...(postTagsList.length > 0
          ? [{ name: "keywords", content: postTagsList.join(", ") }]
          : []),
        { name: "author", content: authorName },
        ...(post.published_at
          ? [{ property: "article:published_time", content: post.published_at }]
          : []),
      ],
      links: page.links,
    };
  },
  component: BlogPostRoute,
});

function BlogPostRoute() {
  const loaderData = Route.useLoaderData();
  if (!loaderData?.post) {
    return <NotFoundError />;
  }

  const {
    post,
    contentHtml,
    viewCount,
    initialComments,
    initialReactions,
    quotedPost,
    responses,
    slug,
  } = loaderData;

  const blogPosting = blogPostingSchema(post, slug);

  return (
    <>
      <script type="application/ld+json">{JSON.stringify(blogPosting)}</script>
      <BlogPostData
        contentHtml={contentHtml}
        initialComments={initialComments}
        initialReactions={initialReactions}
        post={post}
        quotedPost={quotedPost}
        responses={responses}
        viewCount={viewCount}
      />
    </>
  );
}
