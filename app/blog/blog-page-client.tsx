import { Link, useNavigate } from "@tanstack/react-router";
import { FileText, PenSquare, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { BlogCard } from "@/components/blog/blog-card";
import { FloatingWriteButton } from "@/components/blog/floating-write-button";
import { PageBreadcrumbs } from "@/components/seo/page-breadcrumbs";
import { Button } from "@/components/ui/button";
import { Footer } from "@/components/ui/footer";
import { Input } from "@/components/ui/input";
import {
  ScrollReveal,
  StaggerContainer,
  StaggerItem,
} from "@/components/ui/motion-wrapper";
import { Navbar } from "@/components/ui/navbar";
import { useCurrentUser } from "@/hooks/use-current-user";
import { cn } from "@/lib/utils";

interface BlogAuthor {
  avatar_url: string | null;
  display_name: string;
}

interface BlogPostTag {
  post_tags: { name: string } | null;
}

interface BlogPostListItem {
  author: BlogAuthor | null;
  author_id?: string;
  cover_image: string | null;
  excerpt: string | null;
  id: string;
  published_at: string | null;
  read_time_minutes: number | null;
  slug: string;
  tags?: BlogPostTag[];
  title: string;
}

interface BlogPageClientProps {
  availableTags: string[];
  hasNextPage: boolean;
  page: number;
  posts: BlogPostListItem[];
  q: string;
  tag: string;
}

export default function BlogPageClient({
  availableTags,
  hasNextPage,
  page,
  posts,
  q,
  tag,
}: BlogPageClientProps) {
  const { t } = useTranslation("common");
  const { t: tBlogList } = useTranslation("blogList");
  const navigate = useNavigate();
  const user = useCurrentUser();
  const isLoggedIn = Boolean(user);
  const [query, setQuery] = useState(q);

  useEffect(() => {
    setQuery(q);
  }, [q]);

  const hasActiveFilter = Boolean(q.trim() || tag.trim());

  const updateSearch = (patch: { page?: number; q?: string; tag?: string }) => {
    navigate({
      to: "/blog",
      search: {
        page: patch.page ?? 1,
        q: patch.q ?? q,
        tag: patch.tag ?? tag,
      },
    });
  };

  const resetFilters = () => {
    setQuery("");
    navigate({
      to: "/blog",
      search: { page: 1, q: "", tag: "" },
    });
  };

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateSearch({ page: 1, q: query.trim() });
  };

  // Flatten tags from nested structure to string array
  const flattenedPosts = posts.map((post) => ({
    ...post,
    tags:
      (post.tags
        ?.map((item) => item.post_tags?.name)
        .filter(Boolean) as string[]) || [],
  }));

  return (
    <div className="bg-background min-h-svh">
      <Navbar showNavigation={true} />

      <main
        className="py-20 outline-none lg:py-32"
        id="main-content"
        tabIndex={-1}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Header Section */}
          <PageBreadcrumbs
            items={[
              { name: t("breadcrumbs.home"), href: "/" },
              { name: t("breadcrumbs.blog"), href: "/blog" },
            ]}
          />
          <ScrollReveal className="mb-16">
            <div className="flex flex-col items-center justify-between gap-6 text-center md:flex-row md:text-left">
              <div>
                <h1 className="mb-4 text-4xl font-bold tracking-tight md:text-6xl">
                  {t("breadcrumbs.blog")}
                </h1>
                <p className="text-muted-foreground max-w-2xl text-lg">
                  {t("blogIntro")}
                </p>
              </div>

              {/* Quick Actions for logged-in users */}
              {isLoggedIn ? (
                <div className="flex flex-wrap items-center gap-3">
                  <Button asChild className="gap-2" variant="outline">
                    <Link to="/dashboard/posts">
                      <FileText className="h-4 w-4" />
                      My Posts
                    </Link>
                  </Button>
                  <Button asChild className="gap-2">
                    <Link to="/blog/editor">
                      <PenSquare className="h-4 w-4" />
                      Write a Post
                    </Link>
                  </Button>
                </div>
              ) : null}
            </div>
          </ScrollReveal>

          <section className="mb-10 space-y-4">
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
                  aria-label={tBlogList("searchPlaceholder")}
                  className="pl-9"
                  onChange={(event) => {
                    const next = event.target.value;
                    setQuery(next);
                    if (next === "" && q !== "") {
                      updateSearch({ page: 1, q: "" });
                    }
                  }}
                  placeholder={tBlogList("searchPlaceholder")}
                  type="search"
                  value={query}
                />
              </div>
              <Button type="submit" variant="secondary">
                {tBlogList("searchButton")}
              </Button>
            </form>

            {availableTags.length > 0 ? (
              <fieldset
                aria-label={tBlogList("tagFilterAriaLabel")}
                className="flex flex-wrap gap-2 border-0 p-0"
              >
                <button
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                    tag === ""
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-muted-foreground hover:text-foreground"
                  )}
                  onClick={() => updateSearch({ page: 1, tag: "" })}
                  type="button"
                >
                  {tBlogList("allTags")}
                </button>
                {availableTags.map((tagName) => (
                  <button
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                      tag === tagName
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-muted-foreground hover:text-foreground"
                    )}
                    key={tagName}
                    onClick={() =>
                      updateSearch({
                        page: 1,
                        tag: tag === tagName ? "" : tagName,
                      })
                    }
                    type="button"
                  >
                    #{tagName}
                  </button>
                ))}
              </fieldset>
            ) : null}
          </section>

          {flattenedPosts.length > 0 ? (
            <StaggerContainer className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {flattenedPosts.map((post) => (
                <StaggerItem key={post.id}>
                  <BlogCard
                    isOwner={user?.id === post.author_id}
                    post={{
                      id: post.id,
                      slug: post.slug,
                      title: post.title,
                      excerpt: post.excerpt,
                      cover_image: post.cover_image,
                      published_at: post.published_at,
                      read_time_minutes: post.read_time_minutes,
                      author: post.author ?? {
                        display_name: "Anonymous",
                        avatar_url: null,
                      },
                      tags: post.tags,
                    }}
                  />
                </StaggerItem>
              ))}
            </StaggerContainer>
          ) : null}

          {page > 1 || hasNextPage ? (
            <nav
              aria-label={t("pagination")}
              className="mt-12 flex items-center justify-center gap-3"
            >
              {page > 1 ? (
                <Button asChild variant="outline">
                  <Link search={{ page: page - 1, q, tag }} to="/blog">
                    {t("previousPage")}
                  </Link>
                </Button>
              ) : null}
              {hasNextPage ? (
                <Button asChild variant="outline">
                  <Link search={{ page: page + 1, q, tag }} to="/blog">
                    {t("nextPage")}
                  </Link>
                </Button>
              ) : null}
            </nav>
          ) : null}

          {flattenedPosts.length === 0 && page === 1 && hasActiveFilter ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
              <div className="bg-muted mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full">
                <Search className="text-muted-foreground h-6 w-6" />
              </div>
              <p className="mb-2 text-lg font-medium">
                {tBlogList("emptyTitle")}
              </p>
              <p className="text-muted-foreground mb-6">
                {tBlogList("emptySubtitle")}
              </p>
              <Button onClick={resetFilters} type="button" variant="outline">
                {tBlogList("resetFilters")}
              </Button>
            </div>
          ) : null}

          {flattenedPosts.length === 0 && page === 1 && !hasActiveFilter ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
              <div className="bg-muted mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full">
                <FileText className="text-muted-foreground h-6 w-6" />
              </div>
              <p className="mb-2 text-lg font-medium">No blog posts yet</p>
              <p className="text-muted-foreground mb-6">
                Be the first to share your knowledge with the community!
              </p>
              {isLoggedIn ? (
                <Button asChild className="gap-2">
                  <Link to="/blog/editor">
                    <PenSquare className="h-4 w-4" />
                    Write your first post
                  </Link>
                </Button>
              ) : (
                <Button asChild className="gap-2">
                  <Link search={{ redirectTo: "/blog/editor" }} to="/user/auth">
                    Sign in to write
                  </Link>
                </Button>
              )}
            </div>
          ) : null}
        </div>
      </main>

      {/* Floating Write Button for mobile/scroll access */}
      <FloatingWriteButton isLoggedIn={isLoggedIn} />

      <Footer />
    </div>
  );
}
