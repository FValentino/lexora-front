# **Lexora — Registro de Decisiones**

**Versión:** v5
**Fecha:** 22/10/2026
**Última actualización:** 02/11/2026

Este documento registra las decisiones de arquitectura que condicionan el diseño del sistema. Cada decisión incluye el motivo y las alternativas descartadas, para que puedan revisarse con contexto si las circunstancias cambian.

---

## **ADR-001 — Arquitectura de una sola institución**

**Estado:** Aceptada
**Fecha:** 22/10/2026

**Contexto.** La plataforma debe servir a un estudio jurídico con varios abogados que comparten una biblioteca y colaboran en casos. Se evaluó si convenía modelar múltiples instituciones desde el inicio.

**Decisión.** Se implementa una **sola institución**. No existen organizaciones ni columnas `org_id`. El aislamiento se resuelve entre usuarios, no entre instituciones.

**Motivos.**

- El cliente real es un único estudio.
- Multi-tenancy introduce resolución de organización, invitaciones, aislamiento entre tenants y pruebas adicionales, sin aportar valor al alcance del bootcamp.

**Consecuencias.**

- Si en el futuro se necesitara servir a varios estudios, se agrega una entidad organizacional y una columna `org_id` a las tablas de contenido. La migración es directa pero no trivial.
- **La colaboración entre abogados no se ve afectada:** se resuelve con scopes de visibilidad y ACL por caso.

**Alternativas descartadas.**

- Multi-tenancy completo desde el inicio: descartada por costo y ausencia de requisito.

---

## **ADR-002 — Autenticación real, sin ciclo de vida de usuarios**

**Estado:** Aceptada
**Fecha:** 22/10/2026

**Contexto.** Se necesita identificar usuarios porque hay biblioteca compartida y acceso a casos. Se evaluó reducir el trabajo reemplazando el login por usuarios simulados.

**Decisión.** Se implementa **autenticación real** (login, logout, cambio de password) pero se **elimina el ciclo de vida de alta**: sin registro público, sin recuperación de password por email, sin verificación de email.

Los usuarios se crean por **seed** para desarrollo y demo, y por **alta manual del administrador** en operación.

**Motivos.**

- Los usuarios son **datos, no código**. Simularlos no elimina la necesidad de la tabla ni del ACL.
- El costo real no está en el login (un formulario y cuatro rutas) sino en el alta de usuarios.
- Un modo de acceso simulado en producción constituye un bypass de autenticación y contradice el requisito de autorización en el servidor.

**Consecuencias.**

- La ausencia de recuperación de password se compensa con cambio de password para usuarios logueados.
- El administrador debe crear usuarios manualmente.

**Alternativas descartadas.**

- Usuario simulado o modo demo sin autenticación: descartada por riesgo de seguridad.
- Registro público: descartada por no aportar al objetivo del MVP.

---

## **ADR-003 — Acceso mediante scopes de visibilidad**

**Estado:** Aceptada
**Fecha:** 22/10/2026

**Contexto.** Un abogado debe poder compartir lo que carga con el resto del estudio, y también preparar contenido sin publicarlo.

**Decisión.** Cada recurso de contenido (modelos y fuentes) tiene una columna `visibility` con dos valores: `institution` y `private`.

**Motivos.**

- Resuelve la biblioteca compartida con una sola columna, sin tabla de permisos.
- Mantiene el modelo simple para el volumen y el equipo del proyecto.

**Consecuencias.**

- No hay permisos por usuario para contenido de biblioteca. Si en el futuro se requiriera compartir un modelo con una persona específica, habría que agregar una tabla de permisos.

---

## **ADR-004 — El administrador no accede a los casos ajenos**

**Estado:** Aceptada
**Fecha:** 22/10/2026

**Contexto.** Los casos contienen documentos de clientes. El administrador del sistema tiene permisos técnicos para acceder a toda la base.

**Decisión.** El `platform_admin` **no puede leer ni escribir casos de los que no sea miembro**. Su alcance se limita a la gestión de usuarios y a la curación de contenido de biblioteca.

**Motivos.**

- Los casos contienen datos de clientes; el acceso por conveniencia técnica es un riesgo legal y de confianza innecesario.
- Respetar el principio de mínimo privilegio.
- Es una decisión defendible ante el cliente y ante una evaluación.

**Consecuencias.**

- Si un usuario pierde acceso a su cuenta, la recuperación de un caso requiere reasignar la membresía, no un acceso de administrador.
- Se documenta explícitamente para evitar que se interprete como una omisión.

**Alternativas descartadas.**

- Acceso total del administrador: descartada por principio de mínimo privilegio.

---

## **ADR-005 — Carga de archivos directa al almacenamiento**

**Estado:** Aceptada
**Fecha:** 22/10/2026

**Contexto.** Los casos requieren adjuntar documentos PDF. Se evaluó si los archivos deben atravesar el servidor de aplicaciones.

**Decisión.** El cliente solicita una **URL firmada de carga** a la API, sube el archivo **directamente a Cloudflare R2**, y luego confirma la operación. La descarga se realiza con **URL firmada de vigencia corta**, emitida solo tras validar el acceso.

**Motivos.**

- El servidor de aplicaciones no consume memoria ni ancho de banda transfiriendo archivos.
- Es el patrón estándar para almacenamiento de objetos.
- Permite desarrollar sin credenciales de nube mediante una implementación local.

**Consecuencias.**

- La API debe validar el acceso **antes** de emitir cada URL firmada.
- Se requiere una interfaz `StorageAdapter` con dos implementaciones: `R2Storage` y `LocalStorage` para desarrollo.

**Alternativas descartadas.**

- Proxy de archivos a través de la API: descartada por consumo de recursos y menor escalabilidad.

---

## **ADR-006 — Recuperación estructurada antes que búsqueda vectorial**

**Estado:** Aceptada
**Fecha:** 22/10/2026

**Contexto.** El asistente de IA debe responder sobre el contenido jurídico de la plataforma sin inventar información. Se evaluó implementar recuperación vectorial (embeddings).

**Decisión.** Se implementa **recuperación estructurada**: se selecciona el contenido relevante por categoría y búsqueda full-text, y se envía como contexto al proveedor. La recuperación vectorial se evalúa únicamente si el corpus supera ~50 documentos.

**Motivos.**

- Con un corpus de decenas de documentos, la recuperación por palabra clave es suficiente y más explicable.
- Elimina una dependencia, un servicio de embeddings y una capa de infraestructura.
- Facilita la verificación de que el contexto entregado corresponde a fuentes reales.

**Consecuencias.**

- La calidad depende de la estructura de las categorías y de la calidad del contenido cargado.
- El proveedor definitivo se decide durante el nivel N0.

---

## **ADR-007 — Contenido del modelo en Markdown**

**Estado:** Aceptada
**Fecha:** 22/10/2026

**Contexto.** El usuario final necesita descargar el modelo en un formato editable para adaptarlo a su caso.

**Decisión.** El cuerpo del modelo se almacena en **Markdown** y la exportación a **DOCX** se genera al momento de la descarga, mediante la librería `docx`.

**Motivos.**

- Copiar HTML pierde formato y resulta inutilizable para un profesional del derecho.
- Markdown es portable, liviano y exportable a varios formatos.
- Permite mantener una sola fuente de verdad del contenido.

**Consecuencias.**

- Se aceptan las limitaciones de conversión: sin estilos complejos, sin tablas avanzadas.
- Se agrega una fase de pruebas de exportación.

**Alternativas descartadas.**

- Almacenar archivos `.docx` directamente: descartada porque dificulta la búsqueda y el control de versiones del contenido.

---

## **ADR-008 — Enumeraciones como texto validado**

**Estado:** Aceptada
**Fecha:** 22/10/2026

**Contexto.** El modelo requiere campos con valores acotados (estado, visibilidad, tipo de fuente, rol).

**Decisión.** Se utilizan columnas `varchar` con validación mediante esquemas Zod en la capa de aplicación, en lugar de tipos `ENUM` de PostgreSQL.

**Motivos.**

- Agregar un valor a un tipo `ENUM` requiere migración de esquema.
- Los esquemas Zod se comparten entre frontend y backend, evitando divergencia de validación.

**Consecuencias.**

- La integridad del dominio depende de la aplicación, no de la base. Las pruebas deben cubrir los valores inválidos.

---

## **ADR-009 — Riesgos de seguridad documentados y aceptados**

**Estado:** Aceptada
**Fecha:** 22/10/2026

**Contexto.** Un sistema que almacena documentos requiere controles que exceden el alcance del bootcamp.

**Decisión.** Se documentan como **riesgos aceptados** los siguientes controles ausentes:

| Control ausente | Riesgo |
| --- | --- |
| Antivirus de archivos subidos | Distribución de malware entre usuarios |
| Búsqueda de contenido dentro de archivos | No se detecta información sensible en los documentos |
| Registro de auditoría completo | Dificultad para reconstruir accesos |
| Cifrado a nivel de campo | La base de datos no protege campos individuales |
| Doble factor de autenticación | Mayor riesgo ante robo de credenciales |

**Motivos.**

- Estos controles son obligatorios en producción real, pero no en un entorno de demostración con datos ficticios.
- Documentarlos demuestra criterio y permite que un evaluador distinga una omisión de una decisión.

**Consecuencias.**

- La plataforma **no debe usarse con documentos de clientes reales** en su estado actual.
- La sección se traslada al informe final como trabajo futuro obligatorio.

---

## **ADR-010 — Monorepo con frontend y backend separados**

**Estado:** Aceptada
**Fecha:** 22/10/2026

**Contexto.** Se decidió separar la interfaz de la API, en lugar de utilizar un framework fullstack único.

**Decisión.** Se utiliza un **monorepo** con `apps/web` (Next.js), `apps/api` (Express) y `packages/shared` (esquemas y tipos compartidos).

**Motivos.**

- Separación explícita de responsabilidades entre interfaz y API.
- Tipos y esquemas compartidos evitan divergencia de validación entre capas.
- Permite desplegar cada aplicación de forma independiente.

**Consecuencias.**

- Next.js redirige `/api/*` hacia el servicio de Express, de modo que el navegador opera contra un único origen.
- La autenticación reside en la API. El frontend consume `GET /api/me` para renderizado en servidor.
- Se requiere configuración de workspace y de pipeline de compilación para ambos proyectos.

**Alternativas descartadas.**

- Framework fullstack único: descartada por decisión explícita del equipo.

---

## **ADR-011 — TypeORM como ORM del backend**

**Estado:** Aceptada
**Fecha:** 02/11/2026

**Contexto.** El backend necesita una capa de acceso a datos antes de escalar a los módulos de casos, documentos y modelos de escritos. La documentación (`docs/00` §8 y `docs/11` §2) ya declaraba TypeORM, pero el código actual accede a PostgreSQL con `pg` crudo y migraciones administradas por la CLI de Supabase. La decisión debía resolverse antes de sumar tablas, con un plazo de 44 días restantes.

**Decisión.** Se utiliza **TypeORM** sobre PostgreSQL para entidades, repositorios y migraciones. La CLI de TypeORM pasa a ser el **único dueño del esquema**; Supabase queda únicamente como proveedor de PostgreSQL.

**Motivos.**

- Ya era el estándar documentado del equipo; el código con `pg` crudo es una desviación a corregir, no una alternativa.
- El equipo ya domina la herramienta. Con el plazo restante, la curva de aprendizaje de otra librería se paga en funcionalidad no entregada.
- Un solo dueño de migraciones elimina el riesgo de drift entre dos historiales de esquema.
- `.query()` permite resolver SQL puntual (búsqueda full-text, reportes) sin salir del ORM ni abrir conexiones paralelas.
- Las relaciones del dominio (usuarios, jurisdicciones, casos, documentos) quedan declaradas y tipadas en un solo lugar.

**Consecuencias.**

- Las migraciones existentes en `supabase/migrations/` se consolidan en una migración inicial `InitSchema` y no se agregan nuevas en esa carpeta.
- Es obligatorio habilitar `experimentalDecorators` y `emitDecoratorMetadata` en `tsconfig.json`, e importar `reflect-metadata` en el bootstrap.
- El proyecto es ESM (`"type": "module"`, `module: nodenext`), por lo que el CLI basado en `typeorm-ts-node-commonjs` no es compatible: las migraciones se ejecutan con un script propio sobre `tsx`.
- `synchronize` permanece en `false` en todos los entornos.
- Las entidades viven en la capa de persistencia y nunca se exponen hacia la API; la conversión a DTO ocurre en el mapper.
- El módulo `auth` se migra primero y funciona como implementación de referencia del patrón.

**Alternativas descartadas.**

- **Drizzle:** mejor inferencia de tipos y menor peso en runtime, pero exige tiempo de aprendizaje que el cronograma no tiene. Se reevalúa en un proyecto sin estándar previo.
- **Prisma:** agrega un schema propio y un paso de generación de cliente, sin ventajas sobre una decisión ya tomada.
- **`pg` crudo:** válido para consultas puntuales, pero sin modelo de dominio ni migraciones generadas; ya derivó en SQL disperso dentro de los services.
