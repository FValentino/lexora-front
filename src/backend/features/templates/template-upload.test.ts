import assert from "node:assert/strict";
import { test } from "node:test";
import { MAX_TEMPLATE_FILE_SIZE } from "@/constants/templateFiles";
import { readTemplateUpload } from "./template-upload";

test("reads and validates a template from a bounded multipart request", async () => {
  const formData = new FormData();
  formData.set(
    "templateFile",
    new File(["Acuerdo para {{CLIENTE}}."], "acuerdo.txt", { type: "text/plain" }),
  );
  formData.set("title", "Acuerdo");
  const request = new Request("http://localhost/api/v1/models/tramites", {
    method: "POST",
    body: formData,
  });

  const result = await readTemplateUpload(request);

  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.upload.fileName, "acuerdo.txt");
  assert.deepEqual(result.upload.parsed.placeholders, ["CLIENTE"]);
  assert.equal(result.upload.formData.get("title"), "Acuerdo");
});

test("rejects oversized multipart bodies before parsing the form", async () => {
  const request = new Request("http://localhost/api/v1/models/tramites", {
    method: "POST",
    headers: {
      "Content-Type": "multipart/form-data; boundary=test",
      "Content-Length": String(MAX_TEMPLATE_FILE_SIZE + 256_001),
    },
    body: "ignored",
  });

  const result = await readTemplateUpload(request);

  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.equal(result.error.status, 413);
  assert.equal(result.error.code, "TEMPLATE_FILE_TOO_LARGE");
});

test("enforces the body limit when the request has no content-length header", async () => {
  const request = new Request("http://localhost/api/v1/models/tramites", {
    method: "POST",
    headers: { "Content-Type": "multipart/form-data; boundary=test" },
    body: new Uint8Array(MAX_TEMPLATE_FILE_SIZE + 256_001),
  });

  const result = await readTemplateUpload(request);

  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.equal(result.error.status, 413);
  assert.equal(result.error.code, "TEMPLATE_FILE_TOO_LARGE");
});
