import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { Document, Packer, Paragraph } from "docx";
import {
  extractTemplatePlaceholders,
  parseTemplateFile,
} from "./template-file";

test("extracts unique uppercase template placeholders", () => {
  assert.deepEqual(
    extractTemplatePlaceholders("{{CLIENTE}} y {{ PRECIO }}; nuevamente {{CLIENTE}}"),
    ["CLIENTE", "PRECIO"],
  );
  assert.deepEqual(extractTemplatePlaceholders("{{cliente}}"), []);
});

test("extracts template text and placeholders from DOCX", async () => {
  const buffer = await Packer.toBuffer(
    new Document({
      sections: [{
        children: [new Paragraph("Acuerdo entre {{CLIENTE}} por {{PRECIO}}.")],
      }],
    }),
  );

  const parsed = await parseTemplateFile("acuerdo.docx", buffer);
  assert.equal(parsed.contentType, "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
  assert.match(parsed.text, /Acuerdo entre \{\{CLIENTE\}\} por \{\{PRECIO\}\}/);
  assert.deepEqual(parsed.placeholders, ["CLIENTE", "PRECIO"]);
});

test("extracts template text and placeholders from text files", async () => {
  const parsed = await parseTemplateFile(
    "acuerdo.txt",
    Buffer.from("Acuerdo para {{CLIENTE}} por {{PRECIO}}.", "utf8"),
  );

  assert.equal(parsed.contentType, "text/plain");
  assert.deepEqual(parsed.placeholders, ["CLIENTE", "PRECIO"]);
});

test("rejects template files without fields and unsupported formats", async () => {
  const sourcePdf = await readFile(
    new URL("../../shared/fixtures/demo-source.pdf", import.meta.url),
  );

  await assert.rejects(
    parseTemplateFile("source.pdf", sourcePdf),
    /TEMPLATE_PLACEHOLDERS_REQUIRED/,
  );
  await assert.rejects(
    parseTemplateFile("old-word.doc", Buffer.from("content")),
    /TEMPLATE_FILE_TYPE_UNSUPPORTED/,
  );
});
