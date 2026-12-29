import { Link } from "@tanstack/react-router";
import {
  Check,
  Fingerprint,
  KeyRound,
  Loader2,
  Pencil,
  ShieldAlert,
  Trash2,
  X,
} from "lucide-react";
import { useState } from "react";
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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocale } from "@/hooks/use-locale";
import { authClient } from "@/lib/auth/client";
import { formatDisplayDate } from "@/lib/date-format";

interface PasskeyRecord {
  backedUp: boolean;
  createdAt?: Date | string | null;
  id: string;
  name?: string | null;
}

export function PasskeyManager({ username }: { username: string }) {
  const { t } = useTranslation("auth");
  const locale = useLocale();
  const {
    data: passkeysData,
    isPending,
    refetch,
  } = authClient.useListPasskeys();

  const [deviceName, setDeviceName] = useState("");
  const [adding, setAdding] = useState(false);
  const [needsReverify, setNeedsReverify] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PasskeyRecord | null>(null);

  const passkeys: PasskeyRecord[] = Array.isArray(passkeysData)
    ? (passkeysData as PasskeyRecord[])
    : [];

  const handleAddPasskey = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (adding) {
      return;
    }
    if (
      typeof window === "undefined" ||
      typeof window.PublicKeyCredential === "undefined"
    ) {
      toast.error(t("passkey.errors.unsupported"));
      return;
    }

    setAdding(true);
    setNeedsReverify(false);
    try {
      const trimmed = deviceName.trim();
      const result = (await authClient.passkey.addPasskey({
        name: trimmed || undefined,
      })) as {
        data?: unknown;
        error?: { code?: string; message?: string; status?: number } | null;
      };

      if (!result.error) {
        setDeviceName("");
        toast.success(t("passkey.addSuccess"));
        await refetch();
        return;
      }

      const { code, status } = result.error;
      if (status === 403 || code === "SESSION_NOT_FRESH") {
        setNeedsReverify(true);
        return;
      }
      if (
        code === "ERROR_CEREMONY_ABORTED" ||
        code === "REGISTRATION_CANCELLED"
      ) {
        toast.message(t("passkey.errors.cancelled"));
        return;
      }
      if (
        code === "ERROR_AUTHENTICATOR_PREVIOUSLY_REGISTERED" ||
        code === "PREVIOUSLY_REGISTERED"
      ) {
        toast.error(t("passkey.errors.previouslyRegistered"));
        return;
      }
      toast.error(t("passkey.errors.actionFailed"));
    } catch {
      toast.error(t("passkey.errors.actionFailed"));
    } finally {
      setAdding(false);
    }
  };

  const handleRenameSave = async (id: string) => {
    const trimmed = editingName.trim();
    if (!trimmed || busyId) {
      return;
    }
    setBusyId(id);
    try {
      const result = (await authClient.passkey.updatePasskey({
        id,
        name: trimmed,
      })) as { error?: unknown };

      if (result.error) {
        toast.error(t("passkey.errors.actionFailed"));
      } else {
        toast.success(t("passkey.renameSuccess"));
        setEditingId(null);
        await refetch();
      }
    } catch {
      toast.error(t("passkey.errors.actionFailed"));
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget || busyId) {
      return;
    }
    const targetId = deleteTarget.id;
    setBusyId(targetId);
    try {
      const result = (await authClient.passkey.deletePasskey({
        id: targetId,
      })) as { error?: unknown };

      if (result.error) {
        toast.error(t("passkey.errors.actionFailed"));
      } else {
        toast.success(t("passkey.deleteSuccess"));
        setDeleteTarget(null);
        await refetch();
      }
    } catch {
      toast.error(t("passkey.errors.actionFailed"));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <KeyRound className="text-primary size-5" />
            {t("passkey.sectionTitle")}
          </CardTitle>
          <CardDescription className="leading-relaxed">
            {t("passkey.sectionDescription")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {needsReverify ? (
            <div className="border-border bg-muted/40 flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <ShieldAlert className="text-primary mt-0.5 size-5 shrink-0" />
                <div className="space-y-1">
                  <p className="text-sm font-medium">
                    {t("passkey.sessionNotFreshTitle")}
                  </p>
                  <p className="text-muted-foreground text-xs leading-relaxed">
                    {t("passkey.sessionNotFreshBody")}
                  </p>
                </div>
              </div>
              <Button asChild className="shrink-0" size="sm" variant="outline">
                <Link search={{ redirectTo: `/${username}` }} to="/user/auth">
                  {t("passkey.reverifyButton")}
                </Link>
              </Button>
            </div>
          ) : null}

          <form
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
            onSubmit={handleAddPasskey}
          >
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="passkey-device-name">
                {t("passkey.nameLabel")}
              </Label>
              <Input
                disabled={adding}
                id="passkey-device-name"
                maxLength={60}
                onChange={(event) => setDeviceName(event.target.value)}
                placeholder={t("passkey.namePlaceholder")}
                value={deviceName}
              />
            </div>
            <Button
              className="gap-2 sm:shrink-0"
              disabled={adding}
              type="submit"
            >
              {adding ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  {t("passkey.adding")}
                </>
              ) : (
                <>
                  <Fingerprint className="size-4" />
                  {t("passkey.addButton")}
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("passkey.listTitle")}</CardTitle>
        </CardHeader>
        <CardContent>
          {isPending ? (
            <div className="space-y-3">
              <div className="bg-muted/40 h-14 animate-pulse rounded-lg" />
              <div className="bg-muted/40 h-14 animate-pulse rounded-lg" />
            </div>
          ) : null}
          {!isPending && passkeys.length === 0 ? (
            <div className="border-border rounded-lg border border-dashed p-6 text-center">
              <p className="text-sm font-medium">{t("passkey.emptyTitle")}</p>
              <p className="text-muted-foreground mt-1 text-xs">
                {t("passkey.emptySubtitle")}
              </p>
            </div>
          ) : null}
          {!isPending && passkeys.length > 0 ? (
            <div className="divide-border divide-y rounded-lg border">
              {passkeys.map((item) => {
                const displayName =
                  item.name?.trim() || t("passkey.defaultDeviceName");
                const isEditing = editingId === item.id;
                const isBusy = busyId === item.id;

                return (
                  <div
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                    key={item.id}
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      {isEditing ? (
                        <div className="flex items-center gap-2">
                          <Input
                            autoFocus
                            className="max-w-xs"
                            disabled={isBusy}
                            maxLength={60}
                            onChange={(event) =>
                              setEditingName(event.target.value)
                            }
                            onKeyDown={(event) => {
                              if (event.key === "Enter") {
                                event.preventDefault();
                                void handleRenameSave(item.id);
                              } else if (event.key === "Escape") {
                                setEditingId(null);
                              }
                            }}
                            value={editingName}
                          />
                          <Button
                            aria-label={t("passkey.saveNameButton")}
                            disabled={isBusy || !editingName.trim()}
                            onClick={() => {
                              void handleRenameSave(item.id);
                            }}
                            size="icon"
                            type="button"
                            variant="outline"
                          >
                            <Check className="size-4" />
                          </Button>
                          <Button
                            aria-label={t("passkey.cancelButton")}
                            disabled={isBusy}
                            onClick={() => setEditingId(null)}
                            size="icon"
                            type="button"
                            variant="ghost"
                          >
                            <X className="size-4" />
                          </Button>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center gap-2">
                          <Fingerprint className="text-primary size-4 shrink-0" />
                          <span className="truncate font-medium">
                            {displayName}
                          </span>
                          {item.backedUp ? (
                            <Badge variant="secondary">
                              {t("passkey.syncedBadge")}
                            </Badge>
                          ) : null}
                        </div>
                      )}
                      {item.createdAt ? (
                        <p className="text-muted-foreground text-xs">
                          {t("passkey.addedAt", {
                            date: formatDisplayDate(
                              item.createdAt,
                              locale,
                              "medium"
                            ),
                          })}
                        </p>
                      ) : null}
                    </div>

                    {isEditing ? null : (
                      <div className="flex shrink-0 items-center gap-2">
                        <Button
                          disabled={isBusy}
                          onClick={() => {
                            setEditingId(item.id);
                            setEditingName(displayName);
                          }}
                          size="sm"
                          type="button"
                          variant="ghost"
                        >
                          <Pencil className="mr-1.5 size-3.5" />
                          {t("passkey.renameButton")}
                        </Button>
                        <Button
                          className="text-destructive hover:text-destructive"
                          disabled={isBusy}
                          onClick={() => setDeleteTarget(item)}
                          size="sm"
                          type="button"
                          variant="ghost"
                        >
                          <Trash2 className="mr-1.5 size-3.5" />
                          {t("passkey.deleteButton")}
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : null}
        </CardContent>
      </Card>

      <AlertDialog
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        open={Boolean(deleteTarget)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("passkey.deleteConfirmTitle")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("passkey.deleteConfirmBody", {
                name:
                  deleteTarget?.name?.trim() || t("passkey.defaultDeviceName"),
              })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("passkey.cancelButton")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                void handleDeleteConfirm();
              }}
              variant="destructive"
            >
              {t("passkey.deleteButton")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
