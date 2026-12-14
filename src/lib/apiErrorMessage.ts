const COMMON_MESSAGES: Record<number, string> = {
  401: "Tu sesión venció. Volvé a iniciar sesión.",
  403: "No tenés permiso para realizar esta acción.",
  404: "El recurso ya no existe o no tenés acceso.",
  409: "La operación entra en conflicto con el estado actual. Actualizá la vista e intentá de nuevo.",
  413: "El archivo supera el tamaño máximo permitido.",
  422: "Los datos no son válidos. Revisalos e intentá de nuevo.",
};

export function apiErrorMessage(
  status: number,
  fallback: string,
  overrides: Partial<Record<number, string>> = {},
): string {
  return overrides[status] ?? COMMON_MESSAGES[status] ?? fallback;
}
