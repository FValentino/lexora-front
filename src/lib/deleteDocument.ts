import { apiErrorMessage } from "@/lib/apiErrorMessage";

export class DeleteError extends Error {}

export async function deleteDocument(documentId: string): Promise<void> {
  const response = await fetch(`/api/v1/documents/${documentId}`, {
    method: "DELETE",
    credentials: "include",
  });

  if (!response.ok) {
    throw new DeleteError(
      apiErrorMessage(response.status, "No se pudo eliminar el documento. Intentá de nuevo.", {
        403: "No tenés permiso para eliminar este documento.",
        404: "El documento ya no existe o no tenés acceso.",
      }),
    );
  }
}