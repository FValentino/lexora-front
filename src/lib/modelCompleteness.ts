import type { Model } from "@/types/model";
import type { Source } from "@/types/source";

// REGLAS PROVISORIAS (LX-067 pendiente de definición).
export function getMissingFields(model: Model, sources?: Source[]): string[] {
  const missing: string[] = [];

  if (!model.requirements?.trim()) missing.push("Requisitos");
  if (!model.documentation?.trim()) missing.push("Documentación");
  if (sources && sources.length === 0) missing.push("Fuentes");
  if (!model.categoryId) missing.push("Categoría");
  if (!model.jurisdictionId) missing.push("Jurisdicción");

  return missing;
}