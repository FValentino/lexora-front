export class DeleteError extends Error {}

const DELETE_ERRORS: Record<number, string> = {
  401: "Tu sesión venció. Volvé a iniciar sesión.",
  403: "No tenés permiso para eliminar este documento.",
  404: "El documento ya no existe o no tenés acceso.",
};

export async function deleteDocument(documentId: string): Promise<void> {
  const response = await fetch(`/api/v1/documents/${documentId}`, {
    method: "DELETE",
    credentials: "include",
  });

  if (!response.ok) {
    throw new DeleteError(DELETE_ERRORS[response.status] ?? "No se pudo eliminar el documento. Intentá de nuevo.");
  }
}