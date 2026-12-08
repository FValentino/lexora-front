# **Lexora — Establecimientos Técnicos**

**Versión:** v1.1  
**Fecha:** 22/10/2026  
**Última actualización:** 02/11/2026  
**Ámbito:** Todo el equipo (aplica a frontend, backend y configuración)  
**Estado:** Obligatorio

**Cambios v1.1:** se agrega §8 con la decisión del ORM (TypeORM), sus motivos y sus consecuencias operativas.

---

## **1. Principio General**

Estas son **reglas y convenciones comunes** que deben seguirse en todo el proyecto. No es un tutorial, son acuerdos del equipo para mantener el código consistente, mantenible y alineado con lo definido en el contrato de API.

---

## **2. Stack Tecnológico**

| Tecnología | Uso | Notas |
| --- | --- | --- |
| **Next.js (App Router)** | Frontend | Mobile-first, arquitectura feature-based |
| **TypeScript** | Todo el proyecto | Strict mode obligatorio. Evitar `any`. Usar tipos explícitos. |
| **Tailwind CSS** | Estilos | Diseño moderno SaaS, mobile-first |
| **Express.js** | Backend API | Modular monolith |
| **PostgreSQL** | Base de datos | Con **TypeORM**. Acceso a datos vía entidades, repositorios y migraciones versionadas (TypeORM CLI). Hoy el proyecto usa `pg` crudo; la migración a TypeORM es el estándar acordado. |
| **pnpm** | Gestor de paquetes | Monorepo con workspaces |
| **Zod** | Validación | Compartido en `packages/shared` |

---

## **3. Data Fetching (Frontend)**

### **Librería obligatoria**

- **Usar [TanStack Query v5](https://tanstack.com/query/latest)** para todo el consumo de la API REST.

### **Configuración inicial**

- Configurar `QueryClientProvider` en el layout raíz de la aplicación.
- Crear un cliente HTTP centralizado en `apps/web/src/lib/api/client.ts`.
- Centralizar las `query keys` en `apps/web/src/lib/api/query-keys.ts`.
- Agregar `@tanstack/react-query-devtools` **únicamente en desarrollo**.

### **Reglas de uso**

| Caso | Acción | Notas |
| --- | --- | --- |
| **Listados, detalles, búsquedas, filtros** | `useQuery` | Incluir `page`, `limit`, `q`, filtros y demás parámetros en la `queryKey`. |
| **Crear, editar, eliminar** | `useMutation` | Usar `invalidateQueries` para refrescar los listados/detalles afectados. |
| **Subida directa a URL prefirmada (PUT a R2 o storage local)** | `fetch` o `axios` directo | **NO usar TanStack Query.** No aplica cacheo ni invalidación. |
| **Estado puramente UI** (modales, tabs, acordeones, dropdowns) | `useState` / `useReducer` | **NO usar TanStack Query.** |

### **Cliente HTTP**

El cliente debe cumplir con lo siguiente:

- **Cookies**: Siempre enviar `credentials: 'include'` para utilizar la cookie `lexora_session` (httpOnly).
- **Base URL**: Apuntar a `/api/v1` (redirección ya configurada).
- **Manejo de errores unificado**: Parsear el formato de error definido en el contrato OpenAPI (`{ error: { code, message, details? } }`).
- **Tipado**: Consumir los tipos generados desde el contrato OpenAPI cuando sea posible.

---

## **4. Autenticación y Seguridad**

| Regla | Descripción |
| --- | --- |
| **Sin tokens en storage** | **NO** guardar tokens en `localStorage`, `sessionStorage` ni `cookies` desde JS. Usar únicamente `lexora_session` httpOnly. |
| **Autenticación por cookie** | Todas las peticiones al backend deben enviar `credentials: 'include'`. |
| **Regla del 404** | Si el usuario no tiene permiso de lectura sobre un recurso, el backend responde **404**, nunca **403**. Esto NO debe "arreglarse" en frontend. |
| **Autorización central** | Nunca duplicar lógica de autorización en el frontend. Confiar en las reglas del backend. |
| **Archivos** | La subida/descarga de documentos **SIEMPRE** pasa por referencias prefirmadas. La validación de acceso ocurre **antes** de emitir la URL. |

---

## **5. Backend (Convenciones)**

| Convención | Regla |
| --- | --- |
| **Arquitectura** | Modular Monolith por dominios de negocio (`auth`, `users`, `models`, `cases`, `documents`, etc.) |
| **Acceso a datos** | Usar **Repositories**. La lógica de negocio va en **Use Cases/Services**. |
| **Autorización** | **Obligatorio** usar el helper central de verificación de acceso para toda consulta privada. |
| **Respuestas** | Seguir el formato de error y códigos definidos en el contrato OpenAPI. |
| **Validación** | Usar **Zod** para validar requests. Compartir esquemas con el frontend desde `packages/shared` cuando aplique. |
| **Migraciones** | Siempre versionadas con **TypeORM CLI** (ver §8). Deben poder aplicarse y revertirse. |

---

## **6. Código y Estructura**

| Regla | Descripción |
| --- | --- |
| **Idioma** | Código, nombres de variables/funciones, rutas y commits en **inglés**. Comentarios solo cuando expliquen un *"por qué"* no obvio. |
| **Componentes** | Feature-based en frontend. Componentes reutilizables van en `shared/`. |
| **Tamaño de archivos** | **Máximo 300 líneas**. Si supera, dividir en hooks, utilidades o subcomponentes. |
| **TypeScript estricto** | Sin `any`. Preferir `interface` para modelos de dominio. |
| **Commits** | Usar **Conventional Commits**. **NO** agregar "Co-Authored-By" ni atribuciones a IA. |

---

## **7. Integración con el Plan**

- **Configuración inicial:** La tarea **LX-173** en **ML-06** se encarga de configurar TanStack Query según lo indicado en este documento.
- **Consumo de API:** Para **ML-07**, **ML-08** y **ML-11** se debe seguir estrictamente estas convenciones al consumir los endpoints.
- **Contrato como fuente de verdad:** Cualquier duda sobre rutas, formatos o respuestas debe resolverse consultando `docs/06_ Lexora - CONTRATO DE API.md` o `docs/api/openapi.yaml`.

---

## **8. Decisión: ORM del Backend — TypeORM**

**Estado:** Aprobado  
**Fecha:** 02/11/2026

### **Decisión**

El acceso a datos del backend se implementa con **TypeORM** sobre PostgreSQL. Las entidades de persistencia, los repositorios y las migraciones se definen con su API.

### **Motivos**

| Motivo | Detalle |
| --- | --- |
| **Ya era el estándar documentado** | `docs/00` §8 y este documento ya fijaban TypeORM. El código actual con `pg` crudo es una desviación a corregir, no una alternativa válida. |
| **Conocimiento previo del equipo** | El equipo ya lo domina. Con un plazo de 44 días, la curva de aprendizaje de otra herramienta se paga en funcionalidad no entregada. |
| **Un solo dueño de migraciones** | Centralizar esquema y migraciones en una sola herramienta elimina el riesgo de drift entre dos historiales. |
| **Escape hatch para SQL crudo** | `.query()` permite resolver consultas puntuales (búsqueda full-text, reportes) sin salir del ORM ni duplicar conexiones. |
| **Modelo de dominio explícito** | Relaciones entre usuarios, jurisdicciones, casos, documentos y modelos de escritos quedan declaradas y tipadas en un solo lugar. |

### **Alternativas descartadas**

| Alternativa | Motivo del descarte |
| --- | --- |
| **Drizzle** | Mejor inferencia de tipos y menor peso en runtime, pero exige tiempo de aprendizaje que el cronograma no tiene. Se reevalúa recién en un proyecto sin estándar previo. |
| **Prisma** | Agrega un schema propio y un paso de generación de cliente; no aporta ventajas sobre una decisión ya tomada y suma superficie de configuración. |
| **`pg` crudo (statu quo)** | Válido para consultas puntuales, pero no ofrece modelo de dominio ni migraciones generadas. Ya derivó en SQL disperso dentro de los services. |

### **Consecuencias operativas (obligatorias)**

1. **Dueño único de migraciones:** TypeORM CLI. Supabase queda únicamente como proveedor de PostgreSQL. Las migraciones existentes en `supabase/migrations/` se consolidan en una migración inicial (`InitSchema`) y no se agregan nuevas en esa carpeta.
2. **Configuración de TypeScript:** habilitar `experimentalDecorators` y `emitDecoratorMetadata` en `tsconfig.json`, e importar `reflect-metadata` una sola vez en el bootstrap de la aplicación.
3. **Proyecto ESM:** el backend usa `"type": "module"` y `module: nodenext`. El CLI clásico basado en `typeorm-ts-node-commonjs` no es compatible; las migraciones se ejecutan con un script propio que usa `tsx`.
4. **Sin `synchronize: true`** en ningún entorno. El esquema cambia solo por migraciones versionadas y reversibles, según la regla de §5.
5. **Entidades encapsuladas:** las entidades TypeORM viven en la capa de persistencia y nunca se exponen hacia la API. La conversión a DTO se hace en el mapper correspondiente.

### **Alcance de la migración**

El módulo `auth` (hoy con `pg` en `src/services/auth.service.ts` y `src/scripts/seed-user.ts`) se migra primero y funciona como implementación de referencia del patrón. Los módulos nuevos se crean directamente con TypeORM.

---

**Nota:** Estas reglas aplican a **todos por igual**. Si surge la necesidad de modificar alguna de ellas, debe discutirse con el equipo y quedar registrado antes de aplicar el cambio.
