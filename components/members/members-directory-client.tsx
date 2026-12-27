import { Link, useNavigate } from "@tanstack/react-router";
import { Handshake, MapPin, Search } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { Switch } from "@/components/ui/switch";
import { UserAvatar } from "@/components/ui/user-avatar";
import type { PublicMember } from "@/lib/server/members-public";
import type { OriginBadge } from "@/lib/taxonomy";
import { ORIGIN_BADGES, ROLE_TAGS } from "@/lib/taxonomy";

export interface MembersSearchState {
  collab: boolean;
  memberRole: string;
  origin: OriginBadge | "all";
  q: string;
}

interface MembersDirectoryClientProps {
  initialMembers: PublicMember[];
  search: MembersSearchState;
}

export function MembersDirectoryClient({
  initialMembers,
  search,
}: MembersDirectoryClientProps) {
  const { t } = useTranslation("members");
  const navigate = useNavigate();
  const [query, setQuery] = useState(search.q);

  const updateSearch = (patch: Partial<MembersSearchState>) => {
    navigate({
      to: "/members",
      search: {
        origin: patch.origin ?? search.origin,
        memberRole: patch.memberRole ?? search.memberRole,
        collab: patch.collab ?? search.collab,
        q: patch.q ?? search.q,
      },
    });
  };

  const resetFilters = () => {
    setQuery("");
    navigate({
      to: "/members",
      search: { origin: "all", memberRole: "all", collab: false, q: "" },
    });
  };

  return (
    <div className="bg-background min-h-svh">
      <Navbar showNavigation />
      <main
        className="mx-auto max-w-7xl px-4 pt-28 pb-16 outline-none sm:px-6 lg:px-8"
        id="main-content"
        tabIndex={-1}
      >
        <div className="space-y-2">
          <h1 className="text-foreground text-3xl font-bold tracking-tight sm:text-4xl">
            {t("title")}
          </h1>
          <p className="text-muted-foreground max-w-2xl text-base">
            {t("subtitle")}
          </p>
        </div>

        <div className="mt-8 grid gap-3 md:grid-cols-[1fr_190px_190px_auto] md:items-center">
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
              updateSearch({ origin: value as OriginBadge | "all" })
            }
            value={search.origin}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder={t("allOrigins")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("allOrigins")}</SelectItem>
              {ORIGIN_BADGES.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {t(`origins.${item.value}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            onValueChange={(value) => updateSearch({ memberRole: value })}
            value={search.memberRole}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder={t("allRoles")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("allRoles")}</SelectItem>
              {ROLE_TAGS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {t(`roles.${item.value}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="border-border flex items-center gap-2 rounded-md border px-3 py-2">
            <Switch
              checked={search.collab}
              id="collab-filter"
              onCheckedChange={(checked) => updateSearch({ collab: checked })}
            />
            <Label className="cursor-pointer text-sm" htmlFor="collab-filter">
              {t("openToCollabOnly")}
            </Label>
          </div>
        </div>

        <p className="text-muted-foreground mt-4 text-sm">
          {t("showing", { count: initialMembers.length })}
        </p>

        {initialMembers.length === 0 ? (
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
            {initialMembers.map((member) => (
              <Card className="flex flex-col" key={member.id}>
                <CardHeader className="flex flex-row items-start gap-3 space-y-0">
                  <UserAvatar
                    size="md"
                    user={{
                      id: member.id,
                      username: member.username,
                      display_name: member.displayName,
                      avatar_url: member.avatarUrl ?? undefined,
                    }}
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <CardTitle className="truncate text-base">
                      {member.displayName}
                    </CardTitle>
                    <p className="text-muted-foreground truncate text-sm">
                      @{member.username}
                    </p>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 space-y-3">
                  {member.bio ? (
                    <p className="text-muted-foreground line-clamp-2 text-sm">
                      {member.bio}
                    </p>
                  ) : null}
                  <div className="flex flex-wrap gap-1.5">
                    {member.originBadge ? (
                      <Badge variant="secondary">
                        {t(`origins.${member.originBadge}`)}
                      </Badge>
                    ) : null}
                    {member.openToCollab ? (
                      <Badge className="gap-1" variant="default">
                        <Handshake className="size-3" />
                        {t("openToCollabBadge")}
                      </Badge>
                    ) : null}
                    {member.roleTags.map((tag) => (
                      <Badge key={tag} variant="outline">
                        {t(`roles.${tag}`, { defaultValue: tag })}
                      </Badge>
                    ))}
                  </div>
                  {member.location ? (
                    <div className="text-muted-foreground flex items-center gap-1.5 text-xs">
                      <MapPin className="size-3.5 shrink-0" />
                      <span className="truncate">{member.location}</span>
                    </div>
                  ) : null}
                </CardContent>
                <CardFooter>
                  <Button
                    asChild
                    className="w-full"
                    size="sm"
                    variant="outline"
                  >
                    <Link
                      params={{ username: member.username }}
                      to="/$username"
                    >
                      {t("viewProfile")}
                    </Link>
                  </Button>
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
