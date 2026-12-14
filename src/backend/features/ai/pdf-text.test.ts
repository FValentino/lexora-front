import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { extractPdfPages } from "./pdf-text";

function createTextPdf(text: string): Buffer {
  const stream = `BT /F1 18 Tf 72 720 Td (${text}) Tj ET`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>",
    `<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (const [index, object] of objects.entries()) {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  }

  const crossReferenceOffset = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${offsets.length}\n0000000000 65535 f \n`;
  pdf += offsets.slice(1).map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`).join("");
  pdf += `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${crossReferenceOffset}\n%%EOF`;
  return Buffer.from(pdf);
}

test("extracts selectable PDF text with its page number", async () => {
  const pages = await extractPdfPages(createTextPdf("Lexora texto seleccionable"));

  assert.deepEqual(pages, [{ pageNumber: 1, text: "Lexora texto seleccionable" }]);
});

test("rejects PDFs that exceed the configured page limit", async () => {
  await assert.rejects(
    extractPdfPages(createTextPdf("Lexora texto seleccionable"), 0),
    /PDF_TOO_MANY_PAGES/,
  );
});

test("demo PDFs contain selectable synthetic source and case text", async () => {
  const sourcePdf = await readFile(
    new URL("../../shared/fixtures/demo-source.pdf", import.meta.url),
  );
  const casePdf = await readFile(
    new URL("../../shared/fixtures/demo-case-document.pdf", import.meta.url),
  );
  const [sourcePages, casePages] = await Promise.all([
    extractPdfPages(sourcePdf),
    extractPdfPages(casePdf),
  ]);

  assert.match(sourcePages[0]?.text ?? "", /respuesta se emite dentro de cinco dias habiles/);
  assert.match(casePages[0]?.text ?? "", /Todas las partes, fechas y circunstancias son ficticias/);
});
