# **Lexora — Alcance y Decisiones del MVP**

**Versión:** v4 (baseline cerrado)
**Fecha:** 22/10/2026
**Estado:** Aprobado por el equipo
**Entrega final del bootcamp:** 5 de diciembre de 2026

---

## **1. Resumen ejecutivo**

Lexora es una plataforma web para estudios jurídicos que centraliza modelos de escritos, requisitos procesales y fuentes verificables. Un abogado busca un trámite, encuentra el modelo correcto, entiende qué necesita para usarlo, descarga un documento editable y puede contrastar cada dato con su fuente.

El sistema opera en **una sola institución** (el estudio), con usuarios autenticados que comparten una biblioteca común y pueden colaborar en casos concretos otorgando acceso explícito a otros abogados.

El asistente de IA es un **módulo independiente**: si se desactiva, la biblioteca sigue funcionando. La IA nunca es la fuente de verdad; las fuentes jurídicas lo son.

---

## **2. Contexto**

**Cliente real:** abogada de Corrientes, Argentina. Valida necesidades y los primeros contenidos.

**Jurisdicción inicial:** Corrientes, Argentina.

**Problema:** la información jurídica está dispersa entre sitios oficiales, libros, plataformas y documentos propios, lo que dificulta encontrar el modelo pertinente, verificar su vigencia e identificar los requisitos del procedimiento.

**Rama del derecho:** [INSERTAR — pendiente de definición con la abogada, fecha límite 28/10].

---

## **3. Objetivos medibles del MVP**

El MVP se considera útil si un abogado puede:

1. Encontrar un modelo pertinente en **menos de 2 minutos** desde el login.
2. Identificar finalidad, requisitos y documentación del modelo **sin salir de la ficha**.
3. Acceder a las fuentes jurídicas asociadas y distinguir contenido orientativo de información respaldada.
4. Descargar el modelo en un formato editable (**DOCX**) listo para adaptar.
5. Compartir un caso con otro abogado y que este vea los documentos **en la misma sesión**.
6. Distinguir contenido revisado de contenido sin revisar.

---

## **4. Arquitectura de acceso**

### **4.1. Un solo nivel organizacional**

**Sin multi-tenancy.** La plataforma sirve a un único estudio jurídico. No existen organizaciones ni aislamiento entre instituciones.

> **Criterio de diseño:** si en el futuro se necesitara servir a varios estudios, se agrega una entidad organizacional. Hoy no se construye. Ver `05_ DECISIONES.md`, ADR-001.

### **4.2. Todo requiere autenticación**

No hay contenido accesible sin sesión. La razón es que la biblioteca compartida contiene material privado del estudio y los casos contienen datos de clientes.

### **4.3. Rol del sistema**

| Rol | Descripción |
| --- | --- |
| `platform_admin` | Miembro del equipo de desarrollo. Gestiona usuarios y puede curar cualquier contenido. **No ve casos de los que no sea miembro.** |
| `abogado` | Usuario del estudio. Gestiona la biblioteca compartida (crea y edita contenido), gestiona sus propios casos y participa en casos donde fue agregado. |

**Decisión de privacidad:** el administrador **no accede a casos privados** salvo que sea miembro del caso. Es una decisión deliberada, no un descuido. Ver `05_ DECISIONES.md`, ADR-004.

### **4.4. Alcance de autenticación**

**Se implementa:**

- Login y logout con sesión persistente (cookie `httpOnly`).
- Cambio de password para el usuario logueado.
- Usuarios cargados por seed (4-6 abogados ficticios para desarrollo y demo).
- Listado y alta de usuarios por parte del administrador.

**NO se implementa (fuera de alcance):**

- Registro público (nadie se da de alta por su cuenta).
- Recuperación de password por email.
- Verificación de email.
- Onboarding guiado.
- Autenticación con proveedores externos (OAuth).

> **Justificación:** el alta de usuarios es una operación administrativa, no un flujo de producto. Se resuelve con seed y alta manual, eliminando todo el ciclo de vida de autenticación. Ver `05_ DECISIONES.md`, ADR-002.

---

## **5. Modelo de visibilidad del contenido**

Cada recurso tiene un **scope** que determina quién puede verlo y quién puede editarlo.

| Scope | Quién lee | Quién escribe |
| --- | --- | --- |
| `institution` | Todos los usuarios autenticados del estudio | El creador, o un `platform_admin` |
| `private` | Solo el creador | Solo el creador |

**Aplicación por tipo de recurso:**

- **Modelos, fuentes y categorías:** por defecto `institution`. Un abogado que carga un modelo lo ve todo el estudio. También puede guardarlo como `private` mientras lo prepara.
- **Casos:** siempre privados al inicio. Se comparten explícitamente.
- **Documentos:** si pertenecen a un caso, heredan su visibilidad. Si no pertenecen a ningún caso, solo los ve quien los subió.

### **5.1. Acceso a casos (ACL explícita)**

Un caso se comparte con personas específicas, no con todo el estudio.

```
cases          (id, title, description, created_by, timestamps)
case_members   (case_id, user_id, member_role, added_by, created_at)
```

| Rol en el caso | Permisos |
| --- | --- |
| `owner` | Gestiona el caso y su membresía. Agrega y quita colaboradores. |
| `collaborator` | Lee el caso, sube y descarga documentos. No gestiona la membresía. |

**Reglas:**

1. Solo el `owner` de un caso puede modificar `case_members`.
2. Al revocar el acceso a un usuario, este pierde acceso al caso y a sus documentos de inmediato.
3. Un usuario agregado como colaborador puede descargar los documentos existentes del caso.
4. Los documentos con `case_id` derivan su visibilidad de la membresía del caso, no de un permiso propio.

---

## **6. Alcance funcional**

### **6.1. Incluido en el MVP**

**Módulo A — Biblioteca compartida**

1. Listado de modelos con paginación.
2. Búsqueda full-text en español.
3. Filtros por rama, jurisdicción y tipo.
4. Ficha de modelo: finalidad, cuándo usarlo, limitaciones, requisitos, documentación, jurisdicción, estado de revisión, autor y fecha de última revisión.
5. Asociación de fuentes jurídicas a cada modelo (relación N:M).
6. Alta, edición y cambio de visibilidad de modelos por parte de los abogados.

**Módulo B — Fuentes jurídicas**

7. Registro de fuentes con tipo (legislación, jurisprudencia, doctrina, link de interés, bibliografía), organismo, URL, jurisdicción y fecha.
8. Registro de procedencia, fecha de publicación y fecha de última revisión.
9. Asociación y desasociación de fuentes respecto de modelos.

**Módulo C — Exportación**

10. Descarga del modelo en formato **DOCX**.
11. Copia del texto del modelo al portapapeles.

**Módulo D — Casos y documentos**

12. Alta, edición y archivo de casos.
13. Subida de documentos PDF a un caso (máximo 10 MB por archivo).
14. Descarga de documentos mediante URL firmada de vigencia corta.
15. Gestión de acceso al caso: agregar y revocar colaboradores.
16. Eliminación de documentos por parte del uploader o del `owner` del caso.

**Módulo E — Administración**

17. Gestión de usuarios: listado y alta.
18. Categorías dinámicas: creación de ramas y trámites sin cambios de esquema.
19. Marcado de contenido como revisado (`reviewed_at`, `reviewed_by`).
20. Visibilidad de contenido con y sin revisión.

**Módulo F — Asistente de IA**

21. Explicar un modelo (nivel 1).
22. Adaptar un modelo a una jurisdicción o necesidad (nivel 2).
23. Preguntar sobre el corpus de modelos y fuentes (nivel 3, condicional).
24. Toda respuesta incluye citas a fuentes verificables o una negativa explícita.

**Módulo G — Observabilidad básica**

25. Registro de búsquedas sin resultados.

### **6.2. Fuera de alcance (non-goals)**

Queda explícitamente excluido del MVP:

| Excluido | Motivo |
| --- | --- |
| Multi-tenancy (varios estudios) | Decisión de alcance: una sola institución |
| Registro público de usuarios | El alta es administrativa |
| Recuperación de password por email | Cambio de password logueado es suficiente |
| Verificación de email | No aporta al objetivo del MVP |
| Gestión avanzada de expedientes (estados, plazos, partes) | Un caso es un contenedor de documentos, no un expediente judicial |
| Búsqueda dentro del texto de los PDFs | Requiere OCR e indexado: proyecto independiente |
| Versionado de documentos | No fue solicitado |
| Antivirus de archivos subidos | Documentado como riesgo; obligatorio en producción real |
| Notificaciones y alertas | No aporta al flujo principal |
| Métricas y analíticas avanzadas | Solo se registran búsquedas sin resultado |
| Pagos y planes | No aplica al alcance |
| Integraciones con sistemas judiciales | Fuera del alcance del bootcamp |
| Internacionalización | Un solo idioma: español (Argentina) |
| Envío de documentos de casos a la IA | Confidencialidad: no se procesan documentos de clientes |

> **Regla de control de alcance:** cada funcionalidad nueva debe responder *"¿esto le acerca el modelo correcto al abogado más rápido?"*. Si la respuesta es no, queda fuera del MVP.

---

## **7. Asistente de IA — alcance por niveles**

La IA se incorpora como **módulo independiente**. La biblioteca no depende de ella.

| Nivel | Funcionalidad | Duración estimada | Condición |
| --- | --- | --- | --- |
| **N0** | Investigación: elección de proveedor, costos, formato de salida estructurada y evaluación | 2 días | Se ejecuta siempre |
| **N1** | Explicar un modelo: recibe un modelo y sus fuentes, responde su finalidad, uso y puntos a revisar | 3-4 días | Núcleo obligatorio |
| **N2** | Adaptar un modelo: recibe instrucciones y devuelve un borrador con cambios señalados | 3-5 días | Se evalúa tras N1 |
| **N3** | Preguntar sobre el corpus: consulta libre sobre los modelos y fuentes disponibles | 4-5 días | **Stretch — primer recorte si algo se atrasa** |

### **7.1. Principios del módulo**

1. **Fundamentado, no generativo libre.** Las respuestas se construyen sobre contenido recuperado del corpus. Si no hay evidencia, el sistema responde que no encontró información suficiente.
2. **Citas verificables.** Toda respuesta incluye referencias a identificadores de fuentes existentes. Una cita que no existe se descarta y la respuesta se marca como no confiable.
3. **Sin documentos de clientes.** No se envían documentos subidos por usuarios al proveedor de IA en el MVP.
4. **Sin sustituto del criterio profesional.** La interfaz presenta el asistente como herramienta de apoyo, con aviso visible.
5. **Recuperación estructurada antes que vectorial.** Con un corpus pequeño, la recuperación por categoría y palabra clave es suficiente. La recuperación vectorial se evalúa únicamente si el corpus supera ~50 documentos.

### **7.2. Contrato de salida**

```json
{
  "answer": "string",
  "citations": ["source_id"],
  "refused": false
}
```

### **7.3. Condiciones de operación**

- Límite de solicitudes por usuario.
- Tope de tokens de contexto y de salida.
- Límite de costo configurado en el proveedor.
- Registro de metadatos de uso (tipo de operación, modelo, tokens) sin registrar el texto del usuario.
- Aviso visible de que la respuesta requiere revisión profesional.

### **7.4. Definition of Done del módulo de IA**

Un conjunto de evaluación de ~20 preguntas con fuente esperada, ejecutado por script, con tasa de acierto medida y registrada.

---

## **8. Stack tecnológico**

| Capa | Tecnología | Motivo |
| --- | --- | --- |
| Frontend | Next.js (App Router) + TypeScript + Tailwind CSS | Estándar del equipo; server rendering y rutas integradas |
| Backend | Node.js + Express + TypeScript | Separación explícita de responsabilidades API/UI |
| Base de datos | PostgreSQL + TypeORM | Estándar del equipo; migraciones versionadas |
| Búsqueda | PostgreSQL full-text search, configuración `spanish`, índice GIN | Sin dependencias externas para el volumen del proyecto |
| Almacenamiento | Cloudflare R2 (compatible con S3) | Cargas directas desde el cliente, sin pasar por el servidor |
| Exportación | Librería `docx` desde contenido Markdown | Formato editable requerido por el usuario final |
| IA | Proveedor a definir en N0 | Ver `05_ DECISIONES.md`, ADR-006 |
| Deploy | Vercel (frontend) + Render o Railway (API) + Neon (base de datos) | Despliegue simple y gratuito para el alcance |

**Estructura del repositorio:**

```
lexora/
├── apps/
│   ├── web/        # Next.js — interfaz
│   └── api/        # Express — API
├── packages/
│   └── shared/     # Esquemas Zod y tipos compartidos
└── pnpm-workspace.yaml
```

**Decisión de integración:** Next.js redirige `/api/*` hacia el servicio Express, de modo que el navegador opera contra un único origen. Esto elimina la configuración de CORS y permite cookies de sesión sin fricción.

---

## **9. Seguridad y datos**

| Aspecto | Decisión |
| --- | --- |
| Sesión | Cookie `httpOnly`, `SameSite=Lax`, `Secure` en producción |
| Password | Hash con algoritmo moderno (bcrypt o argon2) |
| Autorización | Validada en el servidor en cada operación. Nunca solo en la interfaz |
| Archivos | Carga directa al almacenamiento con URL firmada. Bucket privado |
| Descarga | URL firmada de vigencia corta. Sin URLs públicas permanentes |
| Cifrado | En tránsito (TLS) y en reposo (proporcionado por el almacenamiento) |
| Datos de prueba | Ficticios. Ver sección 9.1 |
| Retención | Política documentada de eliminación de documentos |

### **9.1. Política de datos para desarrollo y demo**

- Se utilizan **exclusivamente datos ficticios**.
- El estudio, los abogados y los casos de la demo son inventados.
- Los números de expediente de la demo son ficticios.
- **No se utilizan documentos reales ni "anonimizados" de la vida real.** La profesional de referencia es conocida en su jurisdicción y la exposición accidental de datos semi-reales es un riesgo evitable.
- El entorno de demostración se identifica visualmente como tal.

> **Riesgo aceptado:** no se implementa antivirus ni análisis de contenido en archivos subidos. En un entorno de producción real esto es obligatorio. Ver `05_ DECISIONES.md`, ADR-009.

---

## **10. Equipo y responsabilidades**

| Rol | Responsabilidad | Módulos |
| --- | --- | --- |
| Arquitectura y IA | Diseño técnico, módulo de IA (N0-N3), revisión de cambios, despliegue | Módulo F, infraestructura |
| Backend | Autenticación, usuarios, modelos, fuentes, categorías | Módulos A, B, E |
| Frontend | Biblioteca, ficha de modelo, workspace, casos | Módulos A, C, D |
| Calidad y contenido | Casos y documentos, carga de contenido, pruebas, documentación, guion de demo | Módulo D, pruebas, documentación |

---

## **11. Criterios de éxito del MVP**

El MVP se considera validado cuando:

1. Un abogado autenticado encuentra un modelo por búsqueda o filtro.
2. Consulta los requisitos y la documentación registrados del modelo.
3. Identifica y abre las fuentes relacionadas.
4. Descarga el modelo en DOCX.
5. Un abogado comparte un caso con otro, y el segundo ve los documentos correctamente.
6. Al revocar el acceso, el segundo usuario deja de ver el caso.
7. Un usuario sin permisos no puede modificar contenido que no le corresponde.
8. El sistema distingue contenido revisado de contenido sin revisar.
9. El asistente responde con citas verificables o declara no tener evidencia suficiente.
10. La interfaz permite completar el flujo principal sin dificultades relevantes.

---

## **12. Riesgos y planes de contingencia**

| Riesgo | Impacto | Mitigación | Corte asociado |
| --- | --- | --- | --- |
| El contenido jurídico llega tarde | Alto | Curar contenido desde fuentes oficiales de Corrientes; marcar como sin revisar | Reducir la demo a 3 modelos validados |
| La IA se atrasa | Medio | Módulo independiente | Cortar N3, luego N2, conservar N1 |
| El aislamiento por caso falla | Alto | Pruebas de autorización dedicadas | Bloquea la entrega: es prioritario sobre cualquier feature |
| El alcance crece | Alto | Regla de control de alcance (sección 6.2) | Revisión semanal del alcance |
| Complejidad del archivero de documentos | Medio | Caso como contenedor simple; sin búsqueda dentro de PDF | Reducir a subida y descarga sin gestión avanzada |
| Falta de capacidad del equipo | Alto | Prioridades fijas por semana | Cortar IA y luego archivero avanzado |

---

## **13. Fechas comprometidas**

| Fecha | Hito |
| --- | --- |
| **28/10** | Definición de rama, trámites y lista de modelos con la abogada |
| **4/11** | Entrega de modelos crudos y fuentes por parte de la abogada |
| **18/11** | Validación del contenido por parte de la abogada |
| **25/11** | Feature freeze |
| **3/12** | Code freeze |
| **5/12** | Presentación final |

---

## **14. Decisiones pendientes**

| Pendiente | Responsable | Fecha límite |
| --- | --- | --- |
| Rama del derecho prioritaria | Abogada | 28/10 |
| Trámites y modelos iniciales (3 a 5) | Abogada | 28/10 |
| Autorización de uso de los modelos | Abogada | 28/10 |
| Proveedor de IA | Arquitectura | Durante N0 |
| Confirmación escrita del alcance por parte de la abogada | Equipo | 28/10 |

---

## **15. Documentos relacionados**

| Documento | Contenido |
| --- | --- |
| `01_ Lexora - PROPUESTA DE SOLUCION.md` | Problema, propuesta de valor, visión |
| `02_ Lexora - ERS.md` | Especificación de requisitos del software |
| `03_ Lexora - PLANIFICACION DE PROYECTO.md` | Fases, cronograma y organización |
| `04_ Lexora - MODELO DE DATOS.md` | Esquema relacional, migraciones y estrategia de autorización |
| `05_ Lexora - DECISIONES.md` | Registro de decisiones de arquitectura |
| `06_ Lexora - CONTRATO DE API.md` | Endpoints, contratos y códigos de respuesta (especificación OpenAPI en `docs/api/`) |
| `07_ Lexora - PLAN DE PRUEBAS.md` | Estrategia de pruebas y casos de aislamiento |
| `08_ Lexora - INVESTIGACION IA.md` | Resultado del nivel N0 |
| `09_ Lexora - OBJETIVOS Y TAREAS.md` | Objetivos, desglose de tareas y reparto por integrante |