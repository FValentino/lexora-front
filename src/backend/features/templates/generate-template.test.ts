import assert from "node:assert/strict";
import { test } from "node:test";
import { Document, Packer, Paragraph } from "docx";
import mammoth from "mammoth";
import { generateFilledTemplate } from "./generate-template";

async function createDocx(text: string): Promise<Buffer> {
  return Packer.toBuffer(new Document({
    sections: [{ children: [new Paragraph(text)] }],
  }));
}

test("fills a DOCX template while preserving unanswered markers and escaping text", async () => {
  const templateBytes = await createDocx("Acuerdo con {{ CLIENTE }} y {{PRECIO}}.");
  const generated = await generateFilledTemplate({
    templateBytes,
    templateContentType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    templateText: "Acuerdo con {{ CLIENTE }} y {{PRECIO}}.",
    title: "Acuerdo",
    values: { CLIENTE: "Ana <Perez> & Co" },
  });
  const extracted = await mammoth.extractRawText({ buffer: generated });

  assert.match(extracted.value, /Ana <Perez> & Co/);
  assert.match(extracted.value, /\{\{PRECIO\}\}/);
});

test("creates a DOCX from text and replaces only supplied markers", async () => {
  const generated = await generateFilledTemplate({
    templateBytes: Buffer.from("Acuerdo con {{CLIENTE}} por {{PRECIO}}.", "utf8"),
    templateContentType: "text/plain",
    templateText: "Acuerdo con {{CLIENTE}} por {{PRECIO}}.",
    title: "Acuerdo",
    values: { CLIENTE: "Ana" },
  });
  const extracted = await mammoth.extractRawText({ buffer: generated });

  assert.match(extracted.value, /Acuerdo con Ana por \{\{PRECIO\}\}/);
});
