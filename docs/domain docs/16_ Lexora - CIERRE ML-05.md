# ML-05 — Cierre de búsqueda y fuentes jurídicas

## Objetivo

Implementar la búsqueda de modelos jurídicos en español con ordenamiento por relevancia y filtros combinables, además del registro de consultas sin resultados. También administrar fuentes jurídicas, asociarlas a modelos, evitar duplicados de URL y devolver las fuentes visibles en el detalle del modelo.

La interfaz visual de búsqueda y administración de fuentes queda fuera de ML-05.

## Rama de trabajo

- Rama creada: `fix/ML-05-busqueda-fuentes`.
- Se creó desde `feat/ML-04-catalogo-modelos` para trabajar los cambios de ML-05 por separado.
- La rama incluye el commit base de ML-04 `fdec8db` (`Completa catálogo base de modelos ML-04`) y el commit de ML-05 `85f29c9` (`Completa búsqueda y fuentes ML-05`).
- La rama `feat/ML-04-catalogo-modelos` conserva únicamente el commit de cierre de ML-04; `fix/ML-02-y-ML-03` no fue reescrita.

## Estado encontrado al comenzar

| Tarea | Estado | Evidencia / pendiente |
|---|---|---|
| LX-040 Búsqueda en español | Implementada | `plainto_tsquery('spanish', ...)` y `search_vector`; falta probar resultados reales con PostgreSQL. |
| LX-041 Relevancia | Implementada | `ts_rank` ordena cuando se indica una consulta. |
| LX-042 Filtros combinables | Implementados | Categoría, jurisdicción, estado y visibilidad se combinan con búsqueda y permisos. |
| LX-043 Consultas sin resultados | Implementada en código | Se registran texto, cantidad, usuario y filtros JSONB; falta validación de persistencia real en PostgreSQL. |
| LX-044 Acentos | Pendiente de verificación | No hay prueba de integración que confirme resultados en ambos sentidos con/sin acentos. |
| LX-045 Tablas y relación | Implementadas en el esquema base | `sources`, `model_sources` y la entidad puente existen; falta validar la migración en PostgreSQL. |
| LX-046 CRUD de fuentes | Implementado | Hay rutas para listar, crear, consultar, editar y eliminar. |
| LX-047 Asociación a modelos | Implementada | Hay rutas de asociación y desasociación; la clave compuesta evita duplicados. |
| LX-048 URL duplicadas | Implementada | Las URL se normalizan y se comparan dentro del ámbito visible para no revelar fuentes privadas. |
| LX-049 Fuentes en detalle | Implementada | El detalle del modelo incluye sus fuentes visibles respetando permisos. |

## Cambios realizados en este pase

- Se confirmó el estado inicial de cada entregable contra rutas, controladores, servicios, entidades, consultas y migraciones.
- Se abrió esta bitácora para documentar el alcance, el avance y los pendientes.
- `ModelListSql` ahora devuelve los filtros que participaron en la consulta y el servicio los persiste como JSONB cuando una búsqueda de texto no devuelve resultados.
- Se agregó la migración `00000000000004_search_log_filters.ts` para añadir `search_logs.filters`.
- Se agregaron esquemas Zod y validación de rutas para crear y editar fuentes.
- Se agregaron pruebas unitarias para filtros registrados, validación de fuentes y configuración de consultas con/sin acentos.
- Se confirmó ML-05 en su propia rama y commit, encima de la base de ML-04.

## Pendiente de validación de integración

- Verificar con PostgreSQL el comportamiento real de búsqueda en español con y sin acentos.
- Verificar en PostgreSQL la persistencia del filtro JSONB y los endpoints de fuentes.

## Pendiente

- Ejecutar la nueva migración de ML-04 y las migraciones de ML-05 en PostgreSQL.
- Probar en una base con datos de ejemplo la búsqueda en español, los acentos, `ts_rank`, los filtros y el índice GIN.
- Probar persistencia de los filtros de consultas sin resultados.
- Verificar en PostgreSQL el CRUD de fuentes, la asociación/desasociación, la detección de duplicados y la visibilidad en el detalle.

## Verificación disponible

`pnpm test` → 51 pruebas aprobadas; `node node_modules/typescript/bin/tsc --noEmit` → sin errores; `git diff --check` → sin errores. Todavía no hay resultados de integración contra PostgreSQL para los endpoints y las consultas de ML-05.

