import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { searchPublicCommunity } from "@/lib/server/public-search";

export const searchPublicCommunityFn = createServerFn({ method: "GET" })
  .validator(
    z.object({
      q: z.string().trim().max(120).default(""),
    })
  )
  .handler(({ data }) => searchPublicCommunity(data.q));
