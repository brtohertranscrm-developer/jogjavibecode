import { useRouter } from "@tanstack/react-router";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { AdminGlossaryTerm } from "@/lib/actions/glossary";
import {
  createGlossaryTermFn,
  deleteGlossaryTermFn,
  updateGlossaryTermFn,
} from "@/lib/actions/glossary.functions";
import type { GlossaryCategory } from "@/lib/taxonomy";
import { GLOSSARY_CATEGORIES } from "@/lib/taxonomy";

interface GlossaryAdminPageProps {
  error?: string;
  terms: AdminGlossaryTerm[];
}

interface TermFormState {
  category: GlossaryCategory;
  definitionEn: string;
  definitionId: string;
  exampleEn: string;
  exampleId: string;
  isPublished: boolean;
  sortOrder: number;
  term: string;
}

const EMPTY_FORM: TermFormState = {
  term: "",
  category: "ai_prompting",
  definitionId: "",
  definitionEn: "",
  exampleId: "",
  exampleEn: "",
  sortOrder: 0,
  isPublished: true,
};

function toFormState(item: AdminGlossaryTerm): TermFormState {
  return {
    term: item.term,
    category: item.category,
    definitionId: item.definitionId,
    definitionEn: item.definitionEn,
    exampleId: item.exampleId ?? "",
    exampleEn: item.exampleEn ?? "",
    sortOrder: item.sortOrder,
    isPublished: item.isPublished,
  };
}

export default function GlossaryAdminPage({
  terms,
  error,
}: GlossaryAdminPageProps) {
  const { t } = useTranslation("glossaryAdmin");
  const { t: tGlossary } = useTranslation("glossary");
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<
    GlossaryCategory | "all"
  >("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<TermFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminGlossaryTerm | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  const filteredTerms = useMemo(() => {
    const query = search.trim().toLowerCase();
    return terms.filter((item) => {
      if (categoryFilter !== "all" && item.category !== categoryFilter) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        item.term.toLowerCase().includes(query) ||
        item.definitionId.toLowerCase().includes(query) ||
        item.definitionEn.toLowerCase().includes(query)
      );
    });
  }, [terms, search, categoryFilter]);

  const openCreate = () => {
    setEditingId(null);
    const maxOrder = terms.reduce(
      (max, item) => Math.max(item.sortOrder, max),
      0
    );
    setForm({ ...EMPTY_FORM, sortOrder: maxOrder + 10 });
    setDialogOpen(true);
  };

  const openEdit = (item: AdminGlossaryTerm) => {
    setEditingId(item.id);
    setForm(toFormState(item));
    setDialogOpen(true);
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (
      form.term.trim().length < 2 ||
      form.definitionId.trim().length < 10 ||
      form.definitionEn.trim().length < 10
    ) {
      toast.error(t("validationError"));
      return;
    }

    setSaving(true);
    try {
      const payload = {
        term: form.term.trim(),
        category: form.category,
        definitionId: form.definitionId.trim(),
        definitionEn: form.definitionEn.trim(),
        exampleId: form.exampleId.trim() || null,
        exampleEn: form.exampleEn.trim() || null,
        sortOrder: Number.isFinite(form.sortOrder) ? form.sortOrder : 0,
        isPublished: form.isPublished,
      };
      const result = editingId
        ? await updateGlossaryTermFn({ data: { id: editingId, ...payload } })
        : await createGlossaryTermFn({ data: payload });

      if (!result.success) {
        toast.error(result.error || t("actionError"));
        return;
      }
      toast.success(editingId ? t("updateSuccess") : t("createSuccess"));
      setDialogOpen(false);
      await router.invalidate();
    } catch {
      toast.error(t("actionError"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) {
      return;
    }
    setDeleting(true);
    try {
      const result = await deleteGlossaryTermFn({
        data: { id: deleteTarget.id },
      });
      if (!result.success) {
        toast.error(result.error || t("actionError"));
        return;
      }
      toast.success(t("deleteSuccess"));
      setDeleteTarget(null);
      await router.invalidate();
    } catch {
      toast.error(t("actionError"));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-muted-foreground text-sm">{t("subtitle")}</p>
        <Button className="min-h-10 shrink-0" onClick={openCreate}>
          <Plus aria-hidden="true" className="size-4" />
          <span>{t("addButton")}</span>
        </Button>
      </div>

      {error ? (
        <Card className="border-destructive/50">
          <CardContent className="text-destructive py-4 text-sm">
            {error}
          </CardContent>
        </Card>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            aria-hidden="true"
            className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
          />
          <Input
            aria-label={t("searchPlaceholder")}
            className="pl-9"
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t("searchPlaceholder")}
            type="search"
            value={search}
          />
        </div>
        <Select
          onValueChange={(value) =>
            setCategoryFilter(value as GlossaryCategory | "all")
          }
          value={categoryFilter}
        >
          <SelectTrigger className="w-full sm:w-52">
            <SelectValue placeholder={t("allCategories")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("allCategories")}</SelectItem>
            {GLOSSARY_CATEGORIES.map((cat) => (
              <SelectItem key={cat.value} value={cat.value}>
                {tGlossary(`categories.${cat.value}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <p className="text-muted-foreground text-xs">
        {t("countLabel", { count: filteredTerms.length })}
      </p>

      {filteredTerms.length === 0 ? (
        <Card>
          <CardContent className="text-muted-foreground py-10 text-center text-sm">
            {t("emptyTitle")}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {filteredTerms.map((item) => (
            <Card className="border-border flex flex-col" key={item.id}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-1">
                    <CardTitle className="truncate text-base">
                      {item.term}
                    </CardTitle>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="secondary">
                        {tGlossary(`categories.${item.category}`)}
                      </Badge>
                      <Badge variant={item.isPublished ? "default" : "outline"}>
                        {item.isPublished
                          ? t("publishedLabel")
                          : t("draftLabel")}
                      </Badge>
                      <span className="text-muted-foreground font-mono text-xs">
                        {`#${item.sortOrder}`}
                      </span>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      aria-label={`${t("editButton")} ${item.term}`}
                      className="min-h-9 min-w-9"
                      onClick={() => openEdit(item)}
                      size="icon"
                      variant="ghost"
                    >
                      <Pencil aria-hidden="true" className="size-4" />
                    </Button>
                    <Button
                      aria-label={`${t("deleteButton")} ${item.term}`}
                      className="min-h-9 min-w-9"
                      onClick={() => setDeleteTarget(item)}
                      size="icon"
                      variant="ghost"
                    >
                      <Trash2 aria-hidden="true" className="size-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                <p className="text-muted-foreground line-clamp-2 leading-relaxed">
                  {item.definitionId}
                </p>
                <p className="text-subtle-foreground line-clamp-2 leading-relaxed">
                  {item.definitionEn}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog onOpenChange={setDialogOpen} open={dialogOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>
              {editingId ? t("dialogEditTitle") : t("dialogCreateTitle")}
            </DialogTitle>
            <DialogDescription>{t("dialogDescription")}</DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={handleSave}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="glossary-term">{t("fields.term")}</Label>
                <Input
                  id="glossary-term"
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, term: event.target.value }))
                  }
                  placeholder={t("fields.termPlaceholder")}
                  required
                  value={form.term}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="glossary-category">
                  {t("fields.category")}
                </Label>
                <Select
                  onValueChange={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      category: value as GlossaryCategory,
                    }))
                  }
                  value={form.category}
                >
                  <SelectTrigger id="glossary-category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {GLOSSARY_CATEGORIES.map((cat) => (
                      <SelectItem key={cat.value} value={cat.value}>
                        {tGlossary(`categories.${cat.value}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="glossary-order">{t("fields.sortOrder")}</Label>
                <Input
                  id="glossary-order"
                  max={9999}
                  min={0}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      sortOrder: Number.parseInt(event.target.value, 10) || 0,
                    }))
                  }
                  type="number"
                  value={form.sortOrder}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="glossary-def-id">
                {t("fields.definitionId")}
              </Label>
              <Textarea
                id="glossary-def-id"
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    definitionId: event.target.value,
                  }))
                }
                placeholder={t("fields.definitionIdPlaceholder")}
                required
                rows={3}
                value={form.definitionId}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="glossary-def-en">
                {t("fields.definitionEn")}
              </Label>
              <Textarea
                id="glossary-def-en"
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    definitionEn: event.target.value,
                  }))
                }
                placeholder={t("fields.definitionEnPlaceholder")}
                required
                rows={3}
                value={form.definitionEn}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="glossary-ex-id">{t("fields.exampleId")}</Label>
              <Textarea
                id="glossary-ex-id"
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    exampleId: event.target.value,
                  }))
                }
                placeholder={t("fields.exampleIdPlaceholder")}
                rows={2}
                value={form.exampleId}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="glossary-ex-en">{t("fields.exampleEn")}</Label>
              <Textarea
                id="glossary-ex-en"
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    exampleEn: event.target.value,
                  }))
                }
                placeholder={t("fields.exampleEnPlaceholder")}
                rows={2}
                value={form.exampleEn}
              />
            </div>

            <div className="flex items-center justify-between gap-3 rounded-lg border p-3">
              <Label className="cursor-pointer" htmlFor="glossary-published">
                {t("fields.isPublished")}
              </Label>
              <Switch
                checked={form.isPublished}
                id="glossary-published"
                onCheckedChange={(checked) =>
                  setForm((prev) => ({ ...prev, isPublished: checked }))
                }
              />
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                onClick={() => setDialogOpen(false)}
                type="button"
                variant="outline"
              >
                {t("cancelButton")}
              </Button>
              <Button disabled={saving} type="submit">
                {saving ? t("savingButton") : t("saveButton")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog
        onOpenChange={(open) => {
          if (!open) {
            setDeleteTarget(null);
          }
        }}
        open={Boolean(deleteTarget)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("deleteConfirmTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("deleteConfirmBody", { term: deleteTarget?.term ?? "" })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("cancelButton")}</AlertDialogCancel>
            <AlertDialogAction
              disabled={deleting}
              onClick={handleDelete}
              variant="destructive"
            >
              {t("deleteButton")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
