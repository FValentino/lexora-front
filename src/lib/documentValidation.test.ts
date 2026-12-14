import assert from "node:assert/strict";
import test from "node:test";
import { MAX_DOCUMENT_SIZE, MAX_FILE_NAME_LENGTH } from "@/constants/documents";
import { validateDocumentFile } from "./documentValidation";

test("accepts a non-empty PDF within the configured size", () => {
  const file = new File(["%PDF"], "contrato.pdf", { type: "application/pdf" });

  assert.equal(validateDocumentFile(file), null);
});

test("rejects non-PDF files before upload", () => {
  const file = new File(["hello"], "notas.txt", { type: "text/plain" });

  assert.match(validateDocumentFile(file) ?? "", /no es un PDF/);
});

test("rejects empty files before upload", () => {
  const file = new File([], "vacio.pdf", { type: "application/pdf" });

  assert.match(validateDocumentFile(file) ?? "", /está vacío/);
});

test("rejects PDFs larger than the configured maximum", () => {
  const file = {
    name: "grande.pdf",
    type: "application/pdf",
    size: MAX_DOCUMENT_SIZE + 1,
  } as File;

  assert.match(validateDocumentFile(file) ?? "", /supera el máximo/);
});

test("rejects file names longer than the backend limit", () => {
  const file = {
    name: `${"a".repeat(MAX_FILE_NAME_LENGTH)}.pdf`,
    type: "application/pdf",
    size: 10,
  } as File;

  assert.match(validateDocumentFile(file) ?? "", /nombre del archivo es muy largo/);
});
