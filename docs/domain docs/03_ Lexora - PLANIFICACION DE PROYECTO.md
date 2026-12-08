# **PLANIFICACIÓN DE PROYECTO — Lexora**

**Versión:** v4
**Fecha:** 22/10/2026
**Entrega final:** 5 de diciembre de 2026
**Documentos relacionados:** `00_ Lexora - ALCANCE Y DECISIONES.md`, `02_ Lexora - ERS.md`, `04_ Lexora - MODELO DE DATOS.md`

---

# **1. Objetivo del proyecto**

Desarrollar Lexora, una plataforma web de asistencia jurídica que permita a los profesionales de un estudio jurídico encontrar modelos de escritos, consultar sus requisitos, acceder a fuentes verificables, compartir contenido con sus colegas y organizar documentos por caso.

El desarrollo combina el trabajo técnico del equipo con la validación progresiva de los contenidos por parte de una abogada de referencia.

---

# **2. Estrategia de trabajo**

## **2.1. Principio rector**

**Avanzar continuamente con lo que ya se sabe, validar lo que todavía no se sabe y evitar convertir supuestos en requisitos definitivos.**

Ninguna tarea que pueda realizarse sin información pendiente debe detenerse. Toda decisión provisional se documenta y debe ser fácil de modificar.

## **2.2. Relevamiento mediante microcuestionarios**

La información de la abogada se recopila mediante cuestionarios breves y secuenciales. Cada cuestionario tiene un objetivo concreto y habilita decisiones específicas del producto.

**Flujo:**

1. Preparar el proyecto y el entorno.
2. Enviar el Microcuestionario 1.
3. Analizar respuestas y habilitar las tareas correspondientes.
4. Continuar el desarrollo mientras se espera la respuesta siguiente.
5. Repetir hasta obtener la información necesaria para validar el MVP.
6. Probar el producto con la abogada y ajustar el alcance.

> **Decisión de proceso:** los cuestionarios son breves, pero **el camino crítico es el contenido, no el software.** La latencia de respuesta de la abogada es el principal riesgo del cronograma. Por ese motivo se combina el relevamiento por escrito con **una llamada de cierre** en la primera semana.

## **2.3. Flujo de trabajo técnico**

- Repositorio único con estructura de monorepo.
- Ramas de corta duración, integración frecuente.
- Revisión obligatoria por un segundo integrante antes de integrar.
- Integración continua con verificación de tipos, análisis estático, pruebas y compilación de ambas aplicaciones.
- Despliegue continuo de la rama principal a un entorno de pruebas.

---

# **3. Fases del proyecto**

## **Fase 0 — Preparación del proyecto**

**Objetivo:** establecer las bases técnicas y organizativas para desarrollar.

**Tareas**

- Definir el repositorio, las ramas y el flujo de integración.
- Confirmar el stack tecnológico.
- Configurar el monorepo: `apps/web`, `apps/api`, `packages/shared`.
- Configurar integración continua para ambas aplicaciones.
- Definir convenciones de código y estructura.
- Crear el tablero de tareas y el backlog inicial.
- Preparar el esqueleto de ambas aplicaciones y la navegación provisional.

**Entregables**

- Proyecto ejecutable localmente con frontend y API.
- Repositorio y flujo de trabajo acordados.
- Pipeline de integración continua operativo.
- Tablero de tareas inicial.

**Dependencias:** ninguna.

**Microcuestionario:** no corresponde.

---

## **Fase 1 — Definición del problema y el contenido prioritario**

**Objetivo:** identificar la necesidad jurídica prioritaria, la rama y los procedimientos iniciales.

**Tareas de relevamiento**

- Enviar el Microcuestionario 1.
- **Realizar una llamada de cierre con la abogada** para definir en la misma sesión: rama del derecho, jurisdicción, trámites prioritarios y disponibilidad de contenido.

**Trabajo técnico en paralelo**

- Diseñar el modelo de datos (entidades, relaciones y migraciones).
- Implementar autenticación: login, sesión, cambio de password.
- Implementar gestión de usuarios: listado y alta.
- Definir la estructura de autorización y visibilidad.
- Preparar la navegación provisional.

**Entregables**

- Problema prioritario, rama y jurisdicción definidos.
- Lista de trámites y modelos iniciales.
- Modelo de datos implementado con migraciones.
- Autenticación operativa.

**Criterio de finalización:** el equipo puede explicar qué problema resolverá el MVP, para qué usuario y con qué contenidos.

**Decisiones habilitadas:** categorías iniciales, estructura de la ficha del modelo y alcance de los microcuestionarios siguientes.

---

## **Fase 2 — Microcuestionario 2: modelos y procedimientos**

**Estado:** tentativo. Se ajusta según las respuestas del Microcuestionario 1.

**Objetivo:** identificar los primeros contenidos de la plataforma.

**Borrador del cuestionario**

1. Para el trámite elegido, ¿qué dos o tres modelos de escritos conviene incorporar primero?
2. ¿Podría compartirnos modelos de referencia que podamos usar en el proyecto?
3. ¿Qué requisitos y documentación suelen necesitarse para esos trámites?
4. ¿Qué aspectos varían según el caso y deben adaptarse antes de usar un modelo?

**Trabajo técnico en paralelo**

- Implementar el catálogo de modelos y fuentes.
- Implementar búsqueda full-text en español e índices.
- Implementar filtros por rama, jurisdicción y estado de revisión.
- Implementar la ficha de detalle del modelo.
- Implementar la exportación a DOCX y la copia de texto.
- Implementar categorías jerárquicas y jurisdicciones.
- Implementar la carga de modelos y fuentes por parte de los abogados.
- Desplegar el entorno de pruebas.

**Entregables**

- Biblioteca navegable con búsqueda, filtros y detalle.
- Exportación a DOCX operativa.
- Conjunto inicial de contenidos identificado.

**Criterio de finalización:** un usuario autenticado busca, consulta y descarga un modelo de prueba recorriendo el flujo principal.

**Nota:** los datos ficticios se utilizan para desarrollar y probar. No se presentan como material validado.

---

## **Fase 3 — Microcuestionario 3: fuentes jurídicas**

**Estado:** tentativo. Se ajusta según los procedimientos definidos.

**Objetivo:** identificar las fuentes jurídicas y establecer cómo se verifica la información.

**Borrador del cuestionario**

1. ¿Qué sitios oficiales consulta habitualmente para estos trámites?
2. ¿Dónde busca legislación, jurisprudencia y doctrina?
3. ¿Cómo verifica si una norma o requisito está vigente?
4. ¿Hay fuentes con suscripción o material que no podamos reproducir libremente?

**Trabajo técnico en paralelo**

- Implementar casos y documentos.
- Implementar la interfaz de almacenamiento con dos implementaciones: local y nube.
- Implementar la carga de documentos con referencias firmadas.
- Implementar la descarga con validación de acceso y caducidad.
- Implementar la gestión de acceso a casos: agregar y revocar colaboradores.
- Escribir las pruebas de autorización y aislamiento.
- Investigar las fuentes oficiales pertinentes para el alcance elegido.

**Entregables**

- Catálogo inicial de fuentes.
- Casos con carga y descarga de documentos.
- Mecanismo de trazabilidad de fuentes.

**Criterio de finalización:** el usuario accede a las fuentes de un modelo; un colaborador accede a un caso compartido; un usuario sin acceso no puede acceder a un caso ajeno.

---

## **Fase 4 — Microcuestionario 4: validación y confidencialidad**

**Estado:** tentativo.

**Objetivo:** definir cómo se revisan los contenidos y qué medidas de protección requiere la plataforma.

**Borrador del cuestionario**

1. ¿Qué información es indispensable que acompañe a cada modelo?
2. ¿Cómo deberían revisarse y actualizarse los contenidos?
3. ¿Podría validar los primeros modelos y sus fuentes? ¿Con qué disponibilidad?
4. ¿Qué documentación considera confidencial y qué debería protegerse de forma especial?

**Trabajo técnico en paralelo**

- Implementar el flujo de revisión y el marcado de contenido.
- Implementar el registro de búsquedas sin resultados.
- Revisar los controles de acceso de toda la aplicación.
- Documentar las medidas de protección implementadas.
- Documentar los riesgos de seguridad aceptados.
- Incorporar los primeros contenidos validados.

**Entregables**

- Flujo de revisión operativo.
- Reglas de acceso y protección documentadas.
- Primer conjunto de contenido validado.

**Criterio de finalización:** el sistema distingue contenido revisado del no revisado, y las reglas de acceso están implementadas y probadas.

---

## **Fase 5 — Microcuestionario 5: inteligencia artificial**

**Estado:** tentativo. Se envía únicamente si el asistente continúa siendo viable para el MVP.

**Objetivo:** definir el alcance del asistente y sus condiciones de uso.

**Borrador del cuestionario**

1. ¿Qué función sería más útil para empezar?
   - Consultar información con referencias verificables.
   - Explicar o resumir un modelo.
   - Ayudar a adaptar un modelo de escrito.
   - Analizar un escrito o una resolución.
2. ¿Qué referencias necesita para confiar en una respuesta generada?
3. ¿Qué información no debería procesar una herramienta de este tipo?
4. ¿Qué debería hacer el sistema cuando no encuentra información suficiente?

**Trabajo técnico en paralelo**

- Nivel N0: investigación de proveedor, costos y formato de salida estructurada.
- Implementar el nivel N1: explicar un modelo.
- Implementar el nivel N2: adaptar un modelo.
- Implementar la validación de citas.
- Implementar los límites de uso.
- Construir y ejecutar el conjunto de evaluación.

**Entregables**

- Documento de investigación de IA.
- Asistente en los niveles implementados.
- Conjunto de evaluación con resultado medido.

**Criterio de finalización:** el equipo puede justificar qué niveles del asistente se incorporan y con qué condiciones. La biblioteca funciona con independencia del asistente.

---

## **Fase 6 — Integración y validación del MVP**

**Objetivo:** comprobar que la plataforma resuelve la necesidad prioritaria de forma práctica.

**Pruebas con la abogada**

1. Encontrar un modelo pertinente.
2. Identificar sus requisitos.
3. Consultar una fuente relacionada.
4. Descargar el modelo y editarlo.
5. Crear un caso, compartirlo con otra persona y verificar el acceso.
6. Evaluar si la información disponible es suficiente.
7. Señalar errores, omisiones y dificultades.

**Trabajo del equipo**

- Integrar los módulos desarrollados.
- Incorporar los contenidos autorizados y validados.
- Ejecutar las pruebas funcionales y de autorización.
- Ejecutar el flujo completo en el entorno de pruebas.
- Registrar las observaciones de la abogada.
- Corregir los problemas prioritarios.
- Definir las mejoras fuera del MVP.

**Entregables**

- MVP integrado y funcional en el entorno de pruebas.
- Contenidos jurídicos validados.
- Registro de pruebas y observaciones.
- Backlog de mejoras posteriores.
- Documentación técnica y manual de uso.
- Guion de demostración.

**Criterio de finalización:** el flujo principal se completa sin dificultades relevantes y las pruebas de autorización pasan.

---

# **4. Cronograma**

| Semana | Fechas | Foco | Entregable |
| --- | --- | --- | --- |
| **S1** | 22-28/10 | Alcance, modelo de datos, monorepo, CI, autenticación, N0 de IA | App desplegada con login y gestión de usuarios; documento de investigación de IA |
| **S2** | 29/10-4/11 | Modelos, fuentes, categorías, búsqueda, filtros, detalle, DOCX | Biblioteca navegable y descargable; migraciones aplicadas |
| **S3** | 5-11/11 | Casos, documentos, almacenamiento firmado, ACL, N1 de IA | Casos con documentos y acceso compartido; asistente explicando modelos |
| **S4** | 12-18/11 | N2 de IA, validación con la abogada, pruebas de autorización, contenido real | Asistente adaptando modelos; contenido validado |
| **S5** | 19-25/11 | N3 de IA o recorte, pruebas de extremo a extremo, despliegue de producción, revisión de seguridad | Entorno de producción listo; **feature freeze 25/11** |
| **S6** | 26/11-2/12 | Documentación, manual, guion de demo, ensayo | Documentación completa; demo ensayada |
| **—** | 3-5/12 | **Code freeze 3/12**; solo corrección de defectos | Presentación final |

**Fechas comprometidas con la abogada**

| Fecha | Compromiso |
| --- | --- |
| 28/10 | Definición de rama, trámites y lista de modelos |
| 4/11 | Entrega de modelos crudos y fuentes |
| 18/11 | Validación del contenido |

---

# **5. Organización del backlog**

## **Grupo A — Comienza inmediatamente**

Configuración del monorepo · integración continua · modelo de datos y migraciones · autenticación · gestión de usuarios · estructura de autorización y visibilidad · navegación y estructura visual · biblioteca con contenido ficticio · búsqueda y filtros · exportación a DOCX · interfaz de almacenamiento con implementación local.

## **Grupo B — Requiere información parcial**

Categorías definitivas · campos específicos por procedimiento · contenidos reales · fuentes concretas · reglas de revisión y publicación · criterios de validación de contenidos.

## **Grupo C — No comprometer hasta validar la necesidad**

Nivel N3 del asistente · búsqueda dentro de archivos · versionado de documentos · notificaciones · métricas avanzadas · cualquier funcionalidad fuera de `00_ ALCANCE Y DECISIONES.md`.

---

# **6. Criterios de prioridad y control de alcance**

## **6.1. Orden de prioridad**

Cuando el tiempo sea insuficiente, se recorta en este orden, de mayor a menor prioridad de conservación:

1. Autenticación y autorización (es la base de todo lo demás).
2. Biblioteca: modelos, fuentes, búsqueda y detalle.
3. Control de acceso a casos y documentos.
4. Exportación a DOCX.
5. Asistente de IA, nivel N1.
6. Asistente de IA, nivel N2.
7. Asistente de IA, nivel N3.

> El nivel N3 se recorta primero. La biblioteca nunca depende del asistente.

## **6.2. Regla de control de alcance**

Toda funcionalidad nueva debe responder: **"¿esto le acerca el modelo correcto al abogado más rápido?"**

Si la respuesta es no, queda fuera del MVP y se registra en el backlog de mejoras posteriores.

---

# **7. Organización del equipo**

| Responsabilidad | Módulos | Foco semanal |
| --- | --- | --- |
| Arquitectura e IA | Asistente (N0-N3), infraestructura, revisión de cambios, despliegue | Investigación de IA, asistente, revisión, despliegue |
| Backend | Autenticación, usuarios, modelos, fuentes, categorías | S1-S2 API; S3-S4 acceso y almacenamiento |
| Frontend | Biblioteca, ficha de modelo, casos, workspace | S2-S3 interfaz principal; S4-S5 pulido |
| Calidad y contenido | Casos y documentos, contenido, pruebas, documentación, guion de demo | S2-S3 contenido; S4-S6 pruebas y documentación |

**Acuerdos de trabajo**

- Toda integración requiere revisión por un segundo integrante.
- Las pruebas de autorización son responsabilidad compartida y bloquean la integración si fallan.
- Cada integrante documenta su módulo al cerrarlo.
- Desde el **25/11** no se incorporan funcionalidades nuevas.

---

# **8. Hitos de seguimiento**

| Hito | Resultado esperado | Fecha |
| --- | --- | --- |
| **H1** Proyecto preparado | Entorno, monorepo y CI operativos | 28/10 |
| **H2** Acceso implementado | Autenticación y autorización operativas y probadas | 4/11 |
| **H3** Biblioteca funcional | Búsqueda, filtros, detalle y descarga operativos | 11/11 |
| **H4** Casos y documentos | Carga, descarga y acceso compartido operativos | 15/11 |
| **H5** Contenido validado | Modelos y fuentes validados por la abogada | 18/11 |
| **H6** Asistente implementado | Niveles definidos operativos con citas verificables | 22/11 |
| **H7** MVP desplegado | Entorno de producción con pruebas aprobadas | 25/11 |
| **H8** MVP validado | Flujo probado con la abogada y mejoras priorizadas | 2/12 |

---

# **9. Definición de terminado**

Una tarea se considera terminada cuando:

1. Cumple su objetivo y sus criterios de aceptación.
2. Está integrada y verificada en el entorno de pruebas.
3. No introduce defectos conocidos que bloqueen el flujo principal.
4. Cuenta con las pruebas técnicas acordadas.
5. Respeta las reglas de autorización (cuando corresponde).
6. Está documentada.
7. Fue revisada e integrada según el flujo de trabajo.

**Condición adicional para contenidos jurídicos:** no se consideran validados por el hecho de estar cargados. Deben contar con las fuentes y la revisión que el proyecto establece.

---

# **10. Resultado esperado**

Al finalizar, el equipo contará con una plataforma web funcional que resuelve un problema jurídico concreto y validado: una biblioteca organizada de modelos con información complementaria, fuentes trazables, colaboración entre abogados mediante casos compartidos y herramientas de administración.

El asistente de IA se incorporará en los niveles que el tiempo y la evidencia permitan justificar.

**El objetivo no es desarrollar la mayor cantidad de funcionalidades, sino entregar una solución acotada, útil, verificable y demostrable.**

---

# **11. Próxima acción**

1. Completar la preparación técnica y organizativa.
2. Realizar la llamada de cierre con la abogada y enviar el Microcuestionario 1.
3. Comenzar las tareas del Grupo A.
4. Analizar las respuestas y ajustar el Microcuestionario 2.
5. Continuar el desarrollo con las decisiones ya documentadas.
