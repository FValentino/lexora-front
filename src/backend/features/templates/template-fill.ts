import { z } from "zod";
import type { EvidenceExcerpt } from "@/backend/features/ai/grounded-answer";

const generatedValuesSchema = z.object({
  fields: z.array(
    z.object({
      placeholder: z.string().min(1).max(64),
      value: z.string().trim().min(1).max(1_000).nullable(),
      evidenceId: z.string().min(1).max(300).nullable(),
      quote: z.string().trim().min(1).max(500).nullable(),
    }),
  ).max(100),
});

export type TemplateFieldSuggestion = {
  placeholder: string;
  value: string | null;
  citation: {
    sourceId: string;
    sourceTitle: string;
    pageNumber: number | null;
    quote: string;
  } | null;
};

export function verifyTemplateSuggestions(
  value: unknown,
  placeholders: string[],
  evidence: EvidenceExcerpt[],
): TemplateFieldSuggestion[] {
  const parsed = generatedValuesSchema.safeParse(value);
  const evidenceById = new Map(evidence.map((excerpt) => [excerpt.id, excerpt]));
  const fieldsByName = new Map<string, TemplateFieldSuggestion>();

  if (parsed.success) {
    for (const field of parsed.data.fields) {
      if (
        !placeholders.includes(field.placeholder) ||
        fieldsByName.has(field.placeholder) ||
        !field.value ||
        !field.evidenceId ||
        !field.quote
      ) {
        continue;
      }

      const source = evidenceById.get(field.evidenceId);
      if (!source || !source.text.includes(field.quote) || !field.quote.includes(field.value)) {
        continue;
      }

      fieldsByName.set(field.placeholder, {
        placeholder: field.placeholder,
        value: field.value,
        citation: {
          sourceId: source.sourceId,
          sourceTitle: source.sourceTitle,
          pageNumber: source.pageNumber,
          quote: field.quote,
        },
      });
    }
  }

  return placeholders.map((placeholder) =>
    fieldsByName.get(placeholder) ?? { placeholder, value: null, citation: null },
  );
}
