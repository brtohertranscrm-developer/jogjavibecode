import { Link, useNavigate } from "@tanstack/react-router";
import {
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Plus,
  Search,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { BrandGithub } from "@/components/icons/brand-icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Footer } from "@/components/ui/footer";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Navbar } from "@/components/ui/navbar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useCurrentUser } from "@/hooks/use-current-user";
import { submitResourceFn } from "@/lib/actions/resources.functions";
import {
  RESOURCE_DESC_MAX,
  RESOURCE_NAME_MAX,
  validateResourceDraft,
} from "@/lib/resources-form";
import type { PublicResource } from "@/lib/server/resources-public";
import type { ResourceCategory, ResourcePricingModel } from "@/lib/taxonomy";
import { RESOURCE_CATEGORIES, RESOURCE_PRICING_MODELS } from "@/lib/taxonomy";

export interface ResourcesSearchState {
  pricing: ResourcePricingModel | "all";
  q: string;
  resourceCategory: ResourceCategory | "all";
}

interface ResourcesDirectoryClientProps {
  initialResources: PublicResource[];
  search: ResourcesSearchState;
}

export function ResourcesDirectoryClient({
  initialResources,
  search,
}: ResourcesDirectoryClientProps) {
  const { t } = useTranslation("resources");
  const navigate = useNavigate();
  const currentUser = useCurrentUser();
  const [query, setQuery] = useState(search.q);
  const [dialogOpen, setDialogOpen] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [url, setUrl] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [category, setCategory] = useState<ResourceCategory>(
    "open_source_templates"
  );
  const [pricingModel, setPricingModel] =
    useState<ResourcePricingModel>("open_source");
  const [tagsText, setTagsText] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const updateSearch = (patch: Partial<ResourcesSearchState>) => {
    navigate({
      to: "/resources",
      search: {
        resourceCategory: patch.resourceCategory ?? search.resourceCategory,
        pricing: patch.pricing ?? search.pricing,
        q: patch.q ?? search.q,
      },
    });
  };

  const resetFilters = () => {
    setQuery("");
    navigate({
      to: "/resources",
      search: { resourceCategory: "all", pricing: "all", q: "" },
    });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const validated = validateResourceDraft({
      name,
      description,
      url,
      repoUrl,
      tagsText,
    });
    if (!validated.ok) {
      const msg = t(`form.errors.${validated.errorKey}`);
      setFormError(msg);
      toast.error(msg);
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitResourceFn({
        data: {
          name: validated.data.name,
          description: validated.data.description,
          url: validated.data.url,
          repoUrl: validated.data.repoUrl,
          category,
          pricingModel,
          tags: validated.data.tags,
        },
      });
      if (!result.success) {
        const msg = result.error || t("form.error");
        setFormError(msg);
        toast.error(msg);
        return;
      }
      toast.success(t("form.success"));
      setName("");
      setDescription("");
      setUrl("");
      setRepoUrl("");
      setTagsText("");
      setFormError(null);
      setDialogOpen(false);
    } catch {
      const msg = t("form.error");
      setFormError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-background min-h-svh">
      <Navbar showNavigation />
      <main
        className="mx-auto max-w-7xl px-4 pt-28 pb-16 outline-none sm:px-6 lg:px-8"
        id="main-content"
        tabIndex={-1}
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2">
            <h1 className="text-foreground text-3xl font-bold tracking-tight sm:text-4xl">
              {t("title")}
            </h1>
            <p className="text-muted-foreground max-w-2xl text-base">
              {t("subtitle")}
            </p>
            <p className="text-muted-foreground flex flex-wrap items-center gap-1.5 pt-1 text-sm">
              <BookOpen aria-hidden="true" className="text-primary size-4" />
              <span>{t("glossaryBannerTitle")}</span>
              <Link
                className="text-primary font-medium hover:underline"
                to="/glossary"
              >
                {t("glossaryBannerLink")}
              </Link>
            </p>
          </div>

          {currentUser ? (
            <Dialog
              onOpenChange={(open) => {
                setDialogOpen(open);
                if (!open) {
                  setFormError(null);
                }
              }}
              open={dialogOpen}
            >
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="mr-1.5 size-4" />
                  {t("submitButton")}
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                  <DialogTitle>{t("form.title")}</DialogTitle>
                  <DialogDescription>{t("form.description")}</DialogDescription>
                </DialogHeader>
                <form className="space-y-4" noValidate onSubmit={handleSubmit}>
                  {formError ? (
                    <div
                      className="border-destructive/40 bg-destructive/10 text-destructive rounded-md border px-3 py-2 text-sm"
                      role="alert"
                    >
                      {formError}
                    </div>
                  ) : null}
                  <div className="space-y-2">
                    <Label htmlFor="resource-name">{t("form.nameLabel")}</Label>
                    <Input
                      id="resource-name"
                      maxLength={RESOURCE_NAME_MAX}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t("form.namePlaceholder")}
                      required
                      value={name}
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <Label htmlFor="resource-desc">
                        {t("form.descLabel")}
                      </Label>
                      <span className="text-muted-foreground text-xs tabular-nums">
                        {description.trim().length}/{RESOURCE_DESC_MAX}
                      </span>
                    </div>
                    <Textarea
                      id="resource-desc"
                      maxLength={RESOURCE_DESC_MAX}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder={t("form.descPlaceholder")}
                      required
                      rows={3}
                      value={description}
                    />
                    <p className="text-muted-foreground text-xs">
                      {t("form.descHint")}
                    </p>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="resource-url">{t("form.urlLabel")}</Label>
                      <Input
                        id="resource-url"
                        inputMode="url"
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder={t("form.urlPlaceholder")}
                        required
                        type="text"
                        value={url}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="resource-repo">
                        {t("form.repoUrlLabel")}
                      </Label>
                      <Input
                        id="resource-repo"
                        inputMode="url"
                        onChange={(e) => setRepoUrl(e.target.value)}
                        placeholder={t("form.repoUrlPlaceholder")}
                        type="text"
                        value={repoUrl}
                      />
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="resource-category">
                        {t("form.categoryLabel")}
                      </Label>
                      <Select
                        onValueChange={(value) =>
                          setCategory(value as ResourceCategory)
                        }
                        value={category}
                      >
                        <SelectTrigger
                          className="w-full"
                          id="resource-category"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {RESOURCE_CATEGORIES.map((item) => (
                            <SelectItem key={item.value} value={item.value}>
                              {t(`categories.${item.value}`)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="resource-pricing">
                        {t("form.pricingLabel")}
                      </Label>
                      <Select
                        onValueChange={(value) =>
                          setPricingModel(value as ResourcePricingModel)
                        }
                        value={pricingModel}
                      >
                        <SelectTrigger className="w-full" id="resource-pricing">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {RESOURCE_PRICING_MODELS.map((item) => (
                            <SelectItem key={item.value} value={item.value}>
                              {t(`pricing.${item.value}`)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="resource-tags">{t("form.tagsLabel")}</Label>
                    <Input
                      id="resource-tags"
                      onChange={(e) => setTagsText(e.target.value)}
                      placeholder={t("form.tagsPlaceholder")}
                      value={tagsText}
                    />
                  </div>
                  <DialogFooter>
                    <Button
                      onClick={() => setDialogOpen(false)}
                      type="button"
                      variant="outline"
                    >
                      {t("form.cancel")}
                    </Button>
                    <Button disabled={submitting} type="submit">
                      {submitting ? t("form.submitting") : t("form.submit")}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          ) : (
            <Button asChild size="sm" variant="outline">
              <Link to="/user/auth">{t("signInToSubmit")}</Link>
            </Button>
          )}
        </div>

        <div className="mt-8 grid gap-3 md:grid-cols-[1fr_220px_180px]">
          <form
            className="relative"
            onSubmit={(e) => {
              e.preventDefault();
              updateSearch({ q: query.trim() });
            }}
          >
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
              className="pl-9"
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("searchPlaceholder")}
              type="search"
              value={query}
            />
          </form>

          <Select
            onValueChange={(value) =>
              updateSearch({
                resourceCategory: value as ResourceCategory | "all",
              })
            }
            value={search.resourceCategory}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder={t("allCategories")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("allCategories")}</SelectItem>
              {RESOURCE_CATEGORIES.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {t(`categories.${item.value}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            onValueChange={(value) =>
              updateSearch({ pricing: value as ResourcePricingModel | "all" })
            }
            value={search.pricing}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder={t("allPricing")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("allPricing")}</SelectItem>
              {RESOURCE_PRICING_MODELS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {t(`pricing.${item.value}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <p className="text-muted-foreground mt-4 text-sm">
          {t("showing", { count: initialResources.length })}
        </p>

        {initialResources.length === 0 ? (
          <div className="border-border mt-6 rounded-xl border border-dashed p-12 text-center">
            <p className="text-muted-foreground">{t("empty")}</p>
            <Button
              className="mt-4"
              onClick={resetFilters}
              size="sm"
              variant="outline"
            >
              {t("resetFilters")}
            </Button>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {initialResources.map((item) => (
              <Card className="flex flex-col" key={item.id}>
                <CardHeader className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">
                      {t(`categories.${item.category}`)}
                    </Badge>
                    <Badge variant="outline">
                      {t(`pricing.${item.pricingModel}`)}
                    </Badge>
                    {item.curationStatus === "verified" ? (
                      <Badge className="gap-1" variant="default">
                        <CheckCircle2 className="size-3" />
                        {t("verified")}
                      </Badge>
                    ) : (
                      <Badge className="gap-1" variant="outline">
                        <Sparkles className="size-3" />
                        {t("communityPick")}
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="text-lg">{item.name}</CardTitle>
                  <CardDescription className="line-clamp-3">
                    {item.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                  {item.tags.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {item.tags.map((tag) => (
                        <Badge key={tag} variant="outline">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  ) : null}
                </CardContent>
                <CardFooter className="gap-2">
                  <Button asChild className="flex-1" size="sm">
                    <a
                      href={item.url}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      {t("visitLink")}
                      <ExternalLink className="ml-1.5 size-3.5" />
                    </a>
                  </Button>
                  {item.repoUrl ? (
                    <Button asChild size="sm" variant="outline">
                      <a
                        href={item.repoUrl}
                        rel="noopener noreferrer"
                        target="_blank"
                      >
                        <BrandGithub className="mr-1.5 size-3.5" />
                        {t("repoLink")}
                      </a>
                    </Button>
                  ) : null}
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
