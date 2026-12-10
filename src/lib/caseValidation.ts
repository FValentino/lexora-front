import type { CaseInput } from "@/types/case";

export type CaseFieldErrors = Partial<Record<keyof CaseInput, string>>;

export function validateCase(data: CaseInput): CaseFieldErrors {
  const errors: CaseFieldErrors = {};

  if (!data.title) {
    errors.title = "Ingresá un título.";
  } else if (data.title.length > 200) {
    errors.title = "El título puede tener hasta 200 caracteres.";
  }

  return errors;
}