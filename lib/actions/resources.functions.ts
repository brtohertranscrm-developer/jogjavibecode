import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  approveResource as approveResourceAction,
  rejectResource as rejectResourceAction,
  submitResource as submitResourceAction,
} from "@/lib/actions/resources";

const HTTP_URL_PATTERN = /^https?:\/\//iu;

const httpUrl = z
  .string()
  .trim()
  .url()
  .max(2048)
  .regex(HTTP_URL_PATTERN, "Must be an http(s) URL");

export const ResourceSubmissionSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().min(5).max(500),
  url: httpUrl,
  repoUrl: z.union([httpUrl, z.literal("")]).optional(),
  category: z.enum([
    "open_source_templates",
    "api_providers",
    "vibe_coding_tools",
    "ui_design_assets",
    "rules_prompts",
  ]),
  pricingModel: z.enum(["open_source", "free", "freemium", "paid"]),
  tags: z.array(z.string().trim().min(1).max(32)).max(8).optional(),
});

export const submitResourceFn = createServerFn({ method: "POST" })
  .validator(ResourceSubmissionSchema)
  .handler(async ({ data }) => submitResourceAction(data));

const ApproveResourceInput = z.object({
  resourceId: z.string().uuid(),
  curationStatus: z
    .enum(["verified", "community_pick"])
    .default("community_pick"),
});

export const approveResourceFn = createServerFn({ method: "POST" })
  .validator(ApproveResourceInput)
  .handler(async ({ data }) =>
    approveResourceAction(data.resourceId, data.curationStatus)
  );

const RejectResourceInput = z.object({
  resourceId: z.string().uuid(),
});

export const rejectResourceFn = createServerFn({ method: "POST" })
  .validator(RejectResourceInput)
  .handler(async ({ data }) => rejectResourceAction(data.resourceId));
