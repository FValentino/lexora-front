import assert from "node:assert/strict";
import { test } from "node:test";
import {
  selectEvidence,
  verifyGeneratedAnswer,
  type EvidenceDocument,
} from "./grounded-answer";

const documents: EvidenceDocument[] = [
  {
    sourceId: "model:model-id",
    sourceTitle: "Ficha del modelo: Contrato",
    pageNumber: null,
    text: "El contrato requiere la firma de ambas partes para su validez.",
  },
  {
    sourceId: "source-id",
    sourceTitle: "Ley aplicable",
    pageNumber: 3,
    text: "La presentación debe realizarse dentro del plazo legal de diez días hábiles.",
  },
];

test("evidence selection prioritizes text relevant to the question within the context limit", () => {
  const selected = selectEvidence("¿Cuál es el plazo legal?", documents, 100);

  assert.equal(selected.length, 1);
  assert.equal(selected[0].sourceId, "source-id");
  assert.ok(selected[0].text.length <= 100);
});

test("generated claims are returned only with literal quotes from known evidence", () => {
  const evidence = selectEvidence("¿Cuál es el plazo legal?", documents, 1_000);
  const sourceEvidence = evidence.find((item) => item.sourceId === "source-id");
  assert.ok(sourceEvidence);

  const claims = verifyGeneratedAnswer({
    insufficient: false,
    claims: [{
      text: "El plazo es de diez días hábiles.",
      citations: [{
        evidenceId: sourceEvidence.id,
        quote: "dentro del plazo legal de diez días hábiles",
      }],
    }],
  }, evidence);

  assert.equal(claims?.[0].citations[0].sourceId, "source-id");
  assert.equal(claims?.[0].citations[0].pageNumber, 3);
});

test("unverifiable citations fail closed and explicit abstentions remain empty", () => {
  const evidence = selectEvidence("¿Cuál es el plazo legal?", documents, 1_000);
  const knownEvidence = evidence[0];

  assert.equal(verifyGeneratedAnswer({
    insufficient: false,
    claims: [{
      text: "Respuesta sin evidencia verificable.",
      citations: [{
        evidenceId: knownEvidence.id,
        quote: "Esta cita inventada no existe en el documento.",
      }],
    }],
  }, evidence), null);

  assert.deepEqual(verifyGeneratedAnswer({
    insufficient: true,
    claims: [],
  }, evidence), []);
});
