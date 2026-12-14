import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getModelById, getModelTemplate } from "@/backend/domain/models/services/models.service";
import { getCaseMembershipRole } from "@/backend/features/cases/services/case.service";
import { readStoredObject } from "@/backend/features/documents/storage.service";
import {
  filledTemplateFilename,
  generateFilledTemplate,
} from "@/backend/features/templates/generate-template";
import { extractTemplatePlaceholders } from "@/backend/features/templates/template-file";
import { MAX_TEMPLATE_FILE_SIZE } from "@/constants/templateFiles";
import { apiError, requireApiPrincipal } from "../../../../_api-http";
import { errorResponse, readJsonBody, validationError } from "../../../../auth/_auth-http";

type Context = {
  params: Promise<{ caseId: string }>;
};

const requestSchema = z.object({
  modelId: z.uuid(),
  values: z.record(z.string().regex(/^[A-Z][A-Z0-9_]{0,63}$/), z.string().max(5_000)),
});

export async function POST(request: NextRequest, { params }: Context): Promise<NextResponse> {
  const auth = await requireApiPrincipal(request);
  if (!auth.ok) return auth.response;

  const { caseId } = await params;
  if (!z.uuid().safeParse(caseId).success) {
    return errorResponse(404, "CASE_NOT_FOUND", "Caso no encontrado.");
  }
  const role = await getCaseMembershipRole(caseId, auth.principal.userId);
  if (!role) return errorResponse(404, "CASE_NOT_FOUND", "Caso no encontrado.");

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;
  const parsedRequest = requestSchema.safeParse(body.data);
  if (!parsedRequest.success) return validationError(parsedRequest.error);

  try {
    const model = await getModelById(
      parsedRequest.data.modelId,
      auth.principal.userId,
      auth.principal.isPlatformAdmin,
    );
    if (model.libraryKind !== "tramite") {
      return errorResponse(400, "MODEL_TEMPLATE_NOT_SUPPORTED", "Elegí un trámite de la Biblioteca.");
    }

    const placeholders = extractTemplatePlaceholders(model.contentMd);
    if (placeholders.length === 0) {
      return errorResponse(422, "TEMPLATE_PLACEHOLDERS_REQUIRED", "El trámite no tiene campos para completar.");
    }
    if (Object.keys(parsedRequest.data.values).some((key) => !placeholders.includes(key))) {
      return errorResponse(422, "TEMPLATE_FIELD_UNKNOWN", "Se recibieron campos que no pertenecen a la plantilla.");
    }

    const template = await getModelTemplate(
      model.id,
      auth.principal.userId,
      auth.principal.isPlatformAdmin,
    );
    const templateBytes = await readStoredObject({
      documentId: template.templateFileId,
      storageKey: template.templateStorageKey,
      maxBytes: MAX_TEMPLATE_FILE_SIZE,
    });
    const output = await generateFilledTemplate({
      templateBytes,
      templateContentType: template.templateContentType,
      templateText: model.contentMd,
      title: model.title,
      values: parsedRequest.data.values,
    });

    return new NextResponse(new Uint8Array(output), {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Length": String(output.byteLength),
        "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(filledTemplateFilename(model.title))}`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    if (error instanceof Error && error.message === "MODEL_NOT_FOUND") {
      return errorResponse(404, "MODEL_NOT_FOUND", "Trámite no encontrado.");
    }
    if (error instanceof Error && error.message === "MODEL_TEMPLATE_NOT_FOUND") {
      return errorResponse(422, error.message, "El trámite no tiene una plantilla disponible.");
    }
    if (error instanceof Error && error.message === "STORED_OBJECT_TOO_LARGE") {
      return errorResponse(413, "TEMPLATE_FILE_TOO_LARGE", "La plantilla supera el tamaño permitido.");
    }
    return apiError(error, "No se pudo generar el documento del trámite");
  }
}
