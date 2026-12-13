# **Lexora — Contrato de API (OpenAPI 3.1)**

**Versión:** 1.0.0
**Fecha:** 22/10/2026
**Especificación:** OpenAPI 3.1.0
**Estado:** Congelado — cambios requieren acuerdo de los 4 integrantes
**Tarea asociada:** LX-012 (objetivo O1)

---

# **1. Qué es este documento**

Es el plano de comunicación entre el frontend y el backend. Define qué rutas existen, qué datos reciben y qué devuelven. **Ninguno de los dos lados inventa rutas nuevas sin actualizar este contrato primero.**

La especificación está en `docs/api/`. Este documento es la guía para leerla y usarla.

---

# **2. Cómo explorar y generar documentación**

La especificación se puede visualizar como documentación interactiva (Swagger UI / Redoc):

```bash
# Vista previa interactiva en el navegador
npx @redocly/cli preview-docs docs/api/openapi.yaml

# Validar que la especificación es correcta
npx @redocly/cli lint docs/api/openapi.yaml

# Generar un único archivo con todo resuelto (para herramientas)
npx @redocly/cli bundle docs/api/openapi.yaml -o docs/api/openapi.bundled.yaml
```

**Estado actual:** la especificación pasa la validación de Redocly sin errores. Bundle sin referencias externas sin resolver.

---

# **3. Estructura de archivos**

```
docs/api/
├── openapi.yaml          ← raíz: info, servers, seguridad, esquemas compartidos
├── auth.yaml             ← sesión y usuario actual
├── users.yaml            ← gestión de usuarios
├── jurisdictions.yaml    ← jurisdicciones
├── categories.yaml       ← categorías jerárquicas
├── models.yaml           ← modelos de escritos (biblioteca)
├── sources.yaml          ← fuentes jurídicas
├── export.yaml           ← descarga DOCX
├── cases.yaml            ← casos y membresía
├── documents.yaml        ← documentos y almacenamiento
├── ai.yaml               ← asistente de IA
└── admin.yaml            ← consultas administrativas
```

Un archivo por recurso. Cada integrante toca el archivo de su área sin generar conflictos con los demás.

---

# **4. Resumen de rutas**

| Área | Rutas | Operaciones |
| --- | --- | --- |
| **Auth** | 4 | iniciar sesión, cerrar sesión, usuario actual, cambiar contraseña |
| **Users** | 3 | listar, crear, ver, editar, activar/desactivar |
| **Jurisdictions** | 1 | listar |
| **Categories** | 2 | listar, crear, editar |
| **Models** | 6 | listar y buscar, crear, ver, editar, eliminar, visibilidad, revisión, fuentes |
| **Sources** | 2 | listar, crear, ver, editar, eliminar |
| **Export** | 1 | descargar DOCX |
| **Cases** | 4 | listar, crear, ver, editar, archivar, miembros |
| **Documents** | 4 | listar, ver, confirmar, eliminar, referencia de carga, referencia de descarga |
| **AI** | 3 | explicar (N1), adaptar (N2), consultar (N3) |
| **Admin** | 1 | búsquedas sin resultados |

**Total: 30 rutas, 46 operaciones.**

---

# **5. Convenciones**

| Aspecto | Decisión |
| --- | --- |
| Prefijo | `/api/v1` |
| Nombres de recurso | plural, en inglés |
| Campo JSON | `camelCase` |
| Fechas | ISO 8601 (`2026-10-22T14:30:00Z`) |
| Identificadores | UUID v4 |
| Métodos | GET leer · POST crear · PATCH editar · DELETE borrar |
| Paginación | `?page=&limit=` (máximo 100), con `total` y `totalPages` |
| Autenticación | cookie `lexora_session` |

---

# **6. Autenticación**

Todas las rutas requieren sesión activa, **excepto** `POST /api/v1/auth/login`.

La sesión se establece con una cookie `lexora_session` de tipo `httpOnly`. El cliente **no gestiona tokens**: el navegador envía la cookie automáticamente. Ver ADR-002.

---

# **7. Formato de error**

Todas las respuestas de error comparten una estructura uniforme:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Descripción legible del problema",
    "details": [
      { "field": "title", "message": "El título es obligatorio" }
    ]
  }
}
```

El campo `code` es **estable** y está pensado para el manejo programático en el frontend. El campo `message` es para mostrar al usuario. `details` solo aparece en errores de validación.

**Códigos más frecuentes:** `VALIDATION_ERROR`, `UNAUTHENTICATED`, `INVALID_CREDENTIALS`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `RATE_LIMITED`.

---

# **8. La regla del 404**

> **Cuando un usuario no tiene permiso de lectura sobre un recurso, la API responde `404`, no `403`.**

Un `403` confirmaría que el recurso existe. Un `404` no revela nada. Esta regla aplica a:

- Modelos privados de otro usuario.
- Casos de los que el usuario no es miembro.
- Documentos de casos a los que no tiene acceso.

El `403` se reserva para cuando el usuario **sí puede ver** el recurso pero **no puede ejecutar la acción** (por ejemplo, un colaborador que intenta revocar a otro miembro).

Ver ADR-004 y `04_ Lexora - MODELO DE DATOS.md` §4.2.

---

# **9. Visibilidad y autorización**

Los esquemas de este contrato **no describen quién puede ver qué**. La autorización vive en el backend (objetivo O4).

Esto es deliberado: la regla de autorización es única y central. Repetirla en cada endpoint del contrato garantiza que alguna copia quede desactualizada.

**Regla única:** toda consulta pasa por el helper central de verificación de acceso antes de devolver datos.

---

# **10. Flujos que atraviesan varios recursos**

## **10.1. Carga de un documento**

La carga no pasa por la API; el archivo va directo al almacenamiento.

```
Cliente                     API                       Almacenamiento
   │                         │                              │
   │ POST presign-upload ───▶│                              │
   │                         │ verifica acceso al caso      │
   │                         │ (si no es miembro → 404)     │
   │◀── uploadUrl, documentId│                              │
   │                         │                              │
   │ PUT archivo ────────────┼─────────────────────────────▶│
   │◀────────────────────────┼──────────────────────────────│ 200
   │                         │                              │
   │ PATCH documents/{id} ──▶│                              │
   │   { status: disponible }│                              │
   │◀── 200 ─────────────────│                              │
```

La URL de carga se emite **solo después** de verificar la membresía. Ver RNF-05 y ADR-005.

## **10.2. Asistente de IA con citas**

Las respuestas del asistente incluyen un arreglo de citas. El backend **valida cada cita** contra una fuente real del modelo antes de devolverla. Si no hay evidencia suficiente, la respuesta trae `insufficientEvidence: true` y explica por qué no puede responder, en lugar de inventar. Ver RF-29 a RF-31 y ADR-006.

---

# **11. Reglas de uso para el equipo**

1. **Backend implementa contra la especificación.** Si un endpoint necesita cambiar, se actualiza el YAML primero y se avisa al equipo.
2. **Frontend genera tipos desde la especificación** (por ejemplo, con `openapi-typescript`) para no escribir interfaces a mano.
3. **La especificación se valida en integración continua.** Si el lint falla, la integración no pasa.
4. **Los cambios de contrato se avisan** en la tarea de ClickUp correspondiente.

---

# **12. Trazabilidad**

| Área del contrato | Requisitos | Objetivo |
| --- | --- | --- |
| Auth | RF-01 a RF-04 | O3 |
| Models, Categories, Jurisdictions | RF-05 a RF-11, RF-23, RF-24 | O5 |
| Búsqueda | RF-06, RF-07, RF-25 | O6 |
| Sources | RF-12 a RF-14 | O7 |
| Export | RF-15, RF-16 | O12 |
| Cases | RF-17 a RF-19 | O13 |
| Documents | RF-20 a RF-22 | O14 |
| AI | RF-26 a RF-31 | O20, O21, O24 |
| Admin | RF-25 | O6 |
