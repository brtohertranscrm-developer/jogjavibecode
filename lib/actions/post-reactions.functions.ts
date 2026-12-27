import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { togglePostReaction as togglePostReactionAction } from "@/lib/actions/post-reactions";

export const togglePostReactionFn = createServerFn({ method: "POST" })
  .validator(
    z.object({
      postId: z.string().uuid(),
      reactionType: z.enum(["like", "helpful", "inspiring"]),
    })
  )
  .handler(async ({ data }) =>
    togglePostReactionAction(data.postId, data.reactionType)
  );
