import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  createGlossaryTerm,
  deleteGlossaryTerm,
  updateGlossaryTerm,
} from "@/lib/actions/glossary";

const glossaryCategorySchema = z.enum([
  "ai_prompting",
  "tools_workflow",
  "web_database",
  "git_deploy",
]);

const glossaryFieldsSchema = z.object({
  term: z.string().trim().min(2).max(120),
  category: glossaryCategorySchema,
  definitionId: z.string().trim().min(10).max(1200),
  definitionEn: z.string().trim().min(10).max(1200),
  exampleId: z.string().trim().max(800).optional().nullable(),
  exampleEn: z.string().trim().max(800).optional().nullable(),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isPublished: z.boolean().default(true),
});

export const createGlossaryTermFn = createServerFn({ method: "POST" })
  .validator(glossaryFieldsSchema)
  .handler(({ data }) => createGlossaryTerm(data));

export const updateGlossaryTermFn = createServerFn({ method: "POST" })
  .validator(
    glossaryFieldsSchema.extend({
      id: z.string().uuid(),
    })
  )
  .handler(({ data }) => updateGlossaryTerm(data));

export const deleteGlossaryTermFn = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string().uuid() }))
  .handler(({ data }) => deleteGlossaryTerm(data.id));
