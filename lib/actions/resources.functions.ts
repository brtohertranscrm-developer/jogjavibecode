import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  approveResource as approveResourceAction,
  rejectResource as rejectResourceAction,
  submitResource as submitResourceAction,
} from "@/lib/actions/resources";
import {
  normalizeResourceHttpUrl,
  RESOURCE_DESC_MAX,
  RESOURCE_DESC_MIN,
  RESOURCE_MAX_TAG_LENGTH,
  RESOURCE_MAX_TAGS,
  RESOURCE_NAME_MAX,
  RESOURCE_NAME_MIN,
} from "@/lib/resources-form";

const HTTP_URL_PATTERN = /^https?:\/\//iu;

const httpUrl = z
  .string()
  .trim()
  .transform(normalizeResourceHttpUrl)
  .pipe(
    z.string().url().max(2048).regex(HTTP_URL_PATTERN, "Must be an http(s) URL")
  );

export const ResourceSubmissionSchema = z.object({
  name: z.string().trim().min(RESOURCE_NAME_MIN).max(RESOURCE_NAME_MAX),
  description: z.string().trim().min(RESOURCE_DESC_MIN).max(RESOURCE_DESC_MAX),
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
  tags: z
    .array(z.string().trim().min(1).max(RESOURCE_MAX_TAG_LENGTH))
    .max(RESOURCE_MAX_TAGS)
    .optional(),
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
