import { Link } from "@tanstack/react-router";
import { Heart, Lightbulb, Quote, Sparkles } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { togglePostReactionFn } from "@/lib/actions/post-reactions.functions";
import type {
  PostReactionSummary,
  PostReactionType,
} from "@/lib/server/post-reactions-public";

interface PostReactionBarProps {
  initialSummary: PostReactionSummary;
  isLoggedIn: boolean;
  postId: string;
  postSlug: string;
}

const REACTION_ITEMS: Array<{
  icon: typeof Heart;
  type: PostReactionType;
}> = [
  { type: "like", icon: Heart },
  { type: "helpful", icon: Lightbulb },
  { type: "inspiring", icon: Sparkles },
];

export function PostReactionBar({
  postId,
  postSlug,
  initialSummary,
  isLoggedIn,
}: PostReactionBarProps) {
  const { t } = useTranslation("blogArticle");
  const [summary, setSummary] = useState<PostReactionSummary>(initialSummary);
  const [busyType, setBusyType] = useState<PostReactionType | null>(null);

  const handleToggle = async (reactionType: PostReactionType) => {
    if (!isLoggedIn) {
      toast.info(t("signInToReact"));
      return;
    }
    setBusyType(reactionType);
    try {
      const result = await togglePostReactionFn({
        data: { postId, reactionType },
      });
      if (result.success && result.summary) {
        setSummary(result.summary);
      } else {
        toast.error(result.error || t("reactionError"));
      }
    } catch {
      toast.error(t("reactionError"));
    } finally {
      setBusyType(null);
    }
  };

  return (
    <div className="border-border my-8 flex flex-wrap items-center justify-between gap-3 border-y py-4">
      <div className="flex flex-wrap items-center gap-2">
        {REACTION_ITEMS.map(({ type, icon: Icon }) => {
          const active = summary.viewerReactions.includes(type);
          const count = summary.counts[type] ?? 0;
          return (
            <Button
              aria-pressed={active}
              className="gap-1.5 tabular-nums"
              disabled={busyType !== null}
              key={type}
              onClick={() => handleToggle(type)}
              size="sm"
              type="button"
              variant={active ? "default" : "outline"}
            >
              <Icon className="size-4" />
              <span>{t(`reactions.${type}`)}</span>
              <span className="text-xs">{count}</span>
            </Button>
          );
        })}
      </div>

      <Button asChild size="sm" variant="outline">
        <Link search={{ quote: postSlug }} to="/blog/editor">
          <Quote className="mr-1.5 size-4" />
          {t("requoteButton")}
        </Link>
      </Button>
    </div>
  );
}
