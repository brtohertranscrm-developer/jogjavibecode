import { Link } from "@tanstack/react-router";
import { Calendar, Clock, Eye, Quote } from "lucide-react";
import { useTranslation } from "react-i18next";
import { BlogViewTracker } from "@/components/blog/blog-view-tracker";
import { PostReactionBar } from "@/components/blog/post-reaction-bar";
import { PageBreadcrumbs } from "@/components/seo/page-breadcrumbs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { CommentSection } from "@/components/ui/comment-section";
import { Footer } from "@/components/ui/footer";
import { Navbar } from "@/components/ui/navbar";
import { UserDisplayName } from "@/components/ui/user-display-name";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useLocale } from "@/hooks/use-locale";
import type { getComments } from "@/lib/actions/comments";
import { formatDisplayDate } from "@/lib/date-format";
import type { PublishedPostDetail } from "@/lib/server/blog-public";
import type {
  PostReactionSummary,
  QuotedPostSummary,
} from "@/lib/server/post-reactions-public";

type InitialComments = Awaited<ReturnType<typeof getComments>>["comments"];

function BlogAuthorBio({
  author,
  authorName,
  authorSlug,
  label,
}: {
  author: NonNullable<PublishedPostDetail["author"]>;
  authorName: string;
  authorSlug: string | null;
  label: string;
}) {
  return (
    <aside
      aria-label={label}
      className="border-border mt-12 flex gap-4 rounded-xl border p-5"
    >
      <Avatar className="h-12 w-12">
        <AvatarImage alt="" src={author.avatar_url ?? undefined} />
        <AvatarFallback>{authorName.charAt(0)}</AvatarFallback>
      </Avatar>
      <div>
        <p className="text-muted-foreground text-sm">{label}</p>
        {authorSlug ? (
          <Link
            className="text-foreground font-semibold hover:underline"
            params={{ username: authorSlug }}
            to="/$username"
          >
            {authorName}
          </Link>
        ) : (
          <p className="text-foreground font-semibold">{authorName}</p>
        )}
        {author.bio ? (
          <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
            {author.bio}
          </p>
        ) : null}
      </div>
    </aside>
  );
}

export interface BlogPostDataProps {
  /** Post body as sanitized HTML, rendered on the server (see blog.$slug.tsx). */
  contentHtml: string;
  initialComments: InitialComments;
  initialReactions: PostReactionSummary;
  post: Omit<PublishedPostDetail, "content">;
  quotedPost: QuotedPostSummary | null;
  responses: QuotedPostSummary[];
  viewCount: number;
}

export default function BlogPostData({
  post,
  contentHtml,
  viewCount,
  initialComments,
  initialReactions,
  quotedPost,
  responses,
}: BlogPostDataProps) {
  const { t } = useTranslation("common");
  const { t: tArticle } = useTranslation("blogArticle");
  const locale = useLocale();
  const currentUser = useCurrentUser();
  const isLoggedIn = Boolean(currentUser);
  const commentUser = currentUser?.id
    ? {
        id: currentUser.id,
        name: currentUser.name,
        avatar: currentUser.avatar_url || undefined,
      }
    : null;
  // Flatten tags from nested structure
  const postTags: string[] = post.tags
    .map((tag) => tag.post_tags?.name ?? "")
    .filter((name) => name.length > 0);
  // Usernames may contain "_", which slugifying strips: link it as-is.
  const authorSlug = post.author?.username || null;
  const authorName = post.author?.display_name ?? "Anonymous";
  const authorContent = (
    <>
      <Avatar className="h-8 w-8">
        <AvatarImage src={post.author?.avatar_url ?? undefined} />
        <AvatarFallback>
          {post.author?.display_name?.charAt(0) ?? "A"}
        </AvatarFallback>
      </Avatar>
      <UserDisplayName
        className="text-foreground font-medium"
        name={authorName}
        role={post.author?.role ?? null}
      />
    </>
  );

  return (
    <div className="bg-background min-h-svh">
      <BlogViewTracker postId={post.id} />
      <Navbar showNavigation={true} solidTop={true} />

      <main className="outline-none" id="main-content" tabIndex={-1}>
        <article>
          <header className="relative flex min-h-[52vh] flex-col justify-between overflow-hidden pt-16 md:min-h-[60vh]">
            {post.cover_image ? (
              <img
                alt={post.title}
                className="absolute inset-0 h-full w-full object-cover"
                decoding="async"
                fetchPriority="high"
                height={900}
                loading="eager"
                src={post.cover_image}
                width={1600}
              />
            ) : (
              <div className="from-primary/20 to-primary/5 absolute inset-0 bg-gradient-to-br" />
            )}
            <div className="from-background via-background/70 to-background/20 absolute inset-0 bg-gradient-to-t" />

            <div className="relative z-10 mx-auto w-full max-w-4xl px-4 pt-6 md:px-8 md:pt-8">
              <div className="bg-background/85 inline-flex max-w-full overflow-hidden rounded-md px-3 py-1 backdrop-blur-sm">
                <PageBreadcrumbs
                  className="mb-0"
                  items={[
                    { name: t("breadcrumbs.home"), href: "/" },
                    { name: t("breadcrumbs.blog"), href: "/blog" },
                    { name: post.title, href: `/blog/${post.slug}` },
                  ]}
                />
              </div>
            </div>

            <div className="relative z-10 w-full pt-10 pb-10 md:pt-16 md:pb-16">
              <div className="mx-auto max-w-4xl px-4 md:px-8">
                <h1 className="mb-4 text-2xl leading-tight font-bold tracking-tight sm:text-3xl md:mb-6 md:text-5xl">
                  {post.title}
                </h1>

                <div className="text-muted-foreground flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                  {authorSlug ? (
                    <Link
                      className="hover:text-foreground flex items-center gap-2 transition-colors"
                      params={{ username: authorSlug }}
                      to="/$username"
                    >
                      {authorContent}
                    </Link>
                  ) : (
                    <span className="flex items-center gap-2">
                      {authorContent}
                    </span>
                  )}

                  {post.published_at ? (
                    <span className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {formatDisplayDate(post.published_at, locale)}
                    </span>
                  ) : null}

                  {post.read_time_minutes ? (
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {post.read_time_minutes} min read
                    </span>
                  ) : null}

                  <span className="flex items-center gap-1">
                    <Eye className="h-4 w-4" />
                    {(viewCount || 0).toLocaleString()} views
                  </span>
                </div>

                {/* Tags Section */}
                {postTags.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {postTags.map((tag) => (
                      <Badge
                        className="border-foreground/20 bg-background/50 hover:border-foreground/40 hover:bg-background/80 px-3 py-1 text-sm backdrop-blur-sm transition-colors"
                        key={tag}
                        variant="outline"
                      >
                        <span className="text-muted-foreground">#</span>
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-4xl px-4 py-12 md:px-8">
            {quotedPost ? (
              <blockquote className="border-primary/50 bg-secondary/40 mb-8 space-y-1.5 rounded-r-lg border-l-2 p-4">
                <p className="text-primary flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase">
                  <Quote className="size-3.5" />
                  {tArticle("inResponseTo")}
                </p>
                <Link
                  className="text-foreground hover:text-primary block text-lg font-semibold transition-colors"
                  params={{ slug: quotedPost.slug }}
                  to="/blog/$slug"
                >
                  {quotedPost.title}
                </Link>
                {quotedPost.excerpt ? (
                  <p className="text-muted-foreground line-clamp-2 text-sm">
                    {quotedPost.excerpt}
                  </p>
                ) : null}
                <p className="text-muted-foreground text-xs">
                  {quotedPost.authorName}
                </p>
              </blockquote>
            ) : null}

            {post.excerpt ? (
              <p className="text-muted-foreground mb-8 text-xl italic">
                {post.excerpt}
              </p>
            ) : null}

            <div className="prose prose-lg prose-neutral dark:prose-invert max-w-none">
              <div
                // biome-ignore lint/security/noDangerouslySetInnerHtml: built on the server by contentToHtml, which escapes text and sanitizes with DOMPurify
                dangerouslySetInnerHTML={{ __html: contentHtml }}
              />
            </div>

            <PostReactionBar
              initialSummary={initialReactions}
              isLoggedIn={isLoggedIn}
              key={`reactions-${post.id}`}
              postId={post.id}
              postSlug={post.slug}
            />

            {responses.length > 0 ? (
              <section className="mt-10 space-y-3">
                <h2 className="text-foreground text-lg font-semibold">
                  {tArticle("responsesTitle", { count: responses.length })}
                </h2>
                <ul className="border-border divide-border divide-y border-y">
                  {responses.map((item) => (
                    <li className="space-y-1 py-3" key={item.id}>
                      <Link
                        className="text-foreground hover:text-primary block font-medium transition-colors"
                        params={{ slug: item.slug }}
                        to="/blog/$slug"
                      >
                        {item.title}
                      </Link>
                      {item.excerpt ? (
                        <p className="text-muted-foreground line-clamp-2 text-sm">
                          {item.excerpt}
                        </p>
                      ) : null}
                      <p className="text-muted-foreground text-xs">
                        {item.authorName}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {post.author ? (
              <BlogAuthorBio
                author={post.author}
                authorName={authorName}
                authorSlug={authorSlug}
                label={t("author")}
              />
            ) : null}

            <hr className="border-border my-12" />

            <CommentSection
              allowGuest={false}
              currentUser={commentUser}
              entityId={post.id}
              entityType="post"
              initialComments={initialComments}
              isLoggedIn={isLoggedIn}
              key={post.id}
            />
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
