import { z } from "zod";

export type EvidenceDocument = {
  sourceId: string;
  sourceTitle: string;
  pageNumber: number | null;
  text: string;
};

export type EvidenceExcerpt = EvidenceDocument & {
  id: string;
};

export type VerifiedClaim = {
  text: string;
  citations: Array<{
    sourceId: string;
    sourceTitle: string;
    pageNumber: number | null;
    quote: string;
  }>;
};

const generatedAnswerSchema = z.object({
  insufficient: z.boolean(),
  claims: z.array(
    z.object({
      text: z.string().trim().min(1).max(1_000),
      citations: z.array(
        z.object({
          evidenceId: z.string().min(1).max(300),
          quote: z.string().trim().min(24).max(500),
        }),
      ).min(1).max(4),
    }),
  ).max(8),
});

export const INSUFFICIENT_EVIDENCE_ANSWER =
  "No encontré información suficiente en el contenido del modelo y las fuentes consultables para responder con respaldo.";

function tokenize(value: string): Set<string> {
  return new Set(
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .match(/[a-z0-9]{3,}/g) ?? [],
  );
}

function splitIntoExcerpts(document: EvidenceDocument): EvidenceExcerpt[] {
  const excerpts: EvidenceExcerpt[] = [];
  const paragraphs = document.text.split(/\n{2,}/);
  let excerptIndex = 0;

  for (const paragraph of paragraphs) {
    const text = paragraph.trim();
    if (!text) continue;

    for (let offset = 0; offset < text.length; offset += 900) {
      const excerpt = text.slice(offset, offset + 900).trim();
      if (!excerpt) continue;
      excerpts.push({
        ...document,
        id: `${document.sourceId}:${document.pageNumber ?? 0}:${excerptIndex}`,
        text: excerpt,
      });
      excerptIndex += 1;
    }
  }

  return excerpts;
}

export function selectEvidence(
  question: string,
  documents: EvidenceDocument[],
  maxChars: number,
): EvidenceExcerpt[] {
  const queryTokens = tokenize(question);
  const excerpts = documents.flatMap(splitIntoExcerpts);
  const ranked = excerpts
    .map((excerpt, index) => {
      const excerptTokens = tokenize(excerpt.text);
      let score = 0;
      for (const token of queryTokens) {
        if (excerptTokens.has(token)) score += 1;
      }
      return { excerpt, index, score };
    })
    .sort((left, right) => right.score - left.score || left.index - right.index);

  const selected: EvidenceExcerpt[] = [];
  let totalChars = 0;
  for (const item of ranked) {
    const cost = item.excerpt.text.length;
    if (totalChars + cost > maxChars) continue;
    selected.push(item.excerpt);
    totalChars += cost;
  }

  return selected;
}

export function verifyGeneratedAnswer(
  value: unknown,
  evidence: EvidenceExcerpt[],
): VerifiedClaim[] | null {
  const parsed = generatedAnswerSchema.safeParse(value);
  if (!parsed.success) return null;
  if (parsed.data.insufficient || parsed.data.claims.length === 0) return [];

  const evidenceById = new Map(evidence.map((excerpt) => [excerpt.id, excerpt]));
  const claims: VerifiedClaim[] = [];

  for (const claim of parsed.data.claims) {
    const citations: VerifiedClaim["citations"] = [];
    for (const citation of claim.citations) {
      const source = evidenceById.get(citation.evidenceId);
      if (!source || !source.text.includes(citation.quote)) return null;
      citations.push({
        sourceId: source.sourceId,
        sourceTitle: source.sourceTitle,
        pageNumber: source.pageNumber,
        quote: citation.quote,
      });
    }
    claims.push({ text: claim.text, citations });
  }

  return claims;
}
