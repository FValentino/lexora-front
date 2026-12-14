import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getModelById, getModelTemplate, replaceModelTemplate } from "@/backend/domain/models/services/models.service";
import { canWrite } from "@/backend/shared/authorization/authorization.service";
import {
  deleteStoredObject,
  readStoredObject,
  storeStoredObject,
} from "@/backend/features/documents/storage.service";
import { readTemplateUpload } from "@/backend/features/templates/template-upload";
import { MAX_TEMPLATE_FILE_SIZE } from "@/constants/templateFiles";
import { apiError, requireApiPrincipal } from "../../../_api-http";
import { errorResponse } from "../../../auth/_auth-http";

type Context = {
  params: Promise<{ modelId: string }>;
};

const templateMetadataSchema = z.object({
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

function modelError(error: unknown): NextResponse | null {
  if (!(error instanceof Error)) return null;
  if (error.message === "MODEL_NOT_FOUND") {
    return errorResponse(404, "MODEL_NOT_FOUND", "Trámite no encontrado.");
  }
  if (error.message === "MODEL_TEMPLATE_NOT_FOUND") {
    return errorResponse(404, "MODEL_TEMPLATE_NOT_FOUND", "Este trámite todavía no tiene una plantilla.");
  }
  if (error.message === "MODEL_TEMPLATE_NOT_SUPPORTED") {
    return errorResponse(400, error.message, "Solo se puede cargar una plantilla en un trámite.");
  }
  if (error.message === "MODEL_SLUG_ALREADY_EXISTS") {
    return errorResponse(409, error.message, "Ya existe una base con ese título.");
  }
  if (error.message === "MODEL_REFERENCE_NOT_FOUND") {
    return errorResponse(422, error.message, "La categoría o jurisdicción indicada no existe.");
  }
  if (error.message === "STORED_OBJECT_TOO_LARGE") {
    return errorResponse(413, error.message, "La plantilla supera el tamaño permitido.");
  }
  return null;
}

export async function GET(request: NextRequest, { params }: Context): Promise<NextResponse> {
  const auth = await requireApiPrincipal(request);
  if (!auth.ok) return auth.response;

  const { modelId } = await params;
  if (!z.uuid().safeParse(modelId).success) {
    return errorResponse(404, "MODEL_NOT_FOUND", "Trámite no encontrado.");
  }

  try {
    const template = await getModelTemplate(
      modelId,
      auth.principal.userId,
      auth.principal.isPlatformAdmin,
    );
    const bytes = await readStoredObject({
      documentId: template.templateFileId,
      storageKey: template.templateStorageKey,
      maxBytes: MAX_TEMPLATE_FILE_SIZE,
    });
    return new NextResponse(new Uint8Array(bytes), {
      headers: {
        "Content-Type": template.templateContentType,
        "Content-Length": String(bytes.byteLength),
        "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(template.templateFileName)}`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    return modelError(error) ?? apiError(error, "No se pudo descargar la plantilla");
  }
}

export async function PUT(request: NextRequest, { params }: Context): Promise<NextResponse> {
  const auth = await requireApiPrincipal(request);
  if (!auth.ok) return auth.response;

  const { modelId } = await params;
  if (!z.uuid().safeParse(modelId).success) {
    return errorResponse(404, "MODEL_NOT_FOUND", "Trámite no encontrado.");
  }

  try {
    const model = await getModelById(
      modelId,
      auth.principal.userId,
      auth.principal.isPlatformAdmin,
    );
    if (!canWrite(auth.principal, { visibility: model.visibility, ownerId: model.createdBy })) {
      return errorResponse(403, "MODEL_FORBIDDEN", "No tenés permiso para cambiar esta plantilla.");
    }
    if (model.libraryKind !== "tramite") {
      return errorResponse(400, "MODEL_TEMPLATE_NOT_SUPPORTED", "Solo se puede cargar una plantilla en un trámite.");
    }

    const uploaded = await readTemplateUpload(request);
    if (!uploaded.ok) {
      return errorResponse(uploaded.error.status, uploaded.error.code, uploaded.error.message);
    }
    const formData = uploaded.upload.formData;
    const parsedMetadata = templateMetadataSchema.safeParse({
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
    if (!parsedMetadata.success) {
      return errorResponse(422, "VALIDATION_ERROR", "Revisá los datos del trámite.", parsedMetadata.error.issues);
    }

    const templateFileId = randomUUID();
    const templateStorageKey = `library/templates/${modelId}/${templateFileId}`;
    let stored = false;
    let updated = false;

    try {
      await storeStoredObject({
        documentId: templateFileId,
        storageKey: templateStorageKey,
        contentType: uploaded.upload.parsed.contentType,
        body: uploaded.upload.bytes,
      });
      stored = true;

      const previous = await replaceModelTemplate({
        modelId,
        userId: auth.principal.userId,
        isPlatformAdmin: auth.principal.isPlatformAdmin,
        contentMd: uploaded.upload.parsed.text,
        template: {
          templateFileId,
          templateStorageKey,
          templateFileName: uploaded.upload.fileName,
          templateContentType: uploaded.upload.parsed.contentType,
          templateSizeBytes: uploaded.upload.bytes.byteLength,
        },
        modelData: parsedMetadata.data,
      });
      updated = true;

      if (previous.templateFileId && previous.templateStorageKey) {
        await deleteStoredObject(previous.templateStorageKey, previous.templateFileId);
      }
      return NextResponse.json({ templateFileName: uploaded.upload.fileName });
    } catch (error) {
      if (stored && !updated) {
        try {
          await deleteStoredObject(templateStorageKey, templateFileId);
        } catch (cleanupError) {
          console.error("Could not remove an uncommitted replacement template", cleanupError);
        }
      }
      return modelError(error) ?? apiError(error, "No se pudo reemplazar la plantilla");
    }
  } catch (error) {
    return modelError(error) ?? apiError(error, "No se pudo actualizar la plantilla");
  }
}
