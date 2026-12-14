# **Lexora — Stack y Arquitectura Técnica**

**Versión:** v2.0
**Fecha:** 14/12/2026
**Estado:** Referencia técnica del estado actual
**Documentos relacionados:** `02_ Lexora - ERS.md`, `04_ Lexora - MODELO DE DATOS.md`, `05_ Lexora - DECISIONES.md`, `06_ Lexora - CONTRATO DE API.md`

---

## **1. Propósito**

Este documento describe las tecnologías utilizadas en Lexora y cómo se organizan sus componentes.

Su objetivo es responder:

- Qué tecnologías componen el producto.
- Cómo se comunican frontend, API, datos y almacenamiento.
- Qué partes están implementadas.
- Qué decisiones técnicas están pendientes o todavía no forman parte del repositorio.

---

# **2. Arquitectura general**

Lexora utiliza una arquitectura modular dentro de una única aplicación de Next.js, con componentes de backend ubicados dentro del propio repositorio.

```text
Navegador
   |
   | HTTP / cookie lexora_session
   v
Next.js App Router
   |
   +-- Páginas y componentes React
   |
   +-- Route Handlers /api/v1/*
   |      |
   |      +-- Validación Zod
   |      +-- Autenticación y autorización
   |      +-- Servicios de dominio
   |
   v
PostgreSQL
   |
   +-- Entidades y migraciones TypeORM

Almacenamiento de objetos
   |
   +-- LocalStorage en desarrollo
   +-- Cloudflare R2 en producción

Proveedor de IA
   |
   +-- Groq mediante API compatible con OpenAI
```

## **2.1. Frontend**

El frontend se implementa con el App Router de Next.js.

- Páginas y layouts: `src/app`
- Componentes reutilizables: `src/components`
- Utilidades del cliente: `src/lib`
- Tipos compartidos dentro del frontend: `src/types`

Las vistas se dividen por experiencia: biblioteca, casos, documentos, administración y autenticación.

## **2.2. API**

Las rutas HTTP del MVP se exponen mediante Route Handlers de Next.js bajo `/api/v1`.

También existe un servidor Express independiente en `src/backend/app.ts` y `src/backend/server.ts`. Este servidor contiene la organización modular de dominio y puede ejecutarse por separado con `pnpm backend:dev`.

En el estado actual, las rutas Next.js son la superficie principal utilizada por la aplicación y delegan la lógica a servicios ubicados en `src/backend`.

## **2.3. Servicios de backend**

El backend está organizado por módulos de dominio:

```text
src/backend/
├── domain/
│   ├── users/
│   ├── models/
│   ├── sources/
│   ├── categories/
│   └── jurisdictions/
├── features/
│   ├── auth/
│   ├── cases/
│   ├── documents/
│   ├── ai/
│   ├── templates/
│   └── admin/
└── shared/
    ├── authorization/
    ├── config/
    ├── migrations/
    ├── middleware/
    └── scripts/
```

Cada módulo separa entidades, servicios, rutas, controladores y esquemas de validación, cuando corresponde.

---

# **3. Stack tecnológico**

| Capa | Tecnología | Estado | Uso en Lexora |
|---|---|---|---|
| Frontend | Next.js 16.5.1, React 19.3.1 | Implementado | App Router, páginas, layouts y Route Handlers |
| Lenguaje | TypeScript 5 | Implementado | Frontend y backend |
| Estilos | Tailwind CSS 4 | Implementado | Interfaz y diseño responsive |
| Backend API | Express 5 | Implementado | Servidor modular separado |
| Base de datos | PostgreSQL | Implementado | Persistencia principal |
| ORM | TypeORM 1.1.2 | Implementado para entidades y migraciones | Entidades, repositorios y consultas |
| Conector SQL | `pg` 8 | Implementado | Conexión PostgreSQL y consultas puntuales |
| Validación | Zod 4 | Implementado | Validación de requests y datos de dominio |
| Sesiones | JWT + cookie `httpOnly` | Implementado | Sesión del usuario |
| Password | bcrypt | Implementado | Hash y comparación de contraseñas |
| Almacenamiento | Cloudflare R2 con AWS S3 SDK | Implementado como opción | Archivos en producción |
| Storage local | Sistema de archivos | Implementado como opción | Desarrollo y pruebas locales |
| Exportación DOCX | `docx` | Implementado | Generación de modelos editables |
| Plantillas DOCX/PDF | `docxtemplater`, PizZip, Mammoth y PDF.js | Implementado parcialmente | Lectura y llenado de plantillas |
| IA | Groq API compatible con OpenAI | Implementado como proveedor configurable | Explicación y asistencia con evidencia |
| Gestor de paquetes | pnpm | Implementado | Dependencias y scripts |
| Pruebas | Node test runner + `tsx` | Implementado | Pruebas unitarias e integración local |
| Migraciones | Scripts propios con TypeORM | Implementado | Aplicar y revertir cambios de esquema |

---

# **4. Frontend**

## **4.1. Framework**

La interfaz se construye con Next.js App Router.

- React 19 para componentes y hooks.
- Server Components y Route Handlers disponibles dentro de Next.js.
- React Compiler habilitado en `next.config.ts`.
- Tailwind CSS 4 para estilos.
- Navegación y layouts organizados por rutas.

## **4.2. Organización de interfaz**

Las áreas principales son:

- Login y sesión.
- Biblioteca de modelos y trámites.
- Ficha y edición de modelos.
- Fuentes jurídicas.
- Casos y colaboradores.
- Documentos.
- Usuarios y categorías administrativas.

## **4.3. Consumo de datos**

Actualmente los componentes realizan peticiones HTTP directamente desde las utilidades y componentes del frontend. No está configurada una dependencia global de TanStack Query en `package.json`.

La navegación HTTP debe:

- Enviar la cookie de sesión.
- Validar respuestas según el contrato de API.
- Mostrar errores consistentes.
- Refrescar o recargar los datos después de una mutación.

---

# **5. Backend y API**

## **5.1. Route Handlers**

Las rutas en `src/app/api/v1` funcionan como adaptadores HTTP.

Sus responsabilidades son:

1. Validar autenticación.
2. Leer y validar parámetros o cuerpo.
3. Invocar servicios del backend.
4. Traducir errores a respuestas del contrato.
5. Devolver JSON o referencias de archivos.

## **5.2. Express**

Express 5 puede iniciarse como servidor independiente con los mismos módulos de dominio.

En el despliegue actual no se considera Express una capa obligatoria para todas las operaciones del navegador: Next.js expone directamente las Route Handlers.

## **5.3. Validación**

Zod valida datos de entrada en API y servicios.

Las validaciones tienen que mantenerse alineadas con:

- Esquemas compartidos o locales.
- Contrato OpenAPI.
- Reglas de autorización.
- Reglas de base de datos.

## **5.4. Contrato HTTP**

El contrato completo está definido en `docs/api/openapi.yaml`.

Las rutas usan:

- Prefijo `/api/v1`.
- JSON con campos `camelCase`.
- Fechas ISO 8601.
- UUID como identificadores.
- Paginación con `page`, `limit`, `total` y `totalPages`.
- Cookies `lexora_session` para autenticación.

---

# **6. Persistencia**

## **6.1. PostgreSQL**

PostgreSQL almacena usuarios, jurisdicciones, categorías, modelos, fuentes, casos, documentos, registros de búsquedas y consumo de IA.

El esquema está documentado en `04_ Lexora - MODELO DE DATOS.md`.

## **6.2. TypeORM**

TypeORM administra entidades y conexiones en `src/backend/shared/config`.

Las entidades reflejan las tablas principales. La configuración deshabilita `synchronize`; los cambios de esquema deben hacerse mediante migraciones.

## **6.3. Migraciones**

Las migraciones están en `src/backend/shared/migrations`.

Las principales operaciones son:

- Aplicar migraciones: `pnpm migration:run`.
- Revertir migraciones: `pnpm migration:revert`.
- Crear una migración: `pnpm migration:create`.

## **6.4. Supabase**

El proyecto mantiene migraciones SQL históricas en `src/backend/supabase/migrations`, pero la gestión activa de nuevas migraciones se documenta como TypeORM.

---

# **7. Autenticación y seguridad**

## **7.1. Sesión**

La autenticación utiliza:

- Email y password.
- bcrypt para contraseñas.
- JWT para la sesión.
- Cookie `lexora_session` con acceso restringido desde JavaScript.
- Número de versión de sesión para invalidar credenciales o permisos.

## **7.2. Autorización**

Toda operación protegida valida permisos en el backend.

Las reglas principales son:

- Modelos institucionales: lectura para usuarios autenticados.
- Modelos privados: lectura solo para su creador.
- Casos: lectura y operación solo para miembros.
- Propietario de caso: administra membresías y edición.
- Administrador: gestiona usuarios y contenido, pero no accede automáticamente a casos ajenos.

Cuando un usuario no tiene permiso de lectura, la API devuelve 404 para no revelar la existencia del recurso.

## **7.3. Archivos**

Los archivos no se cargan directamente por los endpoints JSON.

El flujo utiliza referencias temporales:

1. El backend valida el acceso.
2. Emite una URL de carga o descarga firmada.
3. El cliente utiliza esa URL con vigencia corta.
4. El backend registra o confirma el metadato del archivo.

---

# **8. Almacenamiento**

El sistema utiliza un adaptador configurable mediante `STORAGE_DRIVER`.

## **8.1. LocalStorage**

- Se usa en desarrollo.
- Guarda objetos dentro del sistema de archivos.
- Emite URLs firmadas mediante tokens HMAC.
- Permite probar carga y descarga sin cloud.

## **8.2. Cloudflare R2**

- Se usa en producción.
- Compatible con S3 mediante AWS SDK.
- Utiliza credenciales de cuenta y bucket.
- Emite URLs presignadas de carga y descarga.
- Mantiene los objetos fuera de la base de datos.

La base de datos guarda el nombre, tipo, tamaño, estado y clave de almacenamiento, no el contenido completo del archivo.

---

# **9. Exportación y plantillas**

## **9.1. Modelos DOCX**

Los modelos se almacenan con contenido Markdown.

La descarga genera un archivo DOCX con la librería `docx`, preservando texto y estructura básicos.

## **9.2. Plantillas**

Los trámites pueden asociar una plantilla en DOCX, PDF o texto plano.

El sistema permite:

- Subir la plantilla.
- Validar tipo y tamaño.
- Guardar metadatos y clave de almacenamiento.
- Completar campos en el caso, según la implementación disponible.

---

# **10. Asistente de IA**

## **10.1. Arquitectura**

El asistente funciona como un ensamble:

1. Recupera el modelo y sus fuentes visibles.
2. Selecciona fragmentos relevantes.
3. Construye un contexto limitado.
4. Envía el contexto a Groq.
5. Valida que las citas estén presentes en la evidencia.
6. Devuelve una respuesta o una negativa por falta de evidencia.

## **10.2. Configuración**

Las variables relevantes están en `src/backend/shared/config/env.ts`.

- `GROQ_API_KEY`
- `AI_GROQ_BASE_URL`
- `AI_GROQ_MODEL`
- `AI_TIMEOUT_MS`
- `AI_RATE_LIMIT_MAX_REQUESTS`
- `AI_DAILY_TOKEN_BUDGET`
- `AI_MAX_CONTEXT_CHARS`
- `AI_MAX_OUTPUT_TOKENS`

El proveedor actual es reemplazable porque el código valida estructura y evidencia independientemente de la respuesta textual.

## **10.3. Privacidad y límites**

- No envía documentos de casos al proveedor.
- Limita contexto y salida.
- Aplica límites por ventana y presupuesto diario.
- Registra consumo reservado y efectivo.
- No guarda el texto de consultas o respuestas.

---

# **11. Pruebas**

Las pruebas usan el ejecutor de pruebas integrado de Node.js junto con `tsx`.

Scripts disponibles:

- `pnpm test:backend`: pruebas backend principales.
- `pnpm test:docx`: generación DOCX y plantillas.
- `pnpm test:ml11`: validación y almacenamiento de documentos.
- `pnpm lint`: análisis del código.
- `pnpm build`: compilación de producción.

Las pruebas cubren especialmente:

- Validación de esquemas.
- Autorización.
- Visibilidad de modelos.
- Membresía de casos.
- Recuperación estructurada de evidencia.
- Límites de uso de IA.
- Cargas y descarga de archivos.
- Generación DOCX.

---

# **12. Scripts y ejecución**

## **Desarrollo frontend**

```bash
pnpm dev
```

## **Desarrollo backend Express**

```bash
pnpm backend:dev
```

## **Migraciones**

```bash
pnpm migration:run
pnpm migration:revert
```

## **Pruebas**

```bash
pnpm test:backend
pnpm test:docx
pnpm test:ml11
pnpm lint
pnpm build
```

---

# **13. Convenciones técnicas**

- Código, nombres de API y funciones se mantienen en inglés.
- Contenido visible de la interfaz se mantiene en español.
- TypeScript estricto.
- Evitar `any`.
- Validar entrada en el servidor.
- Mantener autorización fuera de los componentes visuales.
- Usar migraciones para cambios de esquema.
- No activar `synchronize: true`.
- No exponer entidades TypeORM directamente como contrato HTTP.
- No guardar archivos sensibles directamente en PostgreSQL.
- Usar URLs firmadas y vigencia corta.

---

# **14. Estado y próximos ajustes**

Las siguientes decisiones aparecen en documentos anteriores como objetivos o recomendaciones, pero no deben presentarse como tecnología ya instalada si no está reflejada en el repositorio:

- TanStack Query no está instalado actualmente.
- No existe un paquete `packages/shared` monorepo en el estado actual.
- El frontend no depende de un despliegue separado de Express para todas sus llamadas API.
- El proveedor de IA puede ser reemplazado, pero Groq es la implementación actual configurada.
- La recuperación vectorial no está implementada.
- El antivirus de archivos no está implementado.
- Las métricas avanzadas no forman parte del MVP.

Estos puntos deben actualizarse nuevamente cuando cambie el código o se agreguen nuevas dependencias.
