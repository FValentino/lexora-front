import { createHmac, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { DOCUMENT_URL_LIFETIME_SECONDS, MAX_DOCUMENT_SIZE } from "@/constants/documents";
import { env } from "@/backend/shared/config/env";

type LocalStorageToken = {
  documentId: string;
  operation: "upload" | "download";
  expiresAt: number;
  contentType?: string;
  sizeBytes?: number;
};

type UploadReference = {
  uploadUrl: string;
  storageKey: string;
  expiresAt: string;
  headers: Record<string, string>;
};

type DownloadReference = {
  downloadUrl: string;
  expiresAt: string;
};

let client: S3Client | null = null;

function storageDriver(): "local" | "r2" {
  if (env.STORAGE_DRIVER === "local" || env.STORAGE_DRIVER === "r2") {
    return env.STORAGE_DRIVER;
  }

  throw new Error("STORAGE_DRIVER debe ser local o r2");
}

function required(value: string | undefined, name: string): string {
  if (!value) throw new Error(`Falta configurar la variable de entorno ${name}`);
  return value;
}

function getR2Client(): { client: S3Client; bucket: string } {
  const accountId = required(env.R2_ACCOUNT_ID, "R2_ACCOUNT_ID");
  const bucket = required(env.R2_BUCKET, "R2_BUCKET");
  const accessKeyId = required(env.R2_ACCESS_KEY_ID, "R2_ACCESS_KEY_ID");
  const secretAccessKey = required(env.R2_SECRET_ACCESS_KEY, "R2_SECRET_ACCESS_KEY");

  client ??= new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    forcePathStyle: true,
    credentials: { accessKeyId, secretAccessKey },
  });

  return { client, bucket };
}

function localRoot(): string {
  return resolve(process.cwd(), env.LOCAL_STORAGE_PATH);
}

function localFilePath(documentId: string): string {
  return resolve(localRoot(), documentId);
}

function createToken(payload: LocalStorageToken): string {
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = createHmac("sha256", env.JWT_SECRET).update(encoded).digest("base64url");
  return `${encoded}.${signature}`;
}

export function verifyLocalStorageToken(
  token: string | null,
  documentId: string,
  operation: LocalStorageToken["operation"],
): LocalStorageToken | null {
  if (!token) return null;

  const [encoded, signature, extra] = token.split(".");
  if (!encoded || !signature || extra !== undefined) return null;

  const expected = createHmac("sha256", env.JWT_SECRET).update(encoded).digest();
  let actual: Buffer;

  try {
    actual = Buffer.from(signature, "base64url");
  } catch {
    return null;
  }

  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;

  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as LocalStorageToken;
    if (
      payload.documentId !== documentId ||
      payload.operation !== operation ||
      !Number.isInteger(payload.expiresAt) ||
      payload.expiresAt <= Math.floor(Date.now() / 1000)
    ) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export async function createUploadReference(params: {
  documentId: string;
  storageKey: string;
  contentType: string;
  sizeBytes: number;
  requestUrl: string;
  localStoragePath?: string;
}): Promise<UploadReference> {
  const expiresAt = new Date(Date.now() + DOCUMENT_URL_LIFETIME_SECONDS * 1000);
  const headers = { "Content-Type": params.contentType };

  if (storageDriver() === "local") {
    const token = createToken({
      documentId: params.documentId,
      operation: "upload",
      expiresAt: Math.floor(expiresAt.getTime() / 1000),
      contentType: params.contentType,
      sizeBytes: params.sizeBytes,
    });
    const uploadUrl = new URL(
      params.localStoragePath ?? `/api/v1/storage/${params.documentId}`,
      params.requestUrl,
    );
    uploadUrl.searchParams.set("token", token);

    return { uploadUrl: uploadUrl.toString(), storageKey: params.storageKey, expiresAt: expiresAt.toISOString(), headers };
  }

  const { client: s3, bucket } = getR2Client();
  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: params.storageKey,
    ContentType: params.contentType,
  });
  const uploadUrl = await getSignedUrl(s3, command, { expiresIn: DOCUMENT_URL_LIFETIME_SECONDS });

  return { uploadUrl, storageKey: params.storageKey, expiresAt: expiresAt.toISOString(), headers };
}

export async function createDownloadReference(params: {
  documentId: string;
  storageKey: string;
  fileName: string;
  contentType: string;
  requestUrl: string;
  localStoragePath?: string;
}): Promise<DownloadReference> {
  const expiresAt = new Date(Date.now() + DOCUMENT_URL_LIFETIME_SECONDS * 1000);

  if (storageDriver() === "local") {
    const token = createToken({
      documentId: params.documentId,
      operation: "download",
      expiresAt: Math.floor(expiresAt.getTime() / 1000),
    });
    const downloadUrl = new URL(
      params.localStoragePath ?? `/api/v1/storage/${params.documentId}`,
      params.requestUrl,
    );
    downloadUrl.searchParams.set("token", token);

    return { downloadUrl: downloadUrl.toString(), expiresAt: expiresAt.toISOString() };
  }

  const { client: s3, bucket } = getR2Client();
  const encodedFileName = encodeURIComponent(params.fileName);
  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: params.storageKey,
    ResponseContentType: params.contentType,
    ResponseContentDisposition: `attachment; filename*=UTF-8''${encodedFileName}`,
  });
  const downloadUrl = await getSignedUrl(s3, command, { expiresIn: DOCUMENT_URL_LIFETIME_SECONDS });

  return { downloadUrl, expiresAt: expiresAt.toISOString() };
}

export async function storeLocalUpload(params: {
  documentId: string;
  token: string | null;
  contentType: string | null;
  body: Uint8Array;
}): Promise<"stored" | "invalid" | "missing"> {
  const payload = verifyLocalStorageToken(params.token, params.documentId, "upload");
  if (!payload || !payload.contentType || !payload.sizeBytes) return "invalid";
  if (params.contentType !== payload.contentType) return "invalid";

  const bytes = Buffer.from(params.body);
  if (
    bytes.length < 1 ||
    bytes.length > MAX_DOCUMENT_SIZE ||
    bytes.length !== payload.sizeBytes
  ) {
    return "invalid";
  }

  await mkdir(localRoot(), { recursive: true });
  await writeFile(localFilePath(params.documentId), bytes, { flag: "wx" }).catch(async (error: unknown) => {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "EEXIST") {
      await writeFile(localFilePath(params.documentId), bytes);
      return;
    }
    throw error;
  });

  return "stored";
}

export async function readLocalDownload(params: {
  documentId: string;
  token: string | null;
}): Promise<Buffer | null> {
  if (!verifyLocalStorageToken(params.token, params.documentId, "download")) return null;

  try {
    return await readFile(localFilePath(params.documentId));
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT") {
      return null;
    }
    throw error;
  }
}

export async function readStoredObject(params: {
  documentId: string;
  storageKey: string;
  maxBytes: number;
}): Promise<Buffer> {
  if (storageDriver() === "local") {
    const filePath = localFilePath(params.documentId);
    const fileStats = await stat(filePath);
    if (fileStats.size > params.maxBytes) {
      throw new Error("STORED_OBJECT_TOO_LARGE");
    }
    const file = await readFile(filePath);
    if (file.byteLength > params.maxBytes) {
      throw new Error("STORED_OBJECT_TOO_LARGE");
    }
    return file;
  }

  const { client: s3, bucket } = getR2Client();
  const response = await s3.send(
    new GetObjectCommand({ Bucket: bucket, Key: params.storageKey }),
  );
  if (!response.Body) {
    throw new Error("STORED_OBJECT_EMPTY");
  }
  if (response.ContentLength !== undefined && response.ContentLength > params.maxBytes) {
    throw new Error("STORED_OBJECT_TOO_LARGE");
  }

  const bytes = await response.Body.transformToByteArray();
  if (bytes.byteLength > params.maxBytes) {
    throw new Error("STORED_OBJECT_TOO_LARGE");
  }
  return Buffer.from(bytes);
}

export async function storeStoredObject(params: {
  documentId: string;
  storageKey: string;
  contentType: string;
  body: Uint8Array;
}): Promise<void> {
  const bytes = Buffer.from(params.body);
  if (bytes.length < 1 || bytes.length > MAX_DOCUMENT_SIZE) {
    throw new Error("STORED_OBJECT_SIZE_INVALID");
  }

  if (storageDriver() === "local") {
    await mkdir(localRoot(), { recursive: true });
    await writeFile(localFilePath(params.documentId), bytes, { flag: "wx" });
    return;
  }

  const { client: s3, bucket } = getR2Client();
  await s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: params.storageKey,
      Body: bytes,
      ContentType: params.contentType,
    }),
  );
}

export async function storedObjectMatches(
  storageKey: string,
  documentId: string,
  expectedSize: number,
): Promise<boolean> {
  if (storageDriver() === "local") {
    try {
      const file = await stat(localFilePath(documentId));
      return file.isFile() && file.size === expectedSize;
    } catch (error) {
      if (typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT") {
        return false;
      }
      throw error;
    }
  }

  const { client: s3, bucket } = getR2Client();
  try {
    const object = await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: storageKey }));
    return object.ContentLength === expectedSize;
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "$metadata" in error &&
      typeof error.$metadata === "object" &&
      error.$metadata !== null &&
      "httpStatusCode" in error.$metadata &&
      error.$metadata.httpStatusCode === 404
    ) {
      return false;
    }
    throw error;
  }
}

export async function deleteStoredObject(storageKey: string, documentId: string): Promise<void> {
  if (storageDriver() === "local") {
    await rm(localFilePath(documentId), { force: true });
    return;
  }

  const { client: s3, bucket } = getR2Client();
  await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: storageKey }));
}

export function isLocalStorageEnabled(): boolean {
  return storageDriver() === "local";
}
