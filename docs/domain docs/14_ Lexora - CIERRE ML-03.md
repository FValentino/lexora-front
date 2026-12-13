# ML-03 — Cierre de huecos de autorización

## Objetivo

Cerrar los huecos de ML-03 que no dependen de una base de datos viva:

1. Una ruta mínima de casos que aplique la verificación de membresía y responda `404` cuando el usuario no pertenece al caso.
2. Un formato uniforme de errores para que el frontend pueda leer siempre `error.code` y `error.message`.
3. Un bloqueo explícito para que un administrador no pueda desactivar su propia cuenta.
4. El contrato de estado de usuario `PATCH /api/v1/users/:id/status`, manteniendo compatibilidad con las rutas actuales.

La decisión de dejar al `platform_admin` con acceso a modelos y fuentes privados se mantiene. No se cambia en este cierre.

## Alcance

- `GET /api/v1/cases/:caseId` queda implementado como ruta mínima para demostrar LX-030 y LX-031.
- `PATCH /api/v1/users/:id/status` permite activar o desactivar usuarios y es exclusivo para administradores.
- El listado, la creación, la edición y la gestión de miembros de casos quedan para ML-09.
- No se agregan dependencias, no se ejecutan migraciones y no se toca la base de datos.
- No se hacen commits ni se cambia de rama.

## Qué se va a cambiar

### 1. Ruta mínima de casos

- Nuevo controlador `GET /api/v1/cases/:caseId`.
- Usa `authenticate` y `verifyCaseMembership`.
- Si el usuario no es `owner` ni `collaborator`, responde `404 CASE_NOT_FOUND`, sin revelar que el caso existe.
- Si es miembro, devuelve el detalle básico del caso y su rol.

### 2. Formato uniforme de errores

Todas las respuestas de error de los módulos de ML-02 y ML-03 deben usar:

```json
{
  "error": {
    "code": "CODIGO_ESTABLE",
    "message": "Descripción del problema"
  }
}
```

Se centraliza en un helper para no repetir la estructura en cada controlador. Los errores de validación agregan `details`.

### 3. Auto-desactivación

- Un administrador no puede desactivar su propia cuenta.
- La API responde `422` con `CANNOT_DEACTIVATE_SELF`.
- La regla se aplica en la capa de servicio, no solo en el controlador.

### 4. Estado de usuarios

- `PATCH /api/v1/users/:id/status` acepta `{ "is_active": boolean }` y está protegido para administradores.
- La desactivación invalida las sesiones existentes del usuario; la activación no restaura sesiones anteriores.
- Las rutas existentes `PATCH /:id/activate` y `PATCH /:id/deactivate` se conservan para no romper clientes actuales.

## Cómo se verifica

- `pnpm test`: las pruebas puras deben seguir pasando.
- `node node_modules/typescript/bin/tsc --noEmit`: sin errores de tipos.
- Revisión manual de que no queden respuestas de error con `{ message }` en los módulos alcanzados.
- Prueba de integración pendiente contra PostgreSQL para el `200/404` real de casos.

## Cambios realizados

### Ruta mínima de casos

- `src/routes/cases.routes.ts`: monta `authenticate` y `GET /:caseId` con `verifyCaseMembership`.
- `src/controllers/cases.controller.ts`: devuelve el contrato camelCase y usa `res.locals.caseRole` como `myRole`.
- `src/services/case.service.ts`: `getCaseDetail(caseId)` resuelve caso, propietario, miembros, `memberCount` y `documentCount` con consultas SQL.
- `src/app.ts`: monta el router en `/api/v1/cases`.
- `src/middlewares/verifyCaseMembership.ts`: responde `404 CASE_NOT_FOUND` con el mensaje `Case not found` antes de leer datos del caso.

`documentCount` comprueba `to_regclass('public.documents')`; si la tabla no existe devuelve `0`. El listado, la creación, la edición, el archivado y la gestión de miembros siguen fuera de alcance.

### Formato uniforme de errores

- `src/utils/api-error.ts`: `sendError(res, status, code, message, details?)` centraliza `{ error: { code, message } }` y agrega `details` solo cuando se proporciona.
- `src/controllers/*.ts` y `src/middlewares/*.ts`: todas las respuestas de error usan el helper.
- `src/middlewares/validate.ts`: responde `VALIDATION_ERROR`, mensaje `Invalid request data` y `details` con `field`/`message` por issue de Zod.
- `src/app.ts`: el manejador global también usa el formato uniforme.

### Auto-desactivación

- `src/services/user-policy.ts`: `canDeactivateUser(actorId, targetId)` devuelve `false` para la propia cuenta.
- `src/services/users.service.ts`: `deactivateUser(userId, actorId)` lanza `CANNOT_DEACTIVATE_SELF` antes de tocar la base.
- `src/controllers/users.controller.ts`: pasa `res.locals.userId` y responde `422 CANNOT_DEACTIVATE_SELF` con el mensaje del contrato.
- `src/services/user-policy.test.ts`: cubre auto-desactivación y desactivación de otra cuenta.
- `package.json`: agrega la prueba al script `test`.

### Estado de usuarios

- `src/routes/users.routes.ts`: agrega `PATCH /:id/status` con validación y autorización de administrador.
- `src/schemas/users.schema.ts`: exige el booleano `is_active`, sin coerción de strings.
- `src/services/users.service.ts`: `updateUserStatus` reutiliza la regla de auto-desactivación y revoca las sesiones al desactivar.
- `src/controllers/users.controller.ts`: devuelve el usuario actualizado y mantiene el contrato uniforme de errores.
- `src/schemas/users.schema.test.ts`: cubre estados válidos, propiedad ausente y tipo inválido.

### Documentación

- `docs/authorization.md` y `docs/authorization.es.md`: la ruta mínima ya está montada; listado, creación y gestión de miembros siguen en ML-09.
- `13_ Lexora - CORRECCIONES ML-02 Y ML-03.md`: la membresía de casos ya no figura como completamente sin cablear.

## Verificación

- `pnpm test` → **43 pruebas, 43 aprobadas, 0 fallidas**.
- `pnpm exec tsc --noEmit` → falla antes de compilar porque el binario `tsc` resuelto por `pnpm` es el paquete placeholder `tsc@2.0.4`, no TypeScript. Es un problema previo de dependencias, no de estos cambios.
- `node node_modules/typescript/bin/tsc --noEmit` → **exit 0**, sin errores de tipos.
- No se ejecutaron migraciones ni pruebas contra PostgreSQL.

## Pendiente

- Integración real con PostgreSQL: `200/404` de `GET /api/v1/cases/:caseId`, conteo de documentos y consultas de miembros.
- CRUD completo de casos y gestión de miembros en ML-09.

## Estado

- [x] Documento creado.
- [x] Ruta mínima de casos.
- [x] Formato uniforme de errores.
- [x] Bloqueo de auto-desactivación.
- [x] Contrato `PATCH /api/v1/users/:id/status`.
- [x] Pruebas y typecheck.
- [x] Documento actualizado con el resultado final.
