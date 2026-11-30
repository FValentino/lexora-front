import type { SourceInput } from "@/types/source";

export type SourceFieldErrors = Partial<Record<keyof SourceInput, string>>;

function isValidUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function validateSource(data: SourceInput): SourceFieldErrors {
  const errors: SourceFieldErrors = {};

  if (!data.title) {
    errors.title = "Ingresá un título.";
  } else if (data.title.length > 300) {
    errors.title = "El título puede tener hasta 300 caracteres.";
  }

  if (!data.type) {
    errors.type = "Elegí un tipo de fuente.";
  }

  if (data.issuer && data.issuer.length > 200) {
    errors.issuer = "El emisor puede tener hasta 200 caracteres.";
  }

  if (data.type === "link" && !data.url) {
    errors.url = "Para un link, ingresá la dirección web.";
  } else if (data.url && !isValidUrl(data.url)) {
    errors.url = "Ingresá una dirección completa, que empiece con http:// o https://.";
  }

  return errors;
}