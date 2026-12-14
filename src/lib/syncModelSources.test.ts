import test from "node:test";
import assert from "node:assert/strict";
import { syncModelSources } from "./syncModelSources";
import type { Source } from "@/types/source";

const source: Source = {
  id: "source-id",
  type: "legislacion",
  title: "Código de prueba",
  issuer: null,
  url: null,
  fileName: null,
  contentType: null,
  sizeBytes: null,
  status: "disponible",
  jurisdictionId: null,
  publishedAt: null,
  notes: null,
  visibility: "institution",
  createdAt: "2026-01-01T00:00:00.000Z",
};

test("replaces model sources with one authenticated request", async (context) => {
  const originalFetch = globalThis.fetch;
  let requestUrl = "";
  let requestInit: RequestInit | undefined;

  context.after(() => {
    globalThis.fetch = originalFetch;
  });

  globalThis.fetch = async (input, init) => {
    requestUrl = String(input);
    requestInit = init;
    return new Response(null, { status: 204 });
  };

  const saved = await syncModelSources("model-id", [source]);

  assert.equal(saved, true);
  assert.equal(requestUrl, "/api/v1/models/model-id/sources");
  assert.equal(requestInit?.method, "PATCH");
  assert.equal(requestInit?.credentials, "include");
  assert.deepEqual(JSON.parse(String(requestInit?.body)), { sourceIds: ["source-id"] });
});

test("reports a failed source synchronization", async (context) => {
  const originalFetch = globalThis.fetch;

  context.after(() => {
    globalThis.fetch = originalFetch;
  });

  globalThis.fetch = async () => new Response(null, { status: 500 });

  assert.equal(await syncModelSources("model-id", []), false);
});
