import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { after, test } from "node:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

process.env.DATABASE_URL = "postgresql://test:test@localhost:5432/test";
process.env.JWT_SECRET = "test-storage-signing-secret";
process.env.STORAGE_DRIVER = "local";
const storagePath = await mkdtemp(join(tmpdir(), "lexora-document-storage-"));
process.env.LOCAL_STORAGE_PATH = storagePath;

const storage = await import("./storage.service");

after(async () => {
  await rm(storagePath, { recursive: true, force: true });
});

test("local presigned upload is bound to the document and operation", async () => {
  const documentId = "22f7d96c-84ad-46c5-9a9d-f85036a43cb8";
  const reference = await storage.createUploadReference({
    documentId,
    storageKey: `cases/example/${documentId}`,
    contentType: "application/pdf",
    sizeBytes: 4,
    requestUrl: "http://localhost:3000/api/v1/documents/presign-upload",
  });
  const token = new URL(reference.uploadUrl).searchParams.get("token");

  assert.ok(storage.verifyLocalStorageToken(token, documentId, "upload"));
  assert.equal(storage.verifyLocalStorageToken(token, "4c54b43f-956c-4a04-9cb4-42a105f10cd6", "upload"), null);
  assert.equal(storage.verifyLocalStorageToken(token, documentId, "download"), null);
});

test("local references support an isolated storage route for shared sources", async () => {
  const sourceId = "22f7d96c-84ad-46c5-9a9d-f85036a43cb8";
  const upload = await storage.createUploadReference({
    documentId: sourceId,
    storageKey: `library/sources/${sourceId}`,
    contentType: "application/pdf",
    sizeBytes: 4,
    requestUrl: "http://localhost:3000/api/v1/sources/presign-upload",
    localStoragePath: `/api/v1/source-storage/${sourceId}`,
  });
  const download = await storage.createDownloadReference({
    documentId: sourceId,
    storageKey: `library/sources/${sourceId}`,
    fileName: "fuente.pdf",
    contentType: "application/pdf",
    requestUrl: "http://localhost:3000/api/v1/sources",
    localStoragePath: `/api/v1/source-storage/${sourceId}`,
  });

  assert.equal(new URL(upload.uploadUrl).pathname, `/api/v1/source-storage/${sourceId}`);
  assert.equal(new URL(download.downloadUrl).pathname, `/api/v1/source-storage/${sourceId}`);
});

test("local upload stores bytes and download URL retrieves them", async () => {
  const documentId = "5146ac5a-914a-4b79-b9bc-512e79e2403a";
  const contents = Buffer.from("%PDF");
  const upload = await storage.createUploadReference({
    documentId,
    storageKey: `cases/example/${documentId}`,
    contentType: "application/pdf",
    sizeBytes: contents.byteLength,
    requestUrl: "http://localhost:3000",
  });
  const uploadToken = new URL(upload.uploadUrl).searchParams.get("token");

  assert.equal(
    await storage.storeLocalUpload({
      documentId,
      token: uploadToken,
      contentType: "application/pdf",
      body: contents,
    }),
    "stored",
  );

  const download = await storage.createDownloadReference({
    documentId,
    storageKey: `cases/example/${documentId}`,
    fileName: "contrato.pdf",
    contentType: "application/pdf",
    requestUrl: "http://localhost:3000",
  });
  const downloadToken = new URL(download.downloadUrl).searchParams.get("token");
  const downloaded = await storage.readLocalDownload({ documentId, token: downloadToken });

  assert.deepEqual(downloaded, contents);
  assert.deepEqual(
    await storage.readStoredObject({
      documentId,
      storageKey: `cases/example/${documentId}`,
      maxBytes: contents.byteLength,
    }),
    contents,
  );
  await assert.rejects(
    storage.readStoredObject({
      documentId,
      storageKey: `cases/example/${documentId}`,
      maxBytes: contents.byteLength - 1,
    }),
    /STORED_OBJECT_TOO_LARGE/,
  );
});

test("expired local storage tokens are rejected", () => {
  const payload = Buffer.from(
    JSON.stringify({
      documentId: "5146ac5a-914a-4b79-b9bc-512e79e2403a",
      operation: "upload",
      expiresAt: Math.floor(Date.now() / 1000) - 1,
      contentType: "application/pdf",
      sizeBytes: 4,
    }),
  ).toString("base64url");
  const signature = createHmac("sha256", process.env.JWT_SECRET!).update(payload).digest("base64url");

  assert.equal(
    storage.verifyLocalStorageToken(
      `${payload}.${signature}`,
      "5146ac5a-914a-4b79-b9bc-512e79e2403a",
      "upload",
    ),
    null,
  );
});
