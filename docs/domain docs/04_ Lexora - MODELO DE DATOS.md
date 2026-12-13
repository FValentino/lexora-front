# **Lexora — Modelo de Datos**

**Versión:** v4
**Fecha:** 22/10/2026
**Documentos relacionados:** `00_ Lexora - ALCANCE Y DECISIONES.md`, `05_ Lexora - DECISIONES.md`

---

## **1. Principios del modelo**

1. **Single-tenant.** No existen organizaciones. La plataforma sirve a un único estudio jurídico.
2. **Todo el contenido tiene un scope.** La columna `visibility` determina quién lee y quién escribe.
3. **Los documentos con caso heredan su visibilidad.** No tienen permisos propios.
4. **El almacenamiento está desacoplado de la base.** La base guarda metadatos; el archivo vive en el almacenamiento de objetos.
5. **Contenido del modelo en Markdown.** Permite exportar a DOCX y a texto sin perder estructura.

---

## **2. Diagrama entidad-relación**

```
┌──────────────────┐        ┌──────────────────┐
│      users       │        │    categories    │
├──────────────────┤        ├──────────────────┤
│ id (PK)          │        │ id (PK)          │
│ email (UQ)       │        │ parent_id (FK)   │──┐ (auto-referencia)
│ password_hash    │        │ name             │  │
│ full_name        │        │ slug (UQ)        │  │
│ is_platform_admin│        │ kind             │  │
│ is_active        │        │ created_at       │  │
│ created_at       │        └────────┬─────────┘  │
└────────┬─────────┘                 │            │
         │                           │            │
         │ created_by                │ category_id│
         │                           │            │
         ▼                           ▼            │
┌──────────────────────────┐  ┌──────────────────┴───┐
│         models           │  │    jurisdictions     │
├──────────────────────────┤  ├──────────────────────┤
│ id (PK)                  │  │ id (PK)              │
│ title                    │  │ name                 │
│ slug (UQ)                │  │ scope                │
│ summary                  │  │ created_at           │
│ purpose                  │  └──────────┬───────────┘
│ when_to_use              │             │
│ limitations              │             │ jurisdiction_id
│ requirements             │             │
│ documentation            │             │
│ content_md               │             │
│ visibility               │             │
│ category_id (FK)         │─────────────┘
│ jurisdiction_id (FK)     │
│ status                   │
│ reviewed_at              │
│ reviewed_by (FK users)   │
│ created_by (FK users)    │
│ created_at / updated_at  │
└────────┬─────────────────┘
         │
         │ model_id
         ▼
┌──────────────────┐         ┌──────────────────┐
│  model_sources   │────────▶│     sources      │
├──────────────────┤ source  ├──────────────────┤
│ model_id (FK,PK) │   _id   │ id (PK)          │
│ source_id (FK,PK)│         │ type             │
│ created_at       │         │ title            │
└──────────────────┘         │ issuer           │
                             │ url              │
                             │ jurisdiction_id  │
                             │ published_at     │
                             │ reviewed_at      │
                             │ notes            │
                             │ visibility       │
                             │ created_by       │
                             │ created_at       │
                             └──────────────────┘

┌──────────────────┐         ┌──────────────────┐
│      cases       │         │   case_members   │
├──────────────────┤         ├──────────────────┤
│ id (PK)          │◀────────│ case_id (FK,PK)  │
│ title            │         │ user_id (FK,PK)  │
│ description      │         │ member_role      │
│ status           │         │ added_by (FK)    │
│ created_by (FK)  │         │ created_at       │
│ created_at       │         └────────┬─────────┘
│ updated_at       │                  │ user_id
└────────┬─────────┘                  ▼
         │                      (users)
         │ case_id (nullable)
         ▼
┌──────────────────────────┐
│        documents         │
├──────────────────────────┤
│ id (PK)                  │
│ case_id (FK, nullable)   │
│ storage_key (UQ)         │
│ original_filename        │
│ mime_type                │
│ size_bytes               │
│ status                   │
│ uploaded_by (FK users)   │
│ created_at               │
└──────────────────────────┘

┌──────────────────┐   ┌──────────────────────┐
│   search_logs    │   │   ai_interactions    │
├──────────────────┤   ├──────────────────────┤
│ id (PK)          │   │ id (PK)              │
│ query            │   │ user_id (FK)         │
│ results_count    │   │ kind                 │
│ user_id (FK)     │   │ model_id (FK null)   │
│ created_at       │   │ tokens_in            │
└──────────────────┘   │ tokens_out           │
                       │ created_at           │
                       └──────────────────────┘
```

---

## **3. Definición de tablas**

### **3.1. `users`**

| Columna | Tipo | Restricciones | Descripción |
| --- | --- | --- | --- |
| `id` | uuid | PK, default `gen_random_uuid()` | Identificador |
| `email` | varchar(255) | UNIQUE, NOT NULL | Credencial de acceso |
| `password_hash` | varchar(255) | NOT NULL | Hash del password |
| `full_name` | varchar(150) | NOT NULL | Nombre completo |
| `is_platform_admin` | boolean | NOT NULL, default `false` | Administrador del sistema |
| `is_active` | boolean | NOT NULL, default `true` | Permite desactivar sin borrar |
| `created_at` | timestamptz | NOT NULL, default `now()` | Alta |

**Índices:** `users_email_key` (UNIQUE).

---

### **3.2. `categories`**

Árbol dinámico: rama del derecho → trámite → tipo de escrito.

| Columna | Tipo | Restricciones | Descripción |
| --- | --- | --- | --- |
| `id` | uuid | PK | Identificador |
| `parent_id` | uuid | FK → `categories.id`, nullable | Nodo padre |
| `name` | varchar(150) | NOT NULL | Nombre visible |
| `slug` | varchar(150) | UNIQUE, NOT NULL | Identificador para URL |
| `kind` | varchar(20) | NOT NULL | `rama` \| `tramite` \| `tipo` |
| `created_at` | timestamptz | NOT NULL | Alta |

**Índices:** `categories_slug_key` (UNIQUE), índice sobre `parent_id`.
**Regla:** la profundidad se valida en la capa de aplicación, no en la base.

---

### **3.3. `jurisdictions`**

| Columna | Tipo | Restricciones | Descripción |
| --- | --- | --- | --- |
| `id` | uuid | PK | Identificador |
| `name` | varchar(150) | NOT NULL | Ej.: "Corrientes" |
| `scope` | varchar(50) | NOT NULL | `provincial` \| `nacional` \| `federal` |
| `created_at` | timestamptz | NOT NULL | Alta |

**Índices:** UNIQUE compuesto sobre `(name, scope)`.
**Seed inicial:** Corrientes (provincial).

---

### **3.4. `models`**

| Columna | Tipo | Restricciones | Descripción |
| --- | --- | --- | --- |
| `id` | uuid | PK | Identificador |
| `title` | varchar(200) | NOT NULL | Nombre del modelo |
| `slug` | varchar(220) | UNIQUE, NOT NULL | Identificador para URL |
| `summary` | text | NOT NULL | Resumen breve |
| `purpose` | text | NOT NULL | Para qué sirve |
| `when_to_use` | text | nullable | Cuándo corresponde usarlo |
| `limitations` | text | nullable | Limitaciones conocidas |
| `requirements` | text | nullable | Requisitos del procedimiento |
| `documentation` | text | nullable | Documentación necesaria |
| `content_md` | text | NOT NULL | Cuerpo del modelo en Markdown |
| `visibility` | varchar(20) | NOT NULL, default `institution` | `institution` \| `private` |
| `category_id` | uuid | FK → `categories.id`, nullable | Clasificación |
| `jurisdiction_id` | uuid | FK → `jurisdictions.id`, nullable | Ámbito de aplicación |
| `status` | varchar(20) | NOT NULL, default `borrador` | `borrador` \| `pendiente_revision` \| `revisado` \| `requiere_actualizacion` |
| `reviewed_at` | timestamptz | nullable | Fecha de última revisión |
| `reviewed_by` | uuid | FK → `users.id`, nullable | Quién revisó |
| `created_by` | uuid | FK → `users.id`, NOT NULL | Autor |
| `created_at` | timestamptz | NOT NULL | Alta |
| `updated_at` | timestamptz | NOT NULL | Última modificación |

**Índices:**

- `models_slug_key` (UNIQUE).
- Índice GIN sobre `to_tsvector('spanish', title || ' ' || summary || ' ' || purpose || ' ' || content_md)`.
- Índice sobre `(visibility, status)`.
- Índice sobre `category_id` y `jurisdiction_id`.

**Regla de negocio:** un contenido con `status <> 'revisado'` se muestra con la indicación de que no fue validado. La carga nunca implica validación (RN-04).

---

### **3.5. `sources`**

| Columna | Tipo | Restricciones | Descripción |
| --- | --- | --- | --- |
| `id` | uuid | PK | Identificador |
| `type` | varchar(30) | NOT NULL | `legislacion` \| `jurisprudencia` \| `doctrina` \| `link` \| `bibliografia` |
| `title` | varchar(300) | NOT NULL | Título de la fuente |
| `issuer` | varchar(200) | nullable | Organismo, autor o institución |
| `url` | text | nullable | Enlace de consulta |
| `jurisdiction_id` | uuid | FK → `jurisdictions.id`, nullable | Ámbito |
| `published_at` | date | nullable | Fecha de publicación |
| `reviewed_at` | timestamptz | nullable | Última verificación dentro de la plataforma |
| `notes` | text | nullable | Observaciones sobre vigencia o alcance |
| `visibility` | varchar(20) | NOT NULL, default `institution` | `institution` \| `private` |
| `created_by` | uuid | FK → `users.id`, NOT NULL | Autor |
| `created_at` | timestamptz | NOT NULL | Alta |

**Índices:** índice sobre `type`, `visibility` y `jurisdiction_id`.

---

### **3.6. `model_sources`**

Tabla intermedia de la relación N:M entre modelos y fuentes.

| Columna | Tipo | Restricciones | Descripción |
| --- | --- | --- | --- |
| `model_id` | uuid | FK → `models.id` ON DELETE CASCADE, PK | Modelo |
| `source_id` | uuid | FK → `sources.id` ON DELETE CASCADE, PK | Fuente |
| `created_at` | timestamptz | NOT NULL | Asociación |

**PK compuesta:** `(model_id, source_id)`.

---

### **3.7. `cases`**

| Columna | Tipo | Restricciones | Descripción |
| --- | --- | --- | --- |
| `id` | uuid | PK | Identificador |
| `title` | varchar(200) | NOT NULL | Título del caso |
| `description` | text | nullable | Descripción |
| `status` | varchar(20) | NOT NULL, default `abierto` | `abierto` \| `archivado` |
| `created_by` | uuid | FK → `users.id`, NOT NULL | Creador (owner) |
| `created_at` | timestamptz | NOT NULL | Alta |
| `updated_at` | timestamptz | NOT NULL | Última modificación |

**Índices:** índice sobre `created_by` y `status`.

> **Alcance:** un caso es un **contenedor de documentos**. No modela estados procesales, plazos, partes ni movimientos judiciales. Ver `00_ ALCANCE`, sección 6.2.

---

### **3.8. `case_members`**

ACL explícita por caso.

| Columna | Tipo | Restricciones | Descripción |
| --- | --- | --- | --- |
| `case_id` | uuid | FK → `cases.id` ON DELETE CASCADE, PK | Caso |
| `user_id` | uuid | FK → `users.id` ON DELETE CASCADE, PK | Usuario |
| `member_role` | varchar(20) | NOT NULL | `owner` \| `collaborator` |
| `added_by` | uuid | FK → `users.id`, NOT NULL | Quién otorgó el acceso |
| `created_at` | timestamptz | NOT NULL | Alta |

**PK compuesta:** `(case_id, user_id)`.
**Invariante:** todo caso tiene exactamente un miembro con rol `owner`, correspondiente a `cases.created_by`. Se garantiza en la capa de aplicación y se verifica en las pruebas.

---

### **3.9. `documents`**

| Columna | Tipo | Restricciones | Descripción |
| --- | --- | --- | --- |
| `id` | uuid | PK | Identificador |
| `case_id` | uuid | FK → `cases.id` ON DELETE CASCADE, nullable | Caso al que pertenece |
| `storage_key` | text | UNIQUE, NOT NULL | Clave del objeto en el almacenamiento |
| `original_filename` | varchar(255) | NOT NULL | Nombre original |
| `mime_type` | varchar(100) | NOT NULL | Tipo MIME |
| `size_bytes` | bigint | NOT NULL | Tamaño |
| `status` | varchar(20) | NOT NULL, default `disponible` | `pendiente` \| `disponible` \| `eliminado` |
| `uploaded_by` | uuid | FK → `users.id`, NOT NULL | Quién subió |
| `created_at` | timestamptz | NOT NULL | Alta |

**Índices:** `documents_storage_key_key` (UNIQUE), índice sobre `case_id`.
**Regla de visibilidad:** si `case_id` no es nulo, el acceso se deriva de `case_members`. Si es nulo, solo accede `uploaded_by`.

---

### **3.10. `search_logs`**

| Columna | Tipo | Restricciones | Descripción |
| --- | --- | --- | --- |
| `id` | uuid | PK | Identificador |
| `query` | varchar(300) | NOT NULL | Término buscado |
| `results_count` | int | NOT NULL | Cantidad de resultados |
| `user_id` | uuid | FK → `users.id`, nullable | Quién buscó |
| `created_at` | timestamptz | NOT NULL | Alta |

**Uso:** identificar qué contenido falta cargar. **No registra datos personales ni contenido de casos.**

---

### **3.11. `ai_interactions`**

| Columna | Tipo | Restricciones | Descripción |
| --- | --- | --- | --- |
| `id` | uuid | PK | Identificador |
| `user_id` | uuid | FK → `users.id`, NOT NULL | Usuario |
| `kind` | varchar(20) | NOT NULL | `explain` \| `adapt` \| `ask` |
| `model_id` | uuid | FK → `models.id`, nullable | Modelo de referencia |
| `tokens_in` | int | nullable | Tokens de entrada |
| `tokens_out` | int | nullable | Tokens de salida |
| `created_at` | timestamptz | NOT NULL | Alta |

> **Privacidad:** se registran metadatos de uso únicamente. **No se almacena el texto de las consultas ni las respuestas generadas.**

---

## **4. Estrategia de autorización**

La autorización se implementa como **un único helper central** en la capa de servicios. Ninguna consulta de datos privados se escribe sin pasar por él.

### **4.1. Reglas de decisión**

| Recurso | Lectura | Escritura |
| --- | --- | --- |
| `models` / `sources` con `visibility = institution` | Cualquier usuario autenticado | `created_by`, o `platform_admin` |
| `models` / `sources` con `visibility = private` | `created_by` | `created_by` |
| `cases` | Miembro en `case_members` | `owner` del caso |
| Membresía de un caso | Miembro del caso | `owner` del caso |
| `documents` con `case_id` | Miembro del caso | Miembro del caso (subida); `owner` o uploader (borrado) |
| `documents` sin `case_id` | `uploaded_by` | `uploaded_by` |
| Usuarios | `platform_admin` o el propio usuario | `platform_admin` |

> **El `platform_admin` no accede a casos de los que no es miembro.** Decisión deliberada. Ver `05_ DECISIONES.md`, ADR-004.

### **4.2. Reglas de respuesta**

- Recurso sin permiso de lectura → **404**, no 403. No se revela la existencia del recurso.
- Operación sin permiso de escritura → **403**.
- Token de descarga de un documento sin acceso vigente → **404**.

### **4.3. Puntos críticos de aplicación**

1. **Listados:** toda consulta de casos y documentos filtra por membresía.
2. **Descarga:** la URL firmada se emite solo después de validar el acceso. Nunca se emite por adelantado.
3. **Revocación:** al eliminar una fila de `case_members`, el usuario pierde acceso inmediato. Las URLs ya emitidas caducan por su vigencia corta.
4. **IA:** el armado del contexto recupera únicamente recursos que el usuario puede leer.

---

## **5. Migraciones**

Orden de ejecución. Cada migración es reversible.

| # | Migración | Contenido |
| --- | --- | --- |
| 001 | `enable-extensions` | `pgcrypto` para `gen_random_uuid()` |
| 002 | `create-users` | Tabla `users` |
| 003 | `create-jurisdictions` | Tabla `jurisdictions` + seed de Corrientes |
| 004 | `create-categories` | Tabla `categories` con auto-referencia |
| 005 | `create-models` | Tabla `models` + índice GIN full-text |
| 006 | `create-sources` | Tabla `sources` |
| 007 | `create-model-sources` | Tabla intermedia N:M |
| 008 | `create-cases` | Tabla `cases` |
| 009 | `create-case-members` | Tabla `case_members` |
| 010 | `create-documents` | Tabla `documents` |
| 011 | `create-search-logs` | Tabla `search_logs` |
| 012 | `create-ai-interactions` | Tabla `ai_interactions` |

**Seed de desarrollo:**

- 1 usuario `platform_admin`.
- 4 abogados ficticios de un estudio ficticio.
- 1 jurisdicción: Corrientes.
- Árbol de categorías de la rama definida con la abogada.
- 5 modelos ficticios con fuentes asociadas.
- 2 casos ficticios, uno con colaborador.

---

## **6. Consultas críticas**

### **6.1. Búsqueda full-text en español**

```sql
SELECT id, title, summary
FROM models
WHERE visibility = 'institution'
  AND to_tsvector('spanish', title || ' ' || summary || ' ' || purpose || ' ' || content_md)
      @@ plainto_tsquery('spanish', $1)
ORDER BY ts_rank(
  to_tsvector('spanish', title || ' ' || summary || ' ' || purpose || ' ' || content_md),
  plainto_tsquery('spanish', $1)
) DESC
LIMIT 20;
```

### **6.2. Casos visibles para un usuario**

```sql
SELECT c.*
FROM cases c
JOIN case_members cm ON cm.case_id = c.id
WHERE cm.user_id = $1
ORDER BY c.updated_at DESC;
```

### **6.3. Verificación de acceso a un documento**

```sql
SELECT d.*
FROM documents d
LEFT JOIN case_members cm
  ON cm.case_id = d.case_id AND cm.user_id = $2
WHERE d.id = $1
  AND (
    (d.case_id IS NOT NULL AND cm.user_id IS NOT NULL)
    OR (d.case_id IS NULL AND d.uploaded_by = $2)
  );
```

Sin fila devuelta → **404**.

---

## **7. Convenciones**

| Aspecto | Convención |
| --- | --- |
| Claves primarias | `uuid` |
| Fechas | `timestamptz` |
| Nombres de tablas | plural, snake_case |
| Nombres de columnas | snake_case |
| Borrado | lógico mediante `status` donde aplica; físico con `ON DELETE CASCADE` en dependencias |
| Enumeraciones | `varchar` con validación en la capa de aplicación |
| Timestamps | `created_at` siempre; `updated_at` en entidades mutables |

> **Nota sobre enumeraciones:** se utilizan `varchar` con validación por esquema Zod en lugar de tipos `ENUM` de PostgreSQL. Motivo: agregar un valor a un `ENUM` requiere migración; un `varchar` validado en la aplicación no. Ver `05_ DECISIONES.md`, ADR-008.
