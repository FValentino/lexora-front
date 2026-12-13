import type { ModelInput } from "@/types/model";

export type ModelFieldErrors = Partial<Record<keyof ModelInput, string>>;

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function validateModel(data: ModelInput): ModelFieldErrors {
  const errors: ModelFieldErrors = {};

  if (!data.title) {
    errors.title = "Ingresá un título.";
  } else if (data.title.length > 200) {
    errors.title = "El título puede tener hasta 200 caracteres.";
  }

  if (!data.slug) {
    errors.slug = "Ingresá un slug.";
  } else if (data.slug.length > 220) {
    errors.slug = "El slug puede tener hasta 220 caracteres.";
  } else if (!SLUG_PATTERN.test(data.slug)) {
    errors.slug = "Usá solo minúsculas, números y guiones, sin espacios ni acentos (por ejemplo: carta-documento).";
  }

  if (!data.summary) {
    errors.summary = "Escribí un resumen.";
  }

  if (!data.purpose) {
    errors.purpose = "Contá para qué sirve el modelo.";
  }

  if (!data.contentMd) {
    errors.contentMd = "Escribí el contenido del modelo.";
  }

  return errors;
}