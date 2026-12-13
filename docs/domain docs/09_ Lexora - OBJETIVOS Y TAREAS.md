# **Lexora — Plan de Trabajo Simplificado**

**Versión:** v7 — Lotes ejecutables por feature slice (front + back juntos)  
**Fecha:** 22/10/2026  
**Ventana de trabajo:** 44 días (22/10 al 5/12/2026)  
**Equipo:** 4 integrantes

> **Importante:** Si un endpoint nuevo lo va a usar el frontend, ese trabajo va **en el mismo lote**. No se deja para después.  
> **Nunca se recortan:** ML-03 (autorización) y ML-12 (pruebas de aislamiento). Son **BLOQUEANTES**.

## ML-01 | Fundación (LX-001 a LX-015)

**Responsable:** Todo el equipo | **Cierre ideal:** 26/10 | **Prioridad:** Crítica

El objetivo de este lote es armar la **base** del proyecto. Antes de hacer cualquier cosa de auth o admin, esto tiene que estar listo.

| Tarea | Nombre | Explicación sencilla | Cómo hacerlo | Listo cuando... |
|---|---|---|---|---|
| LX-001 | Crear repositorio con `apps/web`, `apps/api`, `packages/shared` | Separar frontend (Next.js), backend (Express) y código compartido (tipos, utilidades). | Crear las 3 carpetas, inicializar cada una y que compartan código desde `packages/shared`. | Se puede importar algo de `packages/shared` desde `web` y desde `api`. |
| LX-002 | Configurar workspace de paquetes | Poder instalar todo con un solo comando y que las apps se vean entre ellas. | Configurar `pnpm-workspace.yaml` para que reconozca las 3 carpetas. | `pnpm install` funciona y las apps se comunican correctamente. |
| LX-003 | TypeScript estricto | Menos errores a futuro al obligar a tipar todo. | Activar "strict": true en todos los tsconfig.json. | El proyecto compila sin usar any sin razón. |
| LX-004 | ESLint + Prettier compartidos | Tener reglas iguales para todo el equipo. | Crear una config compartida en packages/ e importarla en web y api. | Todos los archivos pasan el lint y se formatean igual. |
| LX-005 | Convenciones (nombres, ramas, commits) | Acordar cómo nombrar archivos, ramas (feat/..., fix/...) y commits. | Escribir estas reglas en README.md o en un archivo CONTRIBUTING.md. | El equipo lo conoce y se aplica desde el inicio. |
| LX-006 | Estructura por dominio/feature | Organizar el código para que sea fácil de encontrar. | En api/ organizar por dominio (usuarios, casos, etc). En web/ organizar por funcionalidad (biblioteca, login, etc). | Cada cosa nueva sabe dónde ir sin dudarlo. |
| LX-007 | Scripts para correr todo junto | Poder levantar frontend y backend con un solo comando. | Agregar script con concurrently (o similar) en el package.json raíz. | Con pnpm dev se levantan ambas apps al mismo tiempo. |
| LX-008 | Documentar en README | Que cualquiera pueda clonar e iniciar el proyecto. | Explicar cómo instalar, variables, levantar dev, etc. | Clonar y seguir el README permite levantar el proyecto. |
| LX-009 | Prefijo de rutas API | Definir que todas las rutas del backend empiecen con /api/... | Acordar y documentar el prefijo (ej: /api/auth, /api/models). | Todas las rutas siguen ese prefijo. |
| LX-010 | Respuestas y errores | Uniformar cómo responde la API (éxito/error). | Crear un formato tipo { success, data?, error? } y códigos HTTP correctos. | Cualquier endpoint responde con ese formato. |
| LX-011 | Contrato de auth | Definir cómo funciona la sesión (cookies httpOnly, expiración, redirección). | Acordarlo y dejarlo escrito para seguirlo después. | Queda claro qué se va a implementar en ML-02. |
| LX-012 | Contrato OpenAPI (docs/api/) | Tener todo documentado. (Ya marcado como hecho) | Verificar que el contrato esté completo y congelado. | El contrato no se cambia a menos que sea necesario y acordado. |
| LX-013 | Redirección /api/* (Next -> Express) | Que desde el front se llame a /api/... y llegue al backend. | Configurar rewrites en next.config.js para redirigir esas llamadas a Express. | Llamar a /api/health desde el front llega al backend. |
| LX-014 | Variables de entorno | Separar config por ambiente. | Crear .env.example con todas las variables, y usar .env local. | Hay ejemplo y nada sensible está hardcodeado. |
| LX-015 | CI (tipos, lint, build) | Evitar subir código roto. | Configurar workflow (ej: GitHub Actions) que corra typecheck, lint y build. | El CI falla si hay errores de tipos o el build no pasa. |

## ML-02 | Infra DB + Auth (LX-016 a LX-024, LX-027)

**Responsable:** Martín  
**Cierre:** 30/10

Acá es donde empieza autenticación. El objetivo es poder loguearse, mantener sesión y proteger rutas.

| Tarea | Nombre | Explicación sencilla | Cómo hacerlo | Listo cuando... |
|---|---|---|---|---|
| LX-016 | Conexión a BD con pooling | Conectarse a la base de datos de forma eficiente. | Configurar conexión (Postgres) con pool de conexiones. Crear una única instancia reutilizable. | La app se conecta y no se crean 100 conexiones por request. |
| LX-017 | Migraciones | Poder crear/actualizar tablas sin tocar la BD a mano. | Configurar herramienta de migraciones (ej: node-pg-migrate, knex, etc). | Se pueden correr up y down de migraciones. |
| LX-018 | Migración extensión UUID | Usar IDs únicos seguros. | Crear migración para habilitar uuid-ossp o pgcrypto. | Se pueden generar UUIDs en las tablas. |
| LX-019 | Tablas users y jurisdictions + seed Corrientes | Crear usuarios y la jurisdicción base. | Crear migración con campos necesarios (email, password hash, rol, etc) e insertar "Corrientes". | Existen ambas tablas con datos iniciales. |
| LX-020 | Documentar migraciones/reversión | Saber cómo volver atrás si algo falla. | Documentar comandos en README o docs/. | Cualquiera puede revertir una migración siguiendo los pasos. |
| LX-021 | Endpoint de login con hash | Validar usuario y contraseña de forma segura. | Crear POST /api/auth/login. Comparar contraseña con hash (bcrypt/argon2). Nunca guardar contraseñas en texto plano. | Con credenciales correctas responde OK, con incorrectas responde error. |
| LX-022 | Cookie de sesión httpOnly + SameSite | Guardar sesión en una cookie que no sea accesible por JS. | Al loguearse, setear cookie con HttpOnly, Secure (en prod), SameSite=Lax/Strict. | La cookie no se ve desde document.cookie y se envía correctamente. |
| LX-023 | Logout y usuario actual | Poder cerrar sesión y saber quién está logueado. | Crear POST /api/auth/logout (borra cookie) y GET /api/auth/me (devuelve usuario o 401). | Se puede desloguear y /me funciona con sesión válida. |
| LX-024 | Middleware de autenticación | Proteger rutas que requieran estar logueado. | Crear middleware que chequee la cookie/sesión y bloquee o deje pasar. | Una ruta protegida sin sesión devuelve 401, con sesión deja pasar. |
| LX-027 | Seed de usuarios de desarrollo | Tener usuarios para probar rápido. | Crear seed con usuarios (ej: admin y usuario común) con sus hashes. | Se pueden loguear con esos usuarios en local. |

**Resultado:** Ya tenés login, sesión, logout y protección básica funcionando. Ahí es donde arranca lo que preguntaste.

## ML-03 | Usuarios + Autorización central (LX-025 a LX-032)

**Responsable:** Martín  
**Cierre:** 01/11

Acá se centraliza TODO lo de permisos. Esto es bloqueante. La regla clave: si no tenés permiso para ver algo, la API debe responder 404 (no 403) para no dar pistas de que ese recurso existe.

| Tarea | Nombre | Explicación sencilla | Cómo hacerlo | Listo cuando... |
|---|---|---|---|---|
| LX-025 | Cambio de contraseña | Permitir cambiarla estando logueado. | Endpoint para cambiar contraseña pidiendo la actual y la nueva. Validar y hashear la nueva. | Se puede cambiar con contraseña correcta y falla con la incorrecta. |
| LX-026 | Gestión de usuarios (solo admin) | Que solo un administrador cree/active/desactive usuarios. | Endpoints para listar/crear/activar usuarios protegidos con rol admin. | Un usuario común recibe 403/404 según política al intentar hacerlo, un admin sí puede. |
| LX-028 | Helper central de autorización | Unificar las reglas en un solo lugar. | Crear canRead, canWrite, isAdmin, etc. Todos los endpoints deben usarlo (obligatorio). | No hay if (rol === 'admin') duplicados por todos lados, todo pasa por este helper. |
| LX-029 | Visibilidad institution / private | Algunos modelos son para la institución, otros privados. | Agregar campo visibility y aplicar filtro según usuario/sesión. | Un modelo privado solo lo ve quien corresponde, uno institution lo ven los autorizados. |
| LX-030 | Verificación de membresía a casos | Saber si alguien pertenece a un caso. | Chequear tabla case_members para ver si el usuario es miembro (o dueño). | Se bloquea el acceso a casos si no es miembro. |
| LX-031 | Política: sin permiso -> 404 | Ocultar existencia de recursos ajenos. | En lugar de "No tenés permiso", devolver 404 Not Found. Aplicar esto SIEMPRE. | Al intentar ver un modelo/caso privado ajeno, la API responde 404. |
| LX-032 | Patrón obligatorio documentado con ejemplos | Asegurar que todo el equipo lo siga. | Documentar el patrón con ejemplos de uso correcto/incorrecto. | Hay ejemplos claros y se usa en todo nuevo endpoint. |

## ML-04 | Catálogo base (LX-033 a LX-039)

**Responsable:** Martín  
**Cierre:** 04/11

Acá se arma la biblioteca de "modelos" (documentos jurídicos/templates). Categorías, jurisdicciones, visibilidad y revisión.

| Tarea | Nombre | Explicación sencilla | Cómo hacerlo | Listo cuando... |
|---|---|---|---|---|
| LX-033 | Categorías con auto-referencia | Permitir subcategorías (árbol de categorías). | Migración con parent_id y calcular/proteger profundidad. | Se pueden crear categorías y subcategorías. |
| LX-034 | Modelos + FTS en español | Crear modelos y búsqueda en español. | Migración models con campo tsvector para búsqueda en español (to_tsvector('spanish', ...)). | La estructura para búsqueda está lista. |
| LX-035 | Índices | Que las listas y búsquedas sean rápidas. | Crear índices por visibility, status, category_id, jurisdiction_id. | Las consultas no son lentas con datos de prueba. |
| LX-036 | CRUD de modelos | Crear, listar, ver, editar modelos. | Endpoints con autorización según visibilidad. | Se pueden crear/editar/listar respetando permisos. |
| LX-037 | Categorías y jurisdicciones | Exponer esas listas para usar en formularios/filtros. | Endpoints públicos/autorizados para listar. | El front puede obtenerlas. |
| LX-038 | Cambiar visibilidad | Pasar un modelo de privado a institucional (o viceversa). | Endpoint con permisos (solo quien corresponda/admin). | Se puede cambiar y se aplica la política inmediatamente. |
| LX-039 | Marcar como revisado | Llevar control de revisión. | Guardar fecha, quién lo revisó y marcar estado. | Queda registro de quién revisó y cuándo. |

## ML-05 | Búsqueda + Fuentes (LX-040 a LX-049)

**Responsable:** Martín + Ramiro  
**Cierre:** 06/11

Búsqueda útil en español + poder asociarle fuentes (links/leyes) a cada modelo.

| Tarea | Nombre | Explicación sencilla | Cómo hacerlo | Listo cuando... |
|---|---|---|---|---|
| LX-040 | Búsqueda con plainto_tsquery español | Buscar por palabras aunque falte tilde/plural. | Usar plainto_tsquery('spanish', ...) sobre el tsvector. | Buscar "contrato" encuentra resultados aunque esté escrito distinto. |
| LX-041 | Orden por relevancia | Mostrar lo más relevante primero. | Ordenar por ts_rank. | Los resultados más parecidos aparecen arriba. |
| LX-042 | Filtros combinables | Filtrar por categoría, jurisdicción y estado. | Permitir combinar varios filtros a la vez. | Se pueden filtrar varios a la vez y funcionan juntos. |
| LX-043 | Registrar búsquedas sin resultados | Saber qué se está buscando y no se encuentra. | Guardar query + filtros cuando el resultado es vacío. | Se guardan estas búsquedas para mejorarlo después. |
| LX-044 | Pruebas con acentos | Que "acción" encuentre "accion" o viceversa. | Probar con configuraciones del diccionario español. | Funciona con/sin acentos. |
| LX-045 | Tablas sources y model_sources | Guardar fuentes y relación con modelos. | Crear migraciones para ambas tablas. | Se pueden relacionar múltiples fuentes a un modelo. |
| LX-046 | CRUD de fuentes | Crear/editar/listar fuentes. | Endpoints para gestionar fuentes. | Se pueden administrar fuentes. |
| LX-047 | Asociar/desasociar fuentes | Vincular o quitar fuentes de un modelo. | Endpoint para agregar/quitar relación. | Se puede asociar y desasociar correctamente. |
| LX-048 | Detección de duplicados por URL | Evitar cargar la misma fuente dos veces. | Chequear por URL normalizada antes de crear. | Si ya existe, avisa o reutiliza. |
| LX-049 | Mostrar fuentes en el detalle | Que se vean las fuentes del modelo. | Incluir fuentes al pedir detalle de un modelo. | En la ficha se ven las fuentes con sus links. |

## ML-06 | Shell UI + Login (LX-050 a LX-056)

**Responsable:** Valentín  
**Cierre:** 08/11

Primera parte visual. Layout, navegación y login funcional conectados al backend.

| Tarea | Nombre | Explicación sencilla | Cómo hacerlo | Listo cuando... |
|---|---|---|---|---|
| LX-050 | Rutas web | Crear las páginas base. | Armar rutas en app/ (home, login, etc) con App Router. | Se puede navegar entre páginas. |
| LX-051 | Layout + navegación | Header/sidebar con links. | Crear layout principal con navegación según sesión/rol. | Hay navegación clara y consistente. |
| LX-052 | Pantalla de login conectada a API | Formulario para loguearse. | Conectar formulario a POST /api/auth/login, guardar sesión. | Con credenciales válidas entra, con inválidas muestra error. |
| LX-053 | Protección de rutas | Redirigir si no hay sesión. | Middleware o componente para proteger páginas privadas. | Al entrar a página protegida sin sesión, te manda a login. |
| LX-054 | Componentes compartidos | Botones, inputs, tablas, tarjetas, diálogos reutilizables. | Crear componentes base en components/ o ui/. | Se usan en varias pantallas sin duplicar código. |
| LX-055 | Estados carga/error/vacío | Feedback al usuario. | Agregar spinners, mensajes de error y "sin resultados". | La app siempre muestra algo (no queda en blanco). |
| LX-056 | Responsive + espaciado | Que se vea bien en distintas pantallas. | Usar Tailwind con sistema de espaciado consistente. | Se ve bien en desktop y mobile. |

## ML-07 | Biblioteca integrada (LX-057 a LX-068)

**Responsables:** Valentino + Martín  
**Cierre:** 11/11

Acá se conecta todo lo de búsqueda/filtros con la UI. Martín ajusta el backend si hace falta para que el front pueda integrar sin hacks.

| Tarea | Nombre | Explicación sencilla | Cómo hacerlo | Listo cuando... |
|---|---|---|---|---|
| LX-057 | Listado con tarjetas | Ver todos los modelos en tarjetas. | Consumir listado de modelos desde API. | Se ven las tarjetas con info principal. |
| LX-058 | Buscador con debounce | Buscar mientras escribís sin spamear la API. | Agregar debounce (esperar un poco antes de buscar). | Al escribir, busca después de un instante, no por cada letra instantáneo. |
| LX-059 | Filtros por categoría/jurisdicción/estado | Filtrar el listado. | Conectar filtros a los params de la API. | Filtrar actualiza los resultados correctamente. |
| LX-060 | Paginación | Navegar entre páginas. | Implementar paginación con la API. | Se puede ir página por página y cuenta correcta. |
| LX-061 | Vacío / errores | Manejar cuando no hay resultados o falla la API. | Mostrar mensajes claros. | Se ve "No se encontraron resultados" o mensaje de error. |
| LX-062 | Indicador "sin revisar" | Marcar modelos que aún no fueron revisados. | Mostrar badge/etiqueta según estado. | Se identifica visualmente qué falta revisar. |
| LX-063 | Ficha de detalle completa | Ver toda la info de un modelo. | Página de detalle con toda la información. | Se ve completo al clickear una tarjeta. |
| LX-064 | Requisitos/documentación | Mostrar esa sección en el detalle. | Renderizar el contenido (Markdown) de forma legible. | Se lee bien en la ficha. |
| LX-065 | Fuentes con links | Mostrar fuentes asociadas. | Listar fuentes con link clickeable. | Se pueden abrir las fuentes desde la ficha. |
| LX-066 | Estado de revisión (fecha/responsable) | Mostrar quién y cuándo revisó. | Traer esa info desde API. | Se ve fecha y responsable si está revisado. |
| LX-067 | Indicador "falta información" | Avisar si le falta algo importante. | Mostrar aviso según reglas definidas. | Se ve el indicador cuando corresponda. |
| LX-068 | Descargar/copia | Poder descargar o copiar el contenido. | Botones para copiar al portapapeles o descargar. | Copiar y descargar funcionan. |

## ML-08 | Carga de modelos + Exportación DOCX (LX-069 a LX-080)

**Responsables:** Valentín + Ramiro  
**Cierre:** 13/11

Poder crear/editar modelos desde el formulario y exportarlos a .DOCX listo para editar en Word.

| Tarea | Nombre | Explicación sencilla | Cómo hacerlo | Listo cuando... |
|---|---|---|---|---|
| LX-069 | Formulario crear/editar | Crear o modificar modelos desde UI. | Formulario con validación, conectado a API. | Se puede crear y editar un modelo. |
| LX-070 | Editor Markdown + vista previa | Escribir con formato y ver cómo queda. | Integrar editor Markdown con preview en tiempo real. | Se ve la vista previa mientras se escribe. |
| LX-071 | Selección categoría/jurisdicción/visibilidad | Completar metadatos. | Selects conectados a las listas. | Se guardan correctamente. |
| LX-072 | Asociar fuentes desde formulario | Agregar fuentes al crear/editar. | Permitir buscar y asociar fuentes. | Se guardan las fuentes con el modelo. |
| LX-073 | Crear/editar fuentes desde formulario | No tener que ir a otro lado para crear una fuente. | Modal o sección para crear fuente rápida. | Se puede crear una fuente desde el formulario de modelo. |
| LX-074 | Validación cliente + errores | Evitar enviar datos incompletos. | Validar campos obligatorios y mostrar errores claros. | No se envía si falta algo y se muestran errores. |
| LX-075 | Conversión Markdown -> DOCX | Generar archivo Word. | Usar librería para convertir Markdown a DOCX. | Se genera un .docx válido. |
| LX-076 | Encabezado, procedencia, pie, estado de revisión | Agregar info al archivo exportado. | Incluir estos datos en el DOCX. | El archivo trae encabezado/pie con esa información. |
| LX-077 | Títulos, listas, énfasis | Mantener formato al exportar. | Asegurar que se conviertan bien. | Títulos, viñetas, negritas/cursivas se ven bien en Word. |
| LX-078 | Nombre de archivo significativo | Descargar con nombre útil. | Generar nombre con título del modelo (limpio). | El archivo se descarga con un nombre claro. |
| LX-079 | Copiar al portapapeles | Copiar contenido rápidamente. | Botón para copiar el texto/Markdown. | Al copiar se pega correctamente. |
| LX-080 | Pruebas de conversión | Probar con distintos casos. | Probar con listas, títulos, etc. | El DOCX abre bien y mantiene formato. |

## ML-09 | Casos y membresía (LX-081 a LX-086)

**Responsable:** Ramiro  
**Cierre:** 14/11

"Casos" son expedientes privados donde se pueden subir documentos. Solo quienes son miembros pueden verlos.

| Tarea | Nombre | Explicación sencilla | Cómo hacerlo | Listo cuando... |
|---|---|---|---|---|
| LX-081 | Migraciones cases y case_members | Crear tablas. | Crear tablas con dueño, miembros, fechas. | Tablas creadas correctamente. |
| LX-082 | Creador queda como propietario | Quien crea, es dueño. | Al crear caso, agregar creador como owner. | El creador siempre es propietario. |
| LX-083 | CRUD/archivo de casos | Crear, ver, editar, archivar casos. | Endpoints con permisos. | Se pueden gestionar casos. |
| LX-084 | Listado filtrado por membresía | Solo ver casos donde sos miembro/dueño. | Filtrar por case_members. | No aparece ningún caso ajeno en el listado. |
| LX-085 | Agregar/revocar colaboradores | Gestionar quién accede. | Solo propietario puede agregar/quitar. | Se puede agregar y quitar miembros. |
| LX-086 | Solo propietario gestiona membresía | Reforzar regla. | Validar en el endpoint que sea propietario. | Un colaborador NO puede agregar/quitar a otros. |

## ML-10 | Documentos con presigned URLs + validación (LX-087 a LX-094)

**Responsable:** Ramiro  
**Cierre:** 15/11

Subir archivos a storage (local/R2) de forma segura. La validación de acceso tiene que hacerse ANTES de dar cualquier URL.

| Tarea | Nombre | Explicación sencilla | Cómo hacerlo | Listo cuando... |
|---|---|---|---|---|
| LX-087 | Migración documents | Guardar info del archivo. | Tabla con case_id, nombre, tipo, tamaño, key, etc. | Tabla lista. |
| LX-088 | Interfaz de almacenamiento (local + R2) | Poder usar ambos ambientes. | Crear abstracción StorageService con métodos para subir/descargar. | Funciona con local en dev y configurado para R2. |
| LX-089 | Clave, tipos, límites de tamaño | Controlar qué se sube. | Definir tipos permitidos y tamaño máximo. | Solo se aceptan archivos válidos. |
| LX-090 | Presigned URL para upload | URL temporal para subir directo al storage. | Generar URL firmada con caducidad. | Se puede subir usando esa URL. |
| LX-091 | Presigned URL para download | URL temporal para descargar. | Generar URL firmada con caducidad. | Se puede descargar usando esa URL. |
| LX-092 | Validación de acceso ANTES de emitir URL | Crítico: chequear membresía antes de dar URL. | Verificar que el usuario es miembro del caso antes de generar presigned. | Sin membresía, NUNCA se emite URL (responde 404). |
| LX-093 | Confirmación de carga + eliminación | Confirmar que se subió y poder borrar. | Endpoint para confirmar y otro para eliminar con permiso. | Se registra la subida y se puede borrar según permiso. |
| LX-094 | Pruebas emisión/caducidad | Verificar que expiran. | Probar que URL caducada no funciona. | Las URLs expiran como se definió. |

## ML-11 | Casos + Documentos integrados en UI (LX-095 a LX-109)

**Responsables:** Valentín + Valentino + Ramiro  
**Cierre:** 18/11

Poner todo lo de casos/documentos en la interfaz para poder usarlo completo.

| Tarea | Nombre | Explicación sencilla | Cómo hacerlo | Listo cuando... |
|---|---|---|---|---|
| LX-095 | Listado de casos | Ver mis casos. | Listado filtrado por membresía. | Solo veo mis casos. |
| LX-096 | Detalle de caso + documentos | Ver expediente completo. | Página con info del caso y lista de documentos. | Se ve todo junto. |
| LX-097 | Crear/editar caso | Formulario para casos. | Formulario conectado a API. | Se puede crear y editar. |
| LX-098 | Estados vacío/carga | Feedback. | Agregar estados. | Hay feedback en todo momento. |
| LX-099 | Componente de subida con validación | Validar tipo/tamaño antes de subir. | Validar en cliente antes de pedir presigned. | No permite subir archivos inválidos. |
| LX-100 | Subida directa con presigned URL | Subir directo al storage. | Pedir presigned, subir con PUT directo al storage. | El archivo sube correctamente. |
| LX-101 | Progreso + interrupciones | Mostrar avance al subir. | Mostrar barra de progreso y manejar errores. | Se ve el progreso y se puede ver si falla. |
| LX-102 | Listado de documentos + descarga | Ver y descargar archivos. | Pedir presigned de download y abrirlo. | Se pueden descargar los documentos. |
| LX-103 | Eliminar según permiso | Borrar solo si corresponde. | Solo dueño/según permiso puede eliminar. | No puede borrar quien no tiene permiso. |
| LX-104 | Errores + reintento | Manejo robusto. | Mostrar errores claros y permitir reintentar. | Ante fallo se puede reintentar. |
| LX-105 | Panel de miembros (solo dueño) | Gestionar colaboradores. | Solo el dueño ve/usa este panel. | Un colaborador no ve el panel. |
| LX-106 | Agregar colaboradores | Invitar a alguien al caso. | Agregar por usuario. | Se agrega correctamente. |
| LX-107 | Revocar con confirmación | Quitar acceso con confirmación. | Modal de confirmación al revocar. | Pide confirmación y revoca. |
| LX-108 | Indicador de rol | Mostrar si sos dueño/colaborador. | Mostrar badge con rol. | Se ve claramente el rol. |
| LX-109 | Manejo de errores API | Traducir errores a mensajes claros. | Mostrar mensajes entendibles. | Los errores se entienden. |

## ML-12 | Pruebas de aislamiento de autorización (LX-110 a LX-119)

<badge color="danger">BLOQUEANTE</badge>

**Responsables:** Martín + Ramiro  
**Cierre:** 19/11

Acá se prueba TODO lo de permisos. Si falla alguna de estas, NO SE AVANZA.

| Tarea | Nombre | Explicación sencilla | Cómo hacerlo | Listo cuando... |
|---|---|---|---|---|
| LX-110 | Sin sesión -> 401 | Sin loguearse, no se puede acceder. | Probar endpoints protegidos sin cookie. | Todos devuelven 401. |
| LX-111 | Sin admin -> 403 | Usuario común intenta acción de admin. | Probar gestión de usuarios. | Devuelve 403 o 404 según política, pero bloqueado. |
| LX-112 | Modelo privado ajeno -> 404 | No ver modelo privado de otro. | Intentar ver modelo privado ajeno. | Responde 404 (no 403). |
| LX-113 | Caso ajeno (listado/directo) -> 404 | No ver caso ajeno. | Listado no lo muestra, acceso directo responde 404. | Completamente aislado. |
| LX-114 | Colaborador accede tras agregar | Al agregarlo, sí puede ver. | Agregar colaborador y probar acceso. | Accede correctamente. |
| LX-115 | Revocación inmediata | Al quitarlo, pierde acceso al instante. | Revocar y probar acceso. | Pierde acceso inmediatamente. |
| LX-116 | Colaborador NO modifica membresía | Un colaborador no puede quitar/agregar gente. | Probar con rol colaborador. | Bloqueado correctamente. |
| LX-117 | Sin acceso no emite presigned download | No se puede generar URL para descargar archivo ajeno. | Intentar pedir download sin membresía. | Nunca se genera la URL. |
| LX-118 | Presigned caduca | URL vieja no funciona. | Esperar caducidad o simularla. | URL expirada no permite descargar/subir. |
| LX-119 | Admin NO accede a casos ajenos | El admin no puede espiar casos privados. | Probar con usuario admin. | Admin tampoco ve casos ajenos (respeta membresía). |

## ML-13 | Contenido real validado (LX-120 a LX-125)

**Responsables:** Valentín + equipo  
**Cierre:** 20/11

Cargar contenido real para la demo con validación.

| Tarea | Nombre | Explicación sencilla | Cómo hacerlo | Listo cuando... |
|---|---|---|---|---|
| LX-120 | Enviar Microcuestionario 2 | Recabar info necesaria. | Enviar cuestionario. | Respuestas recibidas. |
| LX-121 | Cargar modelos completos | Subir los modelos definitivos. | Crear modelos con contenido completo. | Tienen contenido real. |
| LX-122 | Cargar fuentes oficiales | Agregar fuentes verificables. | Cargar fuentes con links oficiales. | Fuentes correctas. |
| LX-123 | Asociar fuentes | Vincular fuentes a cada modelo. | Asociar desde formulario. | Cada modelo con sus fuentes. |
| LX-124 | Solicitar validación a abogada | Que lo revise alguien experto. | Enviar para validación. | Recibida validación. |
| LX-125 | Marcar revisados / señalar no revisados | Llevar control. | Marcar como revisado con fecha/responsable o dejar señalado. | Hay al menos 3 modelos validados con fuentes verificables. |

## ML-14 | Pruebas E2E + hardening (LX-140 a LX-144, LX-146)

**Responsable:** Todo el equipo  
**Cierre:** 22/11

Probar el flujo completo de punta a punta como lo usaría un usuario real.

| Tarea | Nombre | Explicación sencilla | Cómo hacerlo | Listo cuando... |
|---|---|---|---|---|
| LX-140 | Login + biblioteca | Flujo de entrada. | Probar login y ver biblioteca. | Funciona completo. |
| LX-141 | Búsqueda, filtro, detalle | Encontrar y ver modelo. | Buscar, filtrar, abrir ficha. | Todo funciona junto. |
| LX-142 | DOCX + verificación | Exportar y revisar. | Descargar DOCX y abrir en Word. | Se abre bien y se puede editar. |
| LX-143 | Caso + documento + descarga | Flujo de expediente. | Crear caso, subir documento, descargarlo. | Flujo completo funciona. |
| LX-144 | Compartir + revocar | Colaboración. | Agregar colaborador, probar acceso, revocar, probar que pierde acceso. | Funciona y se revoca correctamente. |
| LX-146 | Registrar defectos | Anotar todo lo que falle. | Crear listado con pasos para reproducir y corregir. | Hay lista de defectos y los críticos corregidos. |

## ML-15 | Despliegue a producción (LX-147 a LX-152)

**Responsable:** Martín  
**Cierre:** 25/11  
**Feature Freeze**

Subir a producción con todo verificado.

| Tarea | Nombre | Explicación sencilla | Cómo hacerlo | Listo cuando... |
|---|---|---|---|---|
| LX-147 | Infra (BD, apps, storage) | Levantar todo en prod. | Configurar BD, frontend, backend y storage. | Todo levantado. |
| LX-148 | Secrets/variables | Configurar claves seguras. | Poner variables en el gestor de secrets (nunca en código). | Todas las variables configuradas. |
| LX-149 | Pooling | Configurar pool de BD. | Ajustar pool para prod. | Conexión estable. |
| LX-150 | Migraciones + contenido validado | Correr migraciones y cargar datos. | Correr migraciones y cargar modelos validados. | BD actualizada con contenido. |
| LX-151 | Pruebas en producción | Probar lo crítico en prod. | Probar login, biblioteca, casos, subida/descarga. | Todo lo crítico funciona en prod. |
| LX-152 | Documentar rollback | Saber cómo volver atrás. | Escribir plan de rollback claro. | Hay plan por si hay que revertir. |

## ML-16 | Documentación, QA, Ensayos y Presentación (LX-158 a LX-171)

**Responsables:** Valentino + equipo  
**Cierre:** 05/12  
**Code Freeze:** 03/12

Cierre del proyecto.

| Tarea | Nombre | Explicación sencilla | Cómo hacerlo | Listo cuando... |
|---|---|---|---|---|
| LX-158 | Manual de uso con capturas | Explicar cómo usarlo. | Hacer manual paso a paso con imágenes. | Cualquiera puede usarlo con el manual. |
| LX-159 | Arquitectura + despliegue | Documentar cómo está hecho. | Explicar estructura, BD, auth, storage. | Queda documentado. |
| LX-160 | Riesgos aceptados | Dejar claro qué no se hizo. | Listar riesgos aceptados. | Documentado. |
| LX-161 | Informe final | Resumen del proyecto. | Redactar informe final. | Listo. |
| LX-162 | Actualizar docs 00-05 | Ponerlos al día. | Actualizar con lo que realmente se hizo. | Docs coherentes con lo implementado. |
| LX-163 | Referencias cruzadas | Vincular docs. | Asegurar que se enlazan entre sí. | Todo conectado. |
| LX-164 | QA de contenido | Revisar contenido cargado. | Verificar modelos y fuentes. | Contenido correcto. |
| LX-165 | Datos demo | Preparar datos para demo. | Tener casos/documentos de ejemplo limpios. | Listos para mostrar. |
| LX-166 | Guion / asignaciones | Organizar presentación. | Repartir quién habla qué. | Guion acordado. |
| LX-167 | Diapositivas | Crear slides. | Hacer diapositivas claras. | Listas. |
| LX-168 | Plan de contingencia | Plan B. | Tener plan por si falla algo el día de la presentación. | Listo. |
| LX-169 | Ensayos (mínimo 2) | Practicar. | Hacer al menos 2 ensayos completos. | Ensayado. |
| LX-170 | Versión final + verificación | Verificación final. | Checklist completo antes de presentar. | Todo verificado. |
| LX-171 | Retrospectiva + cierre | Aprender y cerrar. | Hacer retrospectiva y dar por cerrado. | Proyecto cerrado. |


