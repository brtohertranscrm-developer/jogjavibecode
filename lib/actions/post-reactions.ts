import { and, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { postReactions } from "@/lib/db/schema";
import { mutationBlockReason } from "@/lib/server/account-status";
import { requireUser } from "@/lib/server/auth";
import type {
  PostReactionSummary,
  PostReactionType,
} from "@/lib/server/post-reactions-public";
import { fetchPostReactionSummary } from "@/lib/server/post-reactions-public";

export async function togglePostReaction(
  postId: string,
  reactionType: PostReactionType
): Promise<{
  error?: string;
  success: boolean;
  summary?: PostReactionSummary;
}> {
  try {
    const user = await requireUser();
    const blocked = await mutationBlockReason(user.id);
    if (blocked) {
      return { success: false, error: blocked };
    }

    const db = getDb();
    const removed = await db
      .delete(postReactions)
      .where(
        and(
          eq(postReactions.postId, postId),
          eq(postReactions.userId, user.id),
          eq(postReactions.reactionType, reactionType)
        )
      )
      .returning({ id: postReactions.id });

    if (removed.length === 0) {
      await db
        .insert(postReactions)
        .values({ postId, userId: user.id, reactionType })
        .onConflictDoNothing();
    }

    const summary = await fetchPostReactionSummary(postId, user.id);
    return { success: true, summary };
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return {
        success: false,
        error: "You must be logged in to react to articles",
      };
    }
    console.error("Toggle post reaction error:", error);
    return { success: false, error: "An unexpected error occurred" };
  }
}
