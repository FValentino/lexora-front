import { MAX_TEMPLATE_FILE_SIZE } from "@/constants/templateFiles";
import { parseTemplateFile, type ParsedTemplate } from "./template-file";

export type TemplateUpload = {
  fileName: string;
  bytes: Buffer;
  parsed: ParsedTemplate;
  formData: FormData;
};

export type TemplateUploadError = {
  status: 400 | 413 | 422;
  code: string;
  message: string;
};

export type TemplateUploadResult =
  | { ok: true; upload: TemplateUpload }
  | { ok: false; error: TemplateUploadError };

async function readMultipartBody(
  request: Request,
): Promise<{ bytes: Buffer; tooLarge: false } | { bytes: null; tooLarge: true }> {
  const reader = request.body?.getReader();
  if (!reader) return { bytes: Buffer.alloc(0), tooLarge: false };

  const chunks: Uint8Array[] = [];
  let total = 0;
  const maxBytes = MAX_TEMPLATE_FILE_SIZE + 256_000;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      return { bytes: null, tooLarge: true };
    }
    chunks.push(value);
  }

  return { bytes: Buffer.concat(chunks), tooLarge: false };
}

export async function readTemplateUpload(request: Request): Promise<TemplateUploadResult> {
  const contentLength = request.headers.get("content-length");
  if (contentLength && Number(contentLength) > MAX_TEMPLATE_FILE_SIZE + 256_000) {
    return {
      ok: false,
      error: {
        status: 413,
        code: "TEMPLATE_FILE_TOO_LARGE",
        message: "La plantilla supera el máximo de 10 MB.",
      },
    };
  }

  const boundedBody = await readMultipartBody(request);
  if (boundedBody.tooLarge) {
    return {
      ok: false,
      error: {
        status: 413,
        code: "TEMPLATE_FILE_TOO_LARGE",
        message: "La plantilla supera el máximo de 10 MB.",
      },
    };
  }

  let formData: FormData;
  try {
    const body = new ArrayBuffer(boundedBody.bytes.byteLength);
    new Uint8Array(body).set(boundedBody.bytes);
    const bodyRequest = new Request(request.url, {
      method: "POST",
      headers: request.headers,
      body,
    });
    formData = await bodyRequest.formData();
  } catch {
    return {
      ok: false,
      error: {
        status: 400,
        code: "INVALID_MULTIPART_BODY",
        message: "No se pudo leer el archivo de la plantilla.",
      },
    };
  }

  const formValue = formData.get("templateFile");
  if (!(formValue instanceof File)) {
    return {
      ok: false,
      error: {
        status: 422,
        code: "TEMPLATE_FILE_REQUIRED",
        message: "Seleccioná una plantilla DOCX, PDF con texto o TXT.",
      },
    };
  }
  if (formValue.size > MAX_TEMPLATE_FILE_SIZE) {
    return {
      ok: false,
      error: {
        status: 413,
        code: "TEMPLATE_FILE_TOO_LARGE",
        message: "La plantilla supera el máximo de 10 MB.",
      },
    };
  }

  const fileName = formValue.name.replaceAll("\\", "/").split("/").pop()?.trim() ?? "";
  const bytes = Buffer.from(await formValue.arrayBuffer());
  if (bytes.byteLength !== formValue.size) {
    return {
      ok: false,
      error: {
        status: 422,
        code: "TEMPLATE_FILE_SIZE_INVALID",
        message: "El archivo recibido está incompleto.",
      },
    };
  }

  try {
    const parsed = await parseTemplateFile(fileName, bytes);
    return { ok: true, upload: { fileName, bytes, parsed, formData } };
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("TEMPLATE_")) {
      const placeholdersMissing = error.message === "TEMPLATE_PLACEHOLDERS_REQUIRED";
      const emptyText = error.message === "TEMPLATE_TEXT_EMPTY";
      const tooLong = error.message === "TEMPLATE_TEXT_TOO_LONG";
      const tooManyPages = error.message === "TEMPLATE_TOO_MANY_PAGES";
      const encodingInvalid = error.message === "TEMPLATE_TEXT_ENCODING_INVALID";
      const sizeInvalid = error.message === "TEMPLATE_FILE_SIZE_INVALID";
      const nameInvalid = error.message === "TEMPLATE_FILE_NAME_INVALID";
      const unsupported = error.message === "TEMPLATE_FILE_TYPE_UNSUPPORTED";
      const status = sizeInvalid ? 413 : 422;
      const message = placeholdersMissing
        ? "La plantilla debe incluir al menos un marcador como {{NOMBRE_CLIENTE}}."
        : emptyText
          ? "No se encontró texto seleccionable en el archivo."
          : tooManyPages
            ? "El PDF de la plantilla no puede superar las 100 páginas."
          : tooLong
            ? "El texto extraído supera el máximo permitido."
            : encodingInvalid
              ? "El TXT debe estar codificado en UTF-8."
              : nameInvalid
                ? "El nombre del archivo no es válido."
                : unsupported
                  ? "Solo se aceptan archivos DOCX, PDF con texto seleccionable o TXT."
                  : "El archivo no tiene un formato válido.";

      return {
        ok: false,
        error: { status, code: error.message, message },
      };
    }

    throw error;
  }
}
