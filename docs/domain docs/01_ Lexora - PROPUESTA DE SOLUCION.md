# **Lexora — Plataforma de Asistencia Jurídica**

> **Nota de revisión (v4 · 22/10/2026).** Este documento fue actualizado según el alcance aprobado en `00_ ALCANCE Y DECISIONES.md`. Los cambios principales son: la plataforma pasa a ser una **herramienta de estudio jurídico** con múltiples usuarios autenticados que comparten una biblioteca y colaboran en casos; todo el contenido requiere autenticación; se incorpora un **archivero de casos y documentos** con acceso explícito entre abogados; y el asistente de IA se formaliza en niveles. El **alcance del MVP, las decisiones de arquitectura y la planificación** viven en los documentos 00, 04, 05 y 03 respectivamente; este documento mantiene el problema, la propuesta de valor y la visión.

## **1\. Problema**

Los profesionales del derecho necesitan consultar modelos de escritos, legislación, jurisprudencia, doctrina y requisitos procesales para desarrollar su trabajo. Sin embargo, esta información suele encontrarse distribuida entre diferentes sitios oficiales, libros, bibliotecas, plataformas jurídicas y documentos propios.

Esta dispersión genera dificultades para encontrar información pertinente, verificar su vigencia, identificar los requisitos de un procedimiento y adaptar modelos existentes a cada situación.

Además, el uso de herramientas de inteligencia artificial puede facilitar la investigación y la redacción, pero también presenta riesgos: referencias normativas incorrectas o desactualizadas, jurisprudencia inexistente y respuestas sin fuentes verificables.

El problema principal es la falta de un espacio práctico y confiable que conecte una necesidad jurídica concreta con modelos de escritos, requisitos del procedimiento y fuentes jurídicas que permitan verificar la información.

## **2\. Usuarios objetivo**

**Usuarios principales**

* Abogados que integran un estudio jurídico y comparten el trabajo de investigación y preparación de escritos.
* Abogados recién graduados que necesitan orientación práctica sobre procedimientos, documentación y modelos habituales.
* Estudiantes avanzados de Derecho que necesitan acceder a modelos de escritos, comprender su estructura, consultar fuentes jurídicas verificables y familiarizarse con los requisitos y procedimientos propios de la práctica profesional.

**Usuarios secundarios**

* Miembros del equipo responsables de la operación técnica del sistema: gestión de usuarios y curación de contenidos.
* Profesionales que colaboren con la validación de modelos y fuentes.

> **Decisión de alcance (v4):** la plataforma sirve a **un único estudio jurídico**. Todos los usuarios se autentican y pueden cargar contenido en la biblioteca compartida. Los casos se comparten de forma explícita entre abogados. Ver `00_ ALCANCE Y DECISIONES.md`, secciones 4 y 5.

La abogada entrevistada será una usuaria de referencia para validar las necesidades, los primeros contenidos y la utilidad de la solución.

## 

## **3\. Propuesta de valor**

Una plataforma web que ayude a los profesionales del derecho a encontrar, comprender y adaptar modelos de escritos, acompañados de requisitos procesales e información jurídica relacionada, con fuentes identificables y criterios de actualización.

El objetivo es reducir el tiempo dedicado a buscar y organizar información, sin reemplazar el criterio profesional ni la revisión del abogado.

## **4\. Principios del producto**

### **4.1. Encontrar**

Localizar rápidamente modelos de escritos y recursos jurídicos mediante búsquedas y categorías.

### **4.2. Comprender**

Explicar para qué sirve un modelo, cuándo corresponde utilizarlo y qué requisitos deben cumplirse.

### **4.3. Asistir**

Ofrecer herramientas para consultar información, resumir documentos y adaptar borradores cuando resulte viable.

### **4.4. Verificar**

Permitir que el profesional identifique las fuentes utilizadas, consulte la normativa relacionada y compruebe la vigencia y pertinencia de la información.

### **4.5. Proteger**

Resguardar la información de los usuarios y de los casos, evitando la exposición de documentación confidencial y garantizando que cada usuario acceda únicamente a lo que le corresponde.

### **4.6. Colaborar**

Permitir que los profesionales del estudio compartan modelos y fuentes en una biblioteca común, y que otorguen acceso explícito a otros abogados sobre un caso concreto.

## **5\. Fuentes jurídicas: pilar de confiabilidad**

Las fuentes jurídicas no serán un complemento secundario, sino una parte central de la plataforma. La utilidad del producto dependerá de que el profesional pueda distinguir entre un modelo orientativo, una explicación y una fuente jurídica verificable.

### **Tipos de fuentes a considerar**

* **Legislación:** leyes, códigos, decretos y reglamentaciones aplicables.  
* **Jurisprudencia:** sentencias y resoluciones judiciales pertinentes.  
* **Doctrina:** libros, artículos y publicaciones de especialistas, según su disponibilidad y las condiciones de uso.  
* **Fuentes institucionales:** sitios oficiales de organismos públicos y poderes judiciales.  
* **Modelos de escritos:** documentos de referencia elaborados o revisados por profesionales.  
* **Información procesal:** requisitos, documentación, pasos y particularidades de los trámites.

### **Criterios para incorporar fuentes**

Cada recurso debería registrar, cuando corresponda:

* Nombre y tipo de fuente.  
* Organismo, autor o institución responsable.  
* Enlace de consulta o referencia bibliográfica.  
* Jurisdicción y ámbito de aplicación.  
* Fecha de publicación o actualización, si está disponible.  
* Fecha de última revisión dentro de la plataforma.  
* Relación con los modelos, procedimientos o temas jurídicos correspondientes.  
* Observaciones sobre la vigencia, alcance o limitaciones conocidas.

### **Criterios de confiabilidad y actualización**

* Priorizar fuentes oficiales para consultar legislación y documentación institucional.  
* Diferenciar claramente la información oficial de los contenidos orientativos elaborados por la plataforma.  
* Evitar presentar como vigente una norma o referencia cuya vigencia no haya sido verificada.  
* Establecer un mecanismo de revisión periódica de los recursos incorporados.  
* Permitir identificar cuándo un contenido fue revisado y quién realizó la revisión, según las posibilidades del sistema.  
* Incorporar doctrina, bibliografía y bases de datos únicamente respetando las condiciones de acceso, reproducción y uso correspondientes.  
* No asumir que disponer de un enlace permite copiar o redistribuir el contenido completo.

### **Rol de la inteligencia artificial respecto de las fuentes**

Si se incorpora IA, deberá priorizar las fuentes disponibles y verificables, distinguir entre información respaldada e inferencias y reconocer cuando no cuenta con evidencia suficiente.

Las referencias generadas deberán poder contrastarse con los documentos o enlaces correspondientes. La plataforma no deberá inventar leyes, artículos, sentencias ni citas bibliográficas.

La IA será una herramienta de asistencia, no una autoridad jurídica ni un sustituto de la revisión profesional.

## **6\. Solución propuesta**

Una plataforma web organizada en módulos que conectan modelos, información procesal y fuentes jurídicas.

### **Módulo 1\. Biblioteca de modelos de escritos**

* Catálogo de modelos organizados por rama del derecho, procedimiento y finalidad.  
* Búsqueda por palabras clave y filtros.  
* Descripción de la finalidad de cada modelo.  
* Indicaciones sobre cuándo utilizarlo y cuáles son sus limitaciones.  
* Requisitos y documentación necesaria.  
* Normativa y fuentes relacionadas.  
* Posibilidad de copiar o descargar el modelo.

### **Módulo 2\. Centro de información jurídica**

* Acceso organizado a legislación y recursos oficiales.  
* Enlaces a jurisprudencia y doctrina cuando existan fuentes pertinentes y accesibles.  
* Asociación entre modelos, procedimientos y fuentes jurídicas.  
* Identificación de jurisdicción y ámbito de aplicación.  
* Datos de procedencia y revisión de cada recurso.  
* Avisos o indicadores para contenidos cuya vigencia necesite revisión.

El alcance inicial dependerá de las fuentes disponibles, sus condiciones de uso y la capacidad del equipo para mantener la información actualizada.

### **Módulo 3\. Asistente de inteligencia artificial**

* Responder preguntas sobre recursos jurídicos disponibles.  
* Explicar o resumir textos legales y documentos aportados por el usuario.  
* Ayudar a adaptar modelos de escritos.  
* Proponer borradores a partir de instrucciones del profesional.  
* Señalar las fuentes utilizadas y permitir su consulta.  
* Indicar cuándo no encuentra información suficiente.

La incorporación de este módulo estará condicionada por el tiempo de desarrollo, los costos, la privacidad y la posibilidad de obtener respuestas verificables.

### **Módulo 4\. Espacio de trabajo por caso**

* Crear y organizar casos como contenedores de documentos de trabajo.
* Adjuntar documentos PDF con carga directa al almacenamiento de objetos.
* Consultar y descargar los archivos asociados.
* **Compartir un caso con otros abogados del estudio**, otorgando y revocando su acceso.
* Derivar la visibilidad de los documentos de la pertenencia al caso.

> **Alcance (v4):** un caso es un **contenedor de documentos con acceso explícito**. No modela estados procesales, plazos ni partes. Este módulo **forma parte del MVP**, no de una ampliación posterior. Ver `00_ ALCANCE Y DECISIONES.md`, sección 5.1.

### **Módulo 5\. Acceso y confidencialidad**

* Autenticación de todos los usuarios: no hay contenido accesible sin sesión.
* Dos ámbitos de visibilidad para el contenido: **compartido con el estudio** y **privado del creador**.
* Control de acceso por caso mediante una lista explícita de miembros.
* Autorización validada en el servidor en cada operación.
* Protección de documentos mediante referencias de acceso firmadas y de vigencia limitada.
* Establecimiento de controles de acceso que **no otorgan al administrador acceso a los casos de los que no es miembro**.
* Criterios de conservación y eliminación de archivos.

> **Cambio respecto de la versión anterior:** ya no se aplica "separación de la información por usuario" como criterio general. El estudio comparte biblioteca y colabora en casos; la protección se concentra en los casos y en el contenido privado. Ver `05_ DECISIONES.md`, ADR-003 y ADR-004.

En las primeras pruebas se utilizarán **datos ficticios**. No se incorporarán expedientes reales ni documentos de clientes, ni siquiera anonimizados.

### **Módulo 6\. Administración de contenidos**

* Crear y editar modelos y fuentes, con visibilidad compartida o privada.
* Crear y editar categorías jerárquicas para incorporar nuevas ramas y trámites sin modificar el sistema.
* Asociar fuentes a cada contenido.
* Registrar revisiones y actualizaciones.
* Marcar contenidos como revisados, indicando fecha y responsable.
* Gestionar usuarios: listado y alta por parte del administrador.

### **Módulo 7\. Métricas de uso**

* Búsquedas sin resultados (único registro del MVP).
* Registro de uso del asistente: tipo de operación y consumo, sin guardar el texto de las consultas.

> **Ampliación posterior:** modelos más consultados, valoraciones de utilidad y métricas avanzadas quedan fuera del MVP.

## **7\. Casos de uso principales**

La numeración de los casos de uso tiene como fuente de verdad el documento `02_ Lexora - ERS.md`. A continuación se referencian los principales:

* **CU-01 — Iniciar sesión:** el usuario accede al sistema de forma segura.
* **CU-02 — Buscar y filtrar modelos:** el usuario encuentra un escrito por tema, procedimiento o finalidad.
* **CU-03 — Consultar un modelo:** el usuario revisa su finalidad, requisitos, documentación y fuentes relacionadas.
* **CU-04 — Consultar fuentes jurídicas:** el usuario accede a legislación, jurisprudencia, doctrina o recursos institucionales.
* **CU-05 — Descargar un modelo:** el usuario obtiene el modelo en DOCX o copia su contenido.
* **CU-06 — Cargar un modelo:** el usuario incorpora un modelo a la biblioteca compartida del estudio.
* **CU-08 — Crear un caso:** el usuario organiza documentos de trabajo.
* **CU-09 — Compartir un caso:** el propietario otorga acceso a otro abogado.
* **CU-10 — Revocar el acceso:** el propietario retira el acceso de un colaborador.
* **CU-11 — Subir un documento:** un miembro del caso adjunta documentación.
* **CU-17 — Consultar al asistente sobre un modelo:** el usuario obtiene explicaciones o adaptaciones con referencias verificables.
* **CU-18 — Consultar al asistente sobre el corpus:** el usuario formula preguntas sobre el contenido disponible.

## **8\. Alcance del MVP**

El MVP debe resolver un problema acotado y demostrable: encontrar un modelo útil, comprender sus requisitos, acceder a las fuentes relacionadas y poder colaborar con otros abogados del estudio.

> El detalle completo del alcance, junto con las exclusiones explícitas, está en `00_ ALCANCE Y DECISIONES.md`, sección 6.

### **Incluido inicialmente**

* Autenticación de todos los usuarios y gestión de usuarios por el administrador.
* Biblioteca compartida de modelos de escritos, con visibilidad compartida o privada.
* Búsqueda full-text y filtros por rama, jurisdicción y estado de revisión.
* Página de detalle con requisitos, documentación y estado de revisión.
* Fuentes jurídicas relacionadas y sus enlaces.
* Descarga en DOCX y copia de texto.
* Casos con documentos PDF y acceso explícito entre abogados.
* Categorías jerárquicas dinámicas para incorporar nuevas ramas y trámites.
* Asistente de IA por niveles, con citas verificables.
* Conjunto pequeño de modelos seleccionados y validados con la abogada.

El asistente de IA se incorpora de forma progresiva, según los niveles definidos en `00_ ALCANCE Y DECISIONES.md`, sección 7. **La biblioteca no depende del asistente:** si el tiempo no alcanza, se prioriza una biblioteca útil, clara y confiable.

### **Fuera del MVP**

* Multi-tenancy (varios estudios).
* Registro público de usuarios y recuperación de password por email.
* Gestión avanzada de expedientes (estados, plazos, partes).
* Búsqueda dentro del contenido de los archivos.
* Versionado de documentos, notificaciones y métricas avanzadas.
* Envío de documentos de casos al asistente de IA.
* Integraciones con plataformas judiciales.

### **Posibles ampliaciones**

* Historial avanzado de documentos y versionado.
* Búsqueda jurídica avanzada y cobertura extensa de jurisprudencia y doctrina.
* Automatización de revisiones de vigencia.
* Métricas y recomendaciones de contenido.
* Recuperación vectorial para el asistente, si el corpus crece.
* Integración con plataformas judiciales.

## **9\. Flujo principal del usuario**

1. El profesional inicia sesión.
2. Identifica una necesidad o un trámite.
3. Busca el modelo correspondiente.
4. Consulta su finalidad, requisitos y documentación necesaria.
5. Revisa las fuentes jurídicas asociadas.
6. Descarga el modelo en DOCX o copia su contenido.
7. Si lo necesita, comparte el trabajo con otro abogado a través de un caso.
8. Si está disponible, utiliza el asistente para comprender información o adaptar un borrador.
9. Verifica el contenido y las referencias.
10. Revisa y ajusta el documento antes de utilizarlo profesionalmente.

## **10\. Dependencias del proyecto**

* Disponibilidad de la abogada para responder preguntas y validar contenidos.  
* Identificación de una rama del derecho y procedimientos prioritarios.  
* Acceso legítimo a modelos y materiales de referencia.  
* Identificación de fuentes oficiales pertinentes para la jurisdicción seleccionada.  
* Definición de las condiciones de uso de bibliografía, doctrina y bases de datos.  
* Tiempo disponible para incorporar y revisar contenidos.  
* Viabilidad técnica, económica y temporal de la IA.  
* Definición de requisitos de privacidad y seguridad.

## **11\. Riesgos y mitigaciones**

| Riesgo | Mitigación propuesta |
| ----- | ----- |
| Información jurídica desactualizada | Registrar revisiones y establecer un proceso de actualización. |
| Errores en leyes o referencias | Priorizar fuentes verificables y permitir contrastar cada referencia. |
| Jurisprudencia inexistente o mal citada por IA | No aceptar citas generadas sin verificación; enlazar a fuentes comprobables. |
| Diferencias entre jurisdicciones | Identificar expresamente el ámbito de aplicación de cada recurso. |
| Disponibilidad limitada de la abogada | Seleccionar pocos procedimientos y acordar revisiones concretas. |
| Restricciones de derechos de autor o acceso | Verificar las condiciones antes de copiar, publicar o redistribuir materiales. |
| Exposición de información confidencial | Usar datos ficticios en las pruebas y definir permisos y medidas de seguridad. |
| Alcance excesivo | Priorizar biblioteca, fuentes y administración básica antes de sumar módulos. |
| Respuestas de IA que parezcan asesoramiento definitivo | Presentar la IA como asistencia y exigir revisión profesional. |

## **12\. Criterios para evaluar el MVP**

El MVP será útil si un abogado puede:

* Encontrar un modelo pertinente para un procedimiento seleccionado.  
* Comprender para qué sirve y qué requisitos debe cumplir.  
* Identificar la jurisdicción y el alcance del modelo.  
* Acceder a las fuentes jurídicas relacionadas.  
* Distinguir el contenido orientativo de la información respaldada por fuentes.  
* Copiar o descargar el modelo sin dificultades.  
* Reconocer si un contenido fue revisado y cuándo.  
* Completar estas tareas con menos esfuerzo de búsqueda que utilizando recursos dispersos.

La evaluación inicial podrá realizarse con tareas concretas y observación de usuarios, sin depender de métricas complejas.

## **13\. Decisiones pendientes**

* ¿En qué jurisdicción se enfocará la plataforma inicialmente?  
* ¿Qué rama del derecho conviene priorizar?  
* ¿Cuáles son los primeros tres a cinco procedimientos o modelos?  
* ¿Qué modelos y materiales se pueden incorporar legítimamente?  
* ¿Qué fuentes oficiales son las más pertinentes para esos procedimientos?  
* ¿Qué información debe acompañar obligatoriamente a cada modelo?  
* ¿Quién será responsable de revisar y actualizar los contenidos?  
* ¿Qué disponibilidad tendrá la abogada para validar el material?  
* ¿La IA es indispensable para el MVP o puede incorporarse después?  
* ¿Qué documentos y datos permitirá almacenar la primera versión?  
* ¿Cuánto tiempo tiene el equipo para desarrollar y probar el proyecto?

## 

## **14\. Próximos pasos**

1. Realizar una entrevista de seguimiento con la abogada.  
2. Seleccionar una jurisdicción, una rama del derecho y entre tres y cinco procedimientos iniciales.  
3. Identificar las fuentes oficiales correspondientes.  
4. Confirmar qué modelos se pueden compartir y bajo qué condiciones.  
5. Definir una estructura común para cada modelo y su información relacionada.  
6. Validar los primeros contenidos con la abogada.  
7. Transformar los casos de uso en historias de usuario y criterios de aceptación.  
8. Crear el backlog priorizado del MVP.  
9. Implementar y probar el flujo principal con usuarios de referencia.

## 

## **15\. Visión del producto**

Construir una herramienta práctica que ayude a los profesionales del derecho a encontrar, comprender y utilizar recursos jurídicos confiables, reduciendo el tiempo dedicado a la búsqueda y preparación de escritos.

La plataforma debe facilitar el trabajo profesional mediante contenidos organizados, fuentes trazables y herramientas de asistencia, sin reemplazar la responsabilidad ni el criterio del abogado.

