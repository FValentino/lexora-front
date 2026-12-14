import test from "node:test";
import assert from "node:assert/strict";
import JSZip from "jszip";
import { generateModelDocx, modelDocxFilename } from "./generateModelDocx";

test("exports Markdown formatting and model provenance to a valid DOCX package", async () => {
  const buffer = await generateModelDocx({
    title: "Modelo de prueba",
    status: "pendiente_revision",
    categoryName: "Derecho civil",
    jurisdictionName: "Nacional",
    sources: [
      {
        title: "Código Civil",
        issuer: "Congreso",
        url: "https://example.test/codigo",
      },
    ],
    contentMd: [
      "# Título principal",
      "",
      "## Nivel secundario",
      "",
      "Texto **importante** y *destacado*.",
      "",
      "- Primer elemento",
      "- Segundo elemento",
      "",
      "1. Paso inicial",
      "2. Paso siguiente",
    ].join("\n"),
  });

  const zip = await JSZip.loadAsync(buffer);
  const documentFile = zip.file("word/document.xml");
  const headerFile = zip.file("word/header1.xml");
  const footerFile = zip.file("word/footer1.xml");

  assert.ok(zip.file("[Content_Types].xml"));
  assert.ok(documentFile);
  assert.ok(headerFile);
  assert.ok(footerFile);

  const [document, header, footer] = await Promise.all([
    documentFile.async("string"),
    headerFile.async("string"),
    footerFile.async("string"),
  ]);

  assert.match(document, /Heading1/);
  assert.match(document, /Heading2/);
  assert.match(document, /w:b/);
  assert.match(document, /w:i/);
  assert.match(document, /w:numPr/);
  assert.match(document, /Procedencia/);
  assert.match(document, /Derecho civil/);
  assert.match(document, /Código Civil/);
  assert.match(header, /Modelo de prueba/);
  assert.match(footer, /Pendiente de revisión/);
});

test("generates filesystem-safe, recognizable DOCX filenames", () => {
  assert.equal(modelDocxFilename("Poder para juicio: acción ágil"), "poder-para-juicio-accion-agil.docx");
  assert.equal(modelDocxFilename(" -- "), "modelo.docx");
});
