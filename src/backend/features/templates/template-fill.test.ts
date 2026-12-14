import assert from "node:assert/strict";
import { test } from "node:test";
import { verifyTemplateSuggestions } from "./template-fill";
import type { EvidenceExcerpt } from "@/backend/features/ai/grounded-answer";

const evidence: EvidenceExcerpt[] = [{
  id: "document:1:1:0",
  sourceId: "document:1",
  sourceTitle: "Acuerdo previo.pdf",
  pageNumber: 1,
  text: "La clienta es Ana Perez y el precio acordado es USD 500.",
}];

test("accepts only exact values with a literal quote from selected evidence", () => {
  const result = verifyTemplateSuggestions({
    fields: [
      {
        placeholder: "CLIENTE",
        value: "Ana Perez",
        evidenceId: "document:1:1:0",
        quote: "La clienta es Ana Perez",
      },
      {
        placeholder: "PRECIO",
        value: "USD 700",
        evidenceId: "document:1:1:0",
        quote: "el precio acordado es USD 500.",
      },
      {
        placeholder: "FECHA",
        value: "mañana",
        evidenceId: "document:1:1:0",
        quote: "La clienta es Ana Perez",
      },
    ],
  }, ["CLIENTE", "PRECIO", "FECHA"], evidence);

  assert.equal(result[0].value, "Ana Perez");
  assert.equal(result[0].citation?.sourceTitle, "Acuerdo previo.pdf");
  assert.equal(result[1].value, null);
  assert.equal(result[2].value, null);
});

test("returns missing suggestions for malformed provider output", () => {
  assert.deepEqual(
    verifyTemplateSuggestions(null, ["CLIENTE"], evidence),
    [{ placeholder: "CLIENTE", value: null, citation: null }],
  );
});
