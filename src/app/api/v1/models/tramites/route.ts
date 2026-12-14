import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createModel } from "@/backend/domain/models/services/models.service";
import { storeStoredObject, deleteStoredObject } from "@/backend/features/documents/storage.service";
import { readTemplateUpload } from "@/backend/features/templates/template-upload";
import { apiError, requireApiPrincipal } from "../../_api-http";
import { errorResponse } from "../../auth/_auth-http";

const createTemplateSchema = z.object({
  title: z.string().trim().min(1).max(200),
  slug: z.string().trim().min(1).max(220),
  summary: z.string().trim().min(1),
  purpose: z.string().trim().min(1),
  whenToUse: z.string().nullable(),
  limitations: z.string().nullable(),
  requirements: z.string().nullable(),
  documentation: z.string().nullable(),
  visibility: z.enum(["institution", "private"]),
  categoryId: z.union([z.uuid(), z.literal("")]).transform((value) => value || null),
  jurisdictionId: z.union([z.uuid(), z.literal("")]).transform((value) => value || null),
});

function readField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const auth = await requireApiPrincipal(request);
  if (!auth.ok) return auth.response;

  const uploaded = await readTemplateUpload(request);
  if (!uploaded.ok) {
    return errorResponse(uploaded.error.status, uploaded.error.code, uploaded.error.message);
  }

  const formData = uploaded.upload.formData;
  const parsed = createTemplateSchema.safeParse({
    title: readField(formData, "title"),
    slug: readField(formData, "slug"),
    summary: readField(formData, "summary"),
    purpose: readField(formData, "purpose"),
    whenToUse: readField(formData, "whenToUse") || null,
    limitations: readField(formData, "limitations") || null,
    requirements: readField(formData, "requirements") || null,
    documentation: readField(formData, "documentation") || null,
    visibility: readField(formData, "visibility"),
    categoryId: readField(formData, "categoryId"),
    jurisdictionId: readField(formData, "jurisdictionId"),
  });
  if (!parsed.success) {
    return errorResponse(422, "VALIDATION_ERROR", "Revisá los datos del trámite.", parsed.error.issues);
  }

  const modelId = randomUUID();
  const templateFileId = randomUUID();
  const templateStorageKey = `library/templates/${modelId}/${templateFileId}`;
  let stored = false;
  let created = false;

  try {
    await storeStoredObject({
      documentId: templateFileId,
      storageKey: templateStorageKey,
      contentType: uploaded.upload.parsed.contentType,
      body: uploaded.upload.bytes,
    });
    stored = true;

    const model = await createModel(
      {
        id: modelId,
        ...parsed.data,
        contentMd: uploaded.upload.parsed.text,
        libraryKind: "tramite",
        templateFileId,
        templateStorageKey,
        templateFileName: uploaded.upload.fileName,
        templateContentType: uploaded.upload.parsed.contentType,
        templateSizeBytes: uploaded.upload.bytes.byteLength,
      },
      auth.principal.userId,
    );
    created = true;

    return NextResponse.json({ id: model.id, libraryKind: model.libraryKind }, { status: 201 });
  } catch (error) {
    if (stored && !created) {
      try {
        await deleteStoredObject(templateStorageKey, templateFileId);
      } catch (cleanupError) {
        console.error("Could not remove an uncommitted template object", cleanupError);
      }
    }

    if (error instanceof Error && error.message === "MODEL_SLUG_ALREADY_EXISTS") {
      return errorResponse(409, error.message, "Ya existe una base con ese título.");
    }
    if (error instanceof Error && error.message === "MODEL_REFERENCE_NOT_FOUND") {
      return errorResponse(422, error.message, "La categoría o jurisdicción indicada no existe.");
    }
    return apiError(error, "No se pudo crear la base de trámite");
  }
}
