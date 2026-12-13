# 13 — Informe de estado de las ramas del backend de Lexora (ML-02 a ML-09)

**Documento original:** [13_ Lexora - BRANCH STATUS REPORT.md](./13_%20Lexora%20-%20BRANCH%20STATUS%20REPORT.md). El documento en inglés es la fuente técnica de verdad; este archivo explica su impacto sin traducirlo línea por línea.

**Alcance:** solo ML-02 a ML-09. ML-10 a ML-16 quedan fuera de alcance y no se puntúan. ML-12 (pruebas) queda fuera de alcance y sigue siendo un bloqueo de liberación según los documentos anteriores.

## Qué significa esto en la práctica

Ninguna rama está lista para entregar una versión completa, y ninguna tarea está cerrada. La consecuencia concreta es que hoy no se puede demostrar un recorrido de usuario que empiece en el login, siga en la biblioteca de modelos y termine en un caso. Para el equipo, la integración no es un comando de fusión: es una decisión de arquitectura pendiente.

Las cinco ramas se reparten tres zonas de trabajo:

| Rama | Qué contiene realmente |
| --- | --- |
| `main` y `develop` | El mismo commit inicial `30b16be`: cuatro archivos de andamiaje, sin aplicación. |
| `ramaMartin` (`9939075`) | Base de datos y autenticación, gestión de usuarios y catálogo de modelos hasta ML-04. |
| `feat/ML-05-busqueda-fuentes` (`484c088`, `9110960`) | Todo lo anterior, más búsqueda en español, fuentes, asociaciones y registro de búsquedas sin resultados. |
| `feat/casos-y-membresias` (`fe8f2d2`) | Casos y membresía con acceso directo a PostgreSQL, pero sin el catálogo ML-04 y con la lectura de cookies rota. |

El mejor resultado por rama en el conjunto analizado es 75.00 % (ML-04 en `ramaMartin` y en la rama de búsqueda). Si se tomase la mejor rama para cada tarea, el techo sería 33.85 %. Ese número bajo es la prueba de que sumar tareas no alcanza: falta unificar contratos antes.

## Los números que importan

Porcentaje por tarea, en el orden `main` | `develop` | `ramaMartin` | `feat/ML-05-busqueda-fuentes` | `feat/casos-y-membresias`:

| Tarea | main | develop | ramaMartin | ML-05 | casos-y-membresias |
| --- | ---: | ---: | ---: | ---: | ---: |
| ML-02 | 0 | 0 | 37.50 | 37.50 | 43.75 |
| ML-03 | 0 | 0 | 56.25 | 50.00 | 31.25 |
| ML-04 | 0 | 0 | 75.00 | 75.00 | 0 |
| ML-05 | 0 | 0 | 43.75 | 62.50 | 6.25 |
| ML-06 | 0 | 0 | 0 | 0 | 0 |
| ML-07 | 0 | 0 | 0 | 0 | 0 |
| ML-08 | 0 | 0 | 0 | 0 | 0 |
| ML-09 | 0 | 0 | 16.67 | 16.70 | 33.33 |
| **Promedio de las 8 tareas** | **0.00** | **0.00** | **28.65** | **30.21** | **14.32** |
| **Solo backend (ML-02/03/04/05/09)** | **0.00** | **0.00** | **45.83** | **48.34** | **22.92** |

El cálculo es `(PASS + 0.5 × PARTIAL) / cantidad de chequeos`. Una tarea solo se considera cerrada cuando todos sus chequeos son PASS; eso no ocurre en ninguna rama. En ninguna hay archivos de prueba ni una carpeta `app/`.

## Por qué la base de datos es el problema central

Una migración es la receta que transforma una base vacía en la base que la aplicación espera. En este proyecto las recetas están repartidas en cuadernos distintos: hay instrucciones que se pisan, una tabla de jurisdicciones escrita con error y una rama que graba una columna (`owner_id`) que la receta no define (`created_by`). Es como mudarse con tres listas de muebles que no coinciden: en la casa vieja todo parece estar, pero en la casa nueva nadie sabe qué mueble falta. Además, TypeORM tiene su lista de migraciones vacía, así que para él esos archivos no existen.

La conexión a la base tiene un problema invisible parecido. Un pooler funciona como la recepción de un edificio: en lugar de contratar una persona por cada visitante, reutiliza un grupo pequeño de recepcionistas. Con el Session Pooler, la aplicación mantiene su puesto de trabajo durante toda su vida; con el Transaction Pooler, solo lo usa durante cada consulta. Hoy el código lee una URL de entorno sin declarar cuál de los dos modos usa ni si hay TLS. Puede funcionar en desarrollo y fallar en producción. La decisión correcta para este backend es Session Pooler para la aplicación y conexión directa solo para migraciones.

La consecuencia de no decidirlo es que un cambio aparentemente local —agregar una columna o subir a producción— puede romper el arranque en otro ambiente. Eso explica por qué el orden de integración importa más que la cantidad de código acumulado.

## Orden recomendado

1. Tomar `feat/ML-05-busqueda-fuentes` como base: contiene a `ramaMartin` y por eso conserva ML-04.
2. Migrar solo ML-09 desde `feat/casos-y-membresias`, con el esquema canónico de `case_members` y la autenticación compartida.
3. Antes de trabajar en pantallas, fijar un único `DataSource`, migraciones reversibles, pooler, autorización centralizada y DTOs con mappers.
4. Cerrar ML-02 a ML-05 y ML-09, y recién después ML-06 a ML-08 contra una única ruta de login.

La decisión de no fusionar la rama de casos tal cual tiene un costo: hay que reescribir sus controladores sobre la base elegida. El costo de hacerlo igual es peor: se pierde el catálogo y aparece una segunda forma de acceder a la base.

## Cumplimiento de AGENTS.md

La guía global exige una única instancia de `DataSource`, configuración solo por variables de entorno, entidades de ORM confinadas a persistencia, DTOs con mappers junto a los tipos, carpetas por feature en kebab-case, archivos de hasta 300 líneas y documentación acompañante para módulos complejos. Ninguna de esas condiciones se cumple hoy en las ramas funcionales. Los cambios propuestos y las rutas destino están detallados en la sección `Global AGENTS.md compliance` del documento original.

Además, `AGENTS.md:32` pide cargar la skill `typeorm-backend-standards` para trabajar con la capa de base de datos. El registro del proyecto no la incluye, así que se aplicó el protocolo del registro: `skill_resolution: none`. No se cargó ninguna skill adicional porque este informe es solo documentación de lectura.

## Criterios de cierre

Los criterios son los mismos que en el documento original y se verifican sobre el commit resultante de la integración.

- [ ] Cada cifra de la matriz coincide con la tabla verificada y ninguna tarea aparece como cerrada en ninguna rama.
- [ ] La base de integración es `feat/ML-05-busqueda-fuentes` y las evidencias de ML-04 y ML-05 siguen accesibles después de migrar ML-09.
- [ ] Se exporta un único `DataSource` desde `backend/shared/database/data-source.ts`, se inicializa una sola vez, usa TLS y tamaño de pool desde variables de entorno; la aplicación usa Session Pooler y las migraciones usan conexión directa.
- [ ] Las migraciones son migraciones reversibles de TypeORM: aplicar y deshacer dos veces sobre una base limpia termina sin errores y sin cadenas duplicadas o con errores de escritura.
- [ ] El código de casos usa solamente `created_by` y `case_members`; no quedan `owner_id`, `case_collaborators` ni `public.cases.collaborators`.
- [ ] La lectura de cookies, la identidad autenticada, la distinción entre dueño y miembro y la política de 404 provienen de una sola capa de autorización compartida y están montadas en todas las rutas de casos y modelos.
- [ ] `POST /api/auth/login` es la única ruta de login acordada y la usan tanto el backend como el frontend.
- [ ] Los controladores devuelven DTOs desde `backend/features/<feature>/types/`; ninguno devuelve entidades de ORM ni filas crudas de `result.rows`.
- [ ] Todos los archivos `.ts` tienen 300 líneas o menos y los módulos complejos cuentan con sus archivos `.md` y `.es.md`.
- [ ] No queda ninguna credencial de administrador fija en ninguna rama y la siembra falla de inmediato si faltan las variables de entorno.
- [ ] La evidencia de aislamiento bloqueante se adjunta antes de autorizar cualquier liberación.
- [ ] La revisión confirma que no se modificó ningún archivo, rama, índice ni área de trabajo del repositorio para producir este informe.
