# **ESPECIFICACIÓN DE REQUISITOS DEL SOFTWARE (ERS)**

# **Lexora — Plataforma de Asistencia Jurídica**

**Versión:** 5.0
**Fecha:** 14/12/2026
**Estado:** Baseline funcional y alcance MVP actualizado
**Tipo de documento:** Especificación de Requisitos del Software (ERS)

> **Nota de revisión.** Esta versión reemplaza a la 1.0. Los cambios principales son: la plataforma pasa a ser una herramienta de estudio con múltiples usuarios autenticados; se incorpora el archivo de casos y documentos con acceso explícito; se reemplaza el aislamiento por usuario por un modelo de visibilidad; y se formaliza el alcance del asistente de IA en niveles.

> **Regla de precedencia.** Los requisitos de este documento son vinculantes. Cuando exista una diferencia con otro artefacto, se actualizan los artefactos inconsistentes; no se interpreta que este documento pierde vigencia.

---

# **1. Introducción**

## **1.1. Propósito**

Este documento establece los requisitos funcionales y no funcionales de **Lexora**, una plataforma web de asistencia jurídica para estudios jurídicos. Su objetivo es centralizar modelos de escritos, requisitos procesales y fuentes jurídicas verificables, y permitir la colaboración entre los profesionales del estudio.

Esta especificación es la referencia para el diseño, el desarrollo y la validación del sistema.

## **1.2. Alcance del sistema**

Lexora permite a los profesionales de un estudio jurídico:

- Buscar y consultar modelos de escritos jurídicos de su jurisdicción.
- Identificar los requisitos y la documentación necesarios para cada procedimiento.
- Consultar y verificar las fuentes jurídicas asociadas a cada modelo.
- Descargar los modelos en un formato editable.
- Compartir contenido con el resto del estudio.
- Organizar documentos por caso y otorgar acceso a otros abogados.
- Utilizar un asistente de IA apoyado exclusivamente en el contenido curado de la plataforma.

## **1.3. Definiciones y abreviaturas**

| Término | Definición |
| --- | --- |
| **ERS** | Especificación de Requisitos del Software |
| **MVP** | Producto Mínimo Viable: primera versión funcional que valida la propuesta de valor |
| **Actor** | Persona o sistema externo que interactúa con la plataforma |
| **Scope** | Ámbito de visibilidad de un recurso: `institution` o `private` |
| **Fuente jurídica** | Recurso que permite consultar o verificar información legal |
| **Modelo de escrito** | Documento de referencia para preparar una presentación jurídica, sujeto a revisión profesional |
| **Caso** | Contenedor de documentos de trabajo con acceso explícito entre abogados |
| **ACL** | Lista de control de acceso: relación entre un caso y sus miembros |
| **membreo colaborador** | Usuario agregado a un caso con permisos de lectura y carga |

---

# **2. Descripción general**

## **2.1. Contexto del problema**

Los profesionales del derecho consultan información dispersa entre sitios oficiales, legislación, jurisprudencia, bibliografía, documentos propios y herramientas de inteligencia artificial. Esa dispersión incrementa el tiempo de búsqueda y dificulta verificar la vigencia y procedencia de la información.

Las herramientas de IA agravan el problema cuando producen referencias inexistentes o desactualizadas y las presentan con aparente seguridad.

## **2.2. Objetivo general**

Desarrollar una plataforma web que permita a los profesionales de un estudio jurídico encontrar, comprender y adaptar modelos de escritos, con información procesal asociada y fuentes verificables, facilitando además la colaboración interna.

## **2.3. Objetivos específicos**

1. Centralizar modelos de escritos en una biblioteca compartida y organizada.
2. Facilitar la búsqueda y el filtrado de contenidos por rama y jurisdicción.
3. Presentar la finalidad, los requisitos y la documentación de cada modelo.
4. Permitir el acceso a las fuentes jurídicas asociadas y su verificación.
5. Distinguir el contenido revisado del contenido sin revisar.
6. Habilitar la colaboración entre abogados mediante el intercambio de contenido y el acceso a casos.
7. Proteger la información de los casos y de los clientes mediante control de acceso en el servidor.
8. Incorporar un asistente de IA que responda únicamente sobre el contenido curado y cite sus fuentes.

## **2.4. Tipos de usuarios**

### **2.4.1. Abogado**

Usuario principal. Profesional del estudio jurídico. Consulta la biblioteca, carga y edita contenido compartido, y gestiona sus casos.

### **2.4.2. Propietario de caso (owner)**

Abogado que creó un caso. Además de sus permisos como abogado, gestiona la membresía del caso.

### **2.4.3. Colaborador de caso (collaborator)**

Abogado agregado a un caso por su propietario. Puede consultar el caso, subir y descargar documentos.

> **Nota:** los roles `owner` y `collaborator` son específicos de cada caso, no roles globales del sistema.

### **2.4.4. Administrador de plataforma**

Miembro del equipo responsable de la operación técnica del sistema. Gestiona usuarios y puede curar cualquier contenido de la biblioteca.

**Restricción:** no accede a casos de los que no sea miembro.

### **2.4.5. Usuario anónimo**

Persona sin sesión válida. Solo puede iniciar sesión. No puede listar ni consultar contenido protegido.

## **2.5. Matriz de alcance funcional**

| Módulo | Funcionalidad incluida | Prioridad MVP | Condición |
|---|---|---|---|
| Acceso | Inicio/cierre de sesión, sesión persistente, usuario actual y cambio de password | Debe tener | Obligatorio |
| Usuarios | Alta, edición, listado, activación y desactivación | Debe tener | Solo administrador |
| Biblioteca | Listado, búsqueda, filtros, detalle y clasificación de modelos | Debe tener | Obligatorio |
| Biblioteca | Creación, edición, eliminación lógica y visibilidad de modelos | Debe tener | Creador o administrador |
| Bibliografía | Registro, consulta, edición y asociación de fuentes jurídicas | Debe tener | Creador o administrador |
| Revisión | Estado revisado con fecha y responsable | Debe tener | Obligatorio |
| Exportación | Descarga DOCX y copia de texto | Debe tener | Obligatorio |
| Administración | Categorías, jurisdicciones y búsquedas sin resultados | Debe tener | Categorías obligatorias; jurisdicción mínima Corrientes |
| Casos | Crear, editar, listar, archivar y compartir casos | Debe tener | Obligatorio |
| Documentos | Carga PDF firmada, confirmación, descarga firmada y eliminación | Debe tener | Obligatorio |
| IA N1 | Explicar un modelo con citas verificadas | Debe tener | Condicionada a N0; si se retrasa no bloquea la biblioteca |
| IA N2 | Adaptar un modelo con borrador y cambios señalados | Debería tener | Primer nivel posterior a N1 |
| IA N3 | Preguntas libres sobre el corpus visible | Podría tener | Stretch; primer recorte |

---

# **3. Requisitos funcionales**

## **3.1. Autenticación y usuarios**

### **RF-01. Iniciar y cerrar sesión**

El sistema debe permitir a un usuario autenticarse con email y password, y cerrar su sesión.

**Criterio de aceptación:** con credenciales válidas el usuario accede al sistema y mantiene la sesión entre recargas. Al cerrar sesión, deja de acceder a contenido protegido.

### **RF-02. Cambiar la contraseña**

El sistema debe permitir a un usuario autenticado modificar su propia contraseña, requiriendo la contraseña actual.

**Criterio de aceptación:** el cambio se aplica únicamente si la contraseña actual es correcta.

### **RF-03. Gestionar usuarios**

El sistema debe permitir al administrador listar, consultar, crear, editar, activar y desactivar usuarios.

**Criterio de aceptación:** un usuario creado por el administrador puede iniciar sesión con las credenciales asignadas. Un usuario desactivado no puede iniciar sesión ni realizar operaciones protegidas. Un administrador no puede desactivarse a sí mismo.

### **RF-04. Acceso restringido al sistema**

El sistema no debe exponer contenido a usuarios no autenticados.

**Criterio de aceptación:** toda ruta de contenido redirige al inicio de sesión cuando no existe sesión válida. Ninguna API de contenido responde sin autenticación.

---

## **3.2. Biblioteca de modelos**

### **RF-05. Listar modelos**

El sistema debe presentar la biblioteca compartida de modelos, con paginación.

**Criterio de aceptación:** un usuario autenticado visualiza la lista de modelos del estudio y puede navegar entre páginas.

### **RF-06. Buscar modelos**

El sistema debe permitir la búsqueda por palabras clave sobre el título, resumen, finalidad y contenido del modelo, con soporte para español.

**Criterio de aceptación:** al ingresar un término, el sistema presenta los modelos coincidentes ordenados por relevancia.

### **RF-07. Filtrar modelos**

El sistema debe permitir filtrar por rama del derecho, jurisdicción y estado de revisión.

**Criterio de aceptación:** el usuario aplica un filtro y obtiene el subconjunto correspondiente. Los filtros se combinan entre sí.

### **RF-08. Consultar el detalle de un modelo**

El sistema debe presentar la ficha completa del modelo: título, resumen, finalidad, cuándo usarlo, limitaciones, requisitos, documentación, contenido, rama, jurisdicción, fuentes asociadas, estado de revisión, autor y fecha de última revisión.

**Criterio de aceptación:** el usuario accede al detalle y distingue claramente la información disponible de la no incorporada. Si el contenido no está revisado, la interfaz lo indica de forma visible.

### **RF-09. Crear y editar modelos**

El sistema debe permitir a los abogados crear y editar modelos de la biblioteca compartida.

**Criterio de aceptación:** un abogado crea un modelo, lo guarda y lo visualiza en la biblioteca. Puede editar un modelo existente.

### **RF-10. Definir la visibilidad de un modelo**

El sistema debe permitir al creador de un modelo definirlo como contenido del estudio o como contenido privado propio.

**Criterio de aceptación:** un modelo privado solo es accesible para su creador. Al cambiar la visibilidad a contenido del estudio, el resto de los usuarios autenticados accede a él.

### **RF-11. Marcar contenido como revisado**

El sistema debe permitir registrar que un contenido fue revisado, indicando fecha y responsable.

**Criterio de aceptación:** un contenido revisado muestra fecha y autor de la revisión. Un contenido sin revisión no presenta esa información y se visualiza como no validado.

---

## **3.3. Fuentes jurídicas**

### **RF-12. Registrar fuentes**

El sistema debe permitir registrar fuentes jurídicas con tipo, título, organismo, URL, jurisdicción, fecha de publicación, fecha de revisión y observaciones.

**Criterio de aceptación:** un usuario autorizado registra una fuente y la consulta en el catálogo.

### **RF-13. Asociar fuentes a modelos**

El sistema debe permitir asociar y desasociar una o más fuentes respecto de un modelo.

**Criterio de aceptación:** las fuentes asociadas aparecen en la ficha del modelo y pueden consultarse. Al desasociar, dejan de aparecer.

### **RF-14. Acceder a la fuente**

El sistema debe facilitar el acceso al recurso externo cuando la fuente tenga una URL registrada.

**Criterio de aceptación:** el usuario accede al enlace desde la ficha del modelo.

---

## **3.4. Descarga y copia**

### **RF-15. Descargar el modelo en DOCX**

El sistema debe permitir descargar el contenido de un modelo en formato DOCX, conservando la estructura del texto.

**Criterio de aceptación:** el archivo descargado se abre correctamente en un procesador de textos y permite su edición.

### **RF-16. Copiar el texto del modelo**

El sistema debe permitir copiar el contenido del modelo al portapapeles.

**Criterio de aceptación:** el contenido copiado conserva la estructura del texto.

---

## **3.5. Casos y documentos**

### **RF-17. Gestionar casos**

El sistema debe permitir crear, editar y archivar casos con título y descripción.

**Criterio de aceptación:** un abogado crea un caso y lo visualiza en su lista de casos.

### **RF-18. Consultar casos propios**

El sistema debe presentar a cada usuario únicamente los casos de los que es miembro.

**Criterio de aceptación:** un usuario no puede ver, en ningún listado ni por acceso directo, un caso del que no es miembro.

### **RF-19. Compartir un caso**

El propietario de un caso debe poder agregar colaboradores y revocar su acceso.

**Criterio de aceptación:** al agregar un colaborador, este accede al caso y a sus documentos. Al revocar el acceso, el colaborador pierde el acceso de inmediato.

### **RF-20. Subir documentos a un caso**

El sistema debe permitir a los miembros de un caso adjuntar documentos PDF de hasta 10 MB.

**Criterio de aceptación:** el documento se sube, queda asociado al caso y es accesible para todos sus miembros.

### **RF-21. Descargar documentos**

El sistema debe permitir a los miembros de un caso descargar los documentos asociados, entregando el archivo mediante una referencia de acceso de vigencia limitada.

**Criterio de aceptación:** el miembro descarga el documento. Un usuario sin acceso no puede obtener el archivo, ni siquiera con una referencia previamente emitida después de su vencimiento.

### **RF-22. Eliminar documentos**

El sistema debe permitir eliminar un documento al usuario que lo subió y al propietario del caso.

**Criterio de aceptación:** el documento eliminado deja de estar disponible para los miembros del caso.

---

## **3.6. Categorías y jurisdicciones**

### **RF-23. Gestionar categorías**

El sistema debe permitir crear y editar categorías jerárquicas, de modo que sea posible incorporar nuevas ramas del derecho y nuevos trámites sin modificar el sistema.

**Criterio de aceptación:** un usuario autorizado crea una rama, un trámite dentro de ella y clasifica un modelo en esa categoría.

### **RF-24. Gestionar jurisdicciones**

El sistema debe permitir registrar jurisdicciones y asociarlas a modelos, fuentes y casos.

**Criterio de aceptación:** un modelo muestra su jurisdicción y puede filtrarse por ella.

---

## **3.7. Observabilidad**

### **RF-25. Registrar búsquedas sin resultados**

El sistema debe registrar las búsquedas que no devuelven resultados, junto con la cantidad de coincidencias obtenidas.

**Criterio de aceptación:** el administrador puede consultar qué términos no produjeron resultados. El registro no contiene datos personales ni contenido de casos.

---

## **3.8. Asistente de inteligencia artificial**

### **RF-26. Explicar un modelo**

El sistema debe permitir solicitar una explicación de un modelo: para qué sirve, cuándo corresponde usarlo y qué aspectos requieren revisión.

**Criterio de aceptación:** la respuesta se basa en el modelo y sus fuentes asociadas, e incluye referencias a las fuentes utilizadas.

### **RF-27. Adaptar un modelo**

El sistema debe permitir solicitar un borrador adaptado de un modelo, indicando la jurisdicción o la necesidad concreta.

**Criterio de aceptación:** el sistema devuelve un borrador orientativo con los cambios señalados, acompañado de un aviso de revisión profesional.

### **RF-28. Consultar sobre el corpus**

El sistema debe permitir formular preguntas sobre el contenido disponible en la biblioteca.

**Criterio de aceptación:** la respuesta se apoya en modelos y fuentes existentes e incluye sus referencias. Si no existe evidencia suficiente, el sistema lo comunica.

### **RF-29. Citar fuentes verificables**

Toda respuesta del asistente debe referenciar únicamente identificadores de fuentes existentes y accesibles para el usuario que consulta.

**Criterio de aceptación:** toda referencia incluida corresponde a una fuente registrada y visible para el usuario. Ninguna referencia inexistente se presenta al usuario.

### **RF-30. Reconocer la ausencia de evidencia**

El sistema debe comunicar explícitamente cuando no dispone de información suficiente para responder.

**Criterio de aceptación:** ante una consulta sin respaldo en el contenido disponible, el sistema indica que no encontró información suficiente y no genera una respuesta especulativa.

### **RF-31. Limitar el uso del asistente**

El sistema debe aplicar límites de uso para controlar el costo y prevenir el abuso.

**Criterio de aceptación:** superado el límite configurado, el sistema informa al usuario y no ejecuta la consulta.

**Restricción de alcance:** los niveles del asistente se incorporan de forma progresiva, según lo definido en `00_ ALCANCE Y DECISIONES.md`, sección 7. La biblioteca no depende de este módulo.

### **RF-32. Consultar la sesión actual**

El sistema debe permitir obtener los datos públicos del usuario asociado a la sesión activa.

**Criterio de aceptación:** una cookie válida devuelve el usuario actual. Una cookie ausente, vencida o inválida responde `401`.

### **RF-33. Administrar modelos y fuentes**

El sistema debe permitir eliminar un modelo de manera lógica, consultar fuentes por listado o detalle, editar fuentes y eliminarlas solo si no están asociadas a modelos.

**Criterio de aceptación:** el creador o un administrador puede administrar modelos que tiene permiso de editar. Una fuente asociada no se elimina silenciosamente y devuelve un conflicto cuando corresponda.

### **RF-34. Editar y archivar casos**

El sistema debe permitir al propietario modificar el título y la descripción de un caso y cambiar su estado a archivado.

**Criterio de aceptación:** solo el propietario puede editar o archivar. Los colaboradores pueden continuar leyendo mientras sean miembros, pero no modifican la ficha ni el estado.

### **RF-35. Consultar jurisdicciones**

El sistema debe listar las jurisdicciones disponibles y permitir asociarlas a modelos y fuentes.

**Criterio de aceptación:** la jurisdicción inicial `Corrientes` está disponible y puede utilizarse como filtro o referencia de clasificación.

### **RF-36. Editar categorías**

El sistema debe permitir modificar el nombre y la posición de una categoría sin romper su jerarquía.

**Criterio de aceptación:** no puede excederse una profundidad de tres niveles ni existir nombres duplicados entre categorías hermanas.

### **RF-37. Consultar miembros de un caso**

El sistema debe permitir a cada miembro ver la lista de propietarios y colaboradores del caso.

**Criterio de aceptación:** un usuario que no pertenece al caso no obtiene la lista ni confirma la existencia del caso.

### **RF-38. Confirmar cargas de documentos**

El sistema debe permitir confirmar que un archivo fue almacenado correctamente y exponerlo como disponible.

**Criterio de aceptación:** una carga cancelada o fallida permanece pendiente y no puede descargarse.

### **RF-39. Consultar búsquedas sin resultados**

El sistema debe permitir al administrador consultar el historial de búsquedas que no tuvieron resultados y su fecha.

**Criterio de aceptación:** el listado permite identificar términos faltantes sin mostrar datos personales ni texto de casos.

---

# **4. Requisitos no funcionales**

## **RNF-01. Usabilidad**

La interfaz debe permitir completar el flujo principal —encontrar un modelo, comprenderlo y descargarlo— sin recorridos innecesarios. La organización de la información debe responder a la práctica profesional.

## **RNF-02. Trazabilidad de la información**

Los contenidos deben permitir identificar su procedencia. El sistema no debe presentar información como vigente o validada si no existe una revisión que lo respalde.

## **RNF-03. Autorización en el servidor**

Toda verificación de permisos debe ejecutarse en el servidor. La interfaz puede ocultar acciones no permitidas, pero nunca es el mecanismo de control.

## **RNF-04. Aislamiento de acceso**

Un usuario no debe poder acceder a casos, documentos o contenido privado de otro usuario. Los recursos sin permiso de lectura deben responder como inexistentes.

## **RNF-05. Protección de archivos**

Los archivos se almacenan en un depósito privado. La carga y la descarga se realizan mediante referencias firmadas de vigencia limitada. No se exponen ubicaciones permanentes de archivos.

## **RNF-06. Privacidad de datos**

No deben incorporarse documentos reales de clientes en los entornos de desarrollo y demostración. Los datos de prueba son ficticios.

## **RNF-07. Confidencialidad respecto del asistente**

El asistente no debe recibir ni procesar documentos aportados por los usuarios. Su alcance se limita al contenido de la biblioteca.

## **RNF-08. Mantenibilidad**

La aplicación debe permitir incorporar nuevas categorías, modelos, fuentes y jurisdicciones sin reestructuración. La estructura del proyecto debe reflejar la separación entre interfaz y API.

## **RNF-09. Compatibilidad**

La interfaz debe funcionar en navegadores modernos y responder a distintos tamaños de pantalla. La prioridad de uso es escritorio; se garantiza la usabilidad en pantallas pequeñas para consulta.

## **RNF-10. Rendimiento**

Las operaciones de consulta, búsqueda y navegación deben responder en tiempos adecuados para una experiencia fluida en el entorno de despliegue definido.

## **RNF-11. Consistencia de la validación**

Las reglas de validación de datos deben ser consistentes entre la interfaz y la API, mediante esquemas compartidos.

## **RNF-12. Registro de uso del asistente**

El sistema debe registrar metadatos de uso del asistente (tipo de operación, modelo y consumo de tokens) sin almacenar el texto de las consultas ni de las respuestas.

## **RNF-13. Seguridad de las sesiones**

Las sesiones deben almacenarse en cookies `httpOnly`, con `SameSite=Lax` y `Secure` en producción. El frontend no debe leer ni conservar por sí mismo el identificador de sesión.

## **RNF-14. Paginación y respuestas predecibles**

Los listados deben aceptar paginación con límites acotados y devolver el total y la cantidad de páginas. Los errores deben seguir una estructura estable con código, mensaje y detalles opcionales.

## **RNF-15. Retención y eliminación de archivos**

El sistema debe conservar metadatos de cargas, eliminar físicamente el objeto o dejarlo inaccesible al eliminar el documento y evitar referencias permanentes. Las URLs emitidas deben tener vigencia corta.

## **RNF-16. Auditoría mínima**

Las operaciones críticas deben conservar suficiente información para investigar cambios de permisos, revisiones de contenido y uso del asistente, sin registrar datos sensibles de casos ni texto de consultas de IA.

---

# **5. Casos de uso**

> **Convención:** el ERS es la fuente de verdad para la numeración de casos de uso. Cualquier otro documento referencia estos identificadores.

## **CU-01. Iniciar sesión**

**Actor principal:** Abogado.
**Objetivo:** Acceder al sistema.
**Precondiciones:** el usuario existe y está activo.
**Flujo principal:** el usuario ingresa sus credenciales; el sistema las valida; el sistema establece la sesión y muestra la biblioteca.
**Flujo alternativo:** credenciales inválidas → el sistema informa el error sin revelar si el email existe.
**Postcondición:** el usuario accede al contenido protegido.

## **CU-02. Buscar y filtrar modelos**

**Actor principal:** Abogado.
**Objetivo:** Encontrar un modelo pertinente.
**Precondiciones:** existe sesión válida y hay modelos cargados.
**Flujo principal:** el usuario ingresa un término o aplica filtros; el sistema presenta los resultados; el usuario selecciona un modelo; el sistema muestra su detalle.
**Flujo alternativo:** sin coincidencias → el sistema informa que no hay resultados y registra la búsqueda.
**Postcondición:** el usuario consulta un modelo pertinente o ajusta la búsqueda.

## **CU-03. Consultar el detalle de un modelo**

**Actor principal:** Abogado.
**Objetivo:** Comprender la finalidad, los requisitos y las fuentes del modelo.
**Precondiciones:** el modelo existe y es accesible para el usuario.
**Flujo principal:** el usuario abre el modelo; el sistema presenta la ficha completa, incluyendo requisitos, documentación, fuentes y estado de revisión.
**Flujo alternativo:** el contenido no está revisado → el sistema lo indica visiblemente.
**Postcondición:** el usuario dispone de la información registrada.

## **CU-04. Consultar una fuente jurídica**

**Actor principal:** Abogado.
**Objetivo:** Acceder a una fuente relacionada con un modelo.
**Precondiciones:** el modelo tiene al menos una fuente asociada.
**Flujo principal:** el usuario selecciona una fuente; el sistema facilita el acceso al recurso.
**Flujo alternativo:** la fuente no tiene URL → el sistema muestra sus datos bibliográficos.
**Postcondición:** el usuario accede a la fuente o identifica su referencia.

## **CU-05. Descargar un modelo**

**Actor principal:** Abogado.
**Objetivo:** Obtener el modelo en un formato editable.
**Precondiciones:** el modelo está disponible y es accesible.
**Flujo principal:** el usuario selecciona la descarga; el sistema genera y entrega el archivo DOCX.
**Flujo alternativo:** error de generación → el sistema informa que la operación no pudo completarse.
**Postcondición:** el usuario obtiene el archivo.

## **CU-06. Cargar un modelo en la biblioteca compartida**

**Actor principal:** Abogado.
**Objetivo:** Incorporar un modelo para uso del estudio.
**Precondiciones:** existe sesión válida.
**Flujo principal:** el usuario completa los datos del modelo y su contenido; define la visibilidad; guarda; el sistema valida y registra el contenido.
**Flujo alternativo:** campos obligatorios incompletos → el sistema informa los errores.
**Postcondición:** el modelo queda disponible según su visibilidad.

## **CU-07. Asociar fuentes a un modelo**

**Actor principal:** Abogado.
**Objetivo:** Vincular fuentes jurídicas con un modelo.
**Precondiciones:** el modelo existe; el usuario tiene permiso de edición.
**Flujo principal:** el usuario registra o selecciona fuentes; las asocia al modelo; el sistema registra la relación.
**Flujo alternativo:** la fuente ya está asociada → el sistema lo advierte.
**Postcondición:** las fuentes quedan visibles en la ficha del modelo.

## **CU-08. Crear un caso**

**Actor principal:** Abogado.
**Objetivo:** Organizar documentos de trabajo.
**Precondiciones:** existe sesión válida.
**Flujo principal:** el usuario crea un caso con título y descripción; el sistema lo registra y lo asigna como propietario.
**Postcondición:** el caso existe y solo su propietario es miembro.

## **CU-09. Compartir un caso con otro abogado**

**Actor principal:** Propietario del caso.
**Objetivo:** Otorgar acceso a otro abogado.
**Precondiciones:** el usuario es propietario del caso; el usuario a agregar existe y está activo.
**Flujo principal:** el propietario agrega a un colaborador; el sistema registra la membresía; el colaborador accede al caso y a sus documentos.
**Flujo alternativo:** el usuario agregado ya es miembro → el sistema lo informa.
**Postcondición:** el colaborador accede al caso.

## **CU-10. Revocar el acceso a un caso**

**Actor principal:** Propietario del caso.
**Objetivo:** Retirar el acceso a un colaborador.
**Precondiciones:** el usuario es propietario; el colaborador es miembro.
**Flujo principal:** el propietario revoca la membresía; el sistema la elimina; el colaborador pierde el acceso de inmediato.
**Postcondición:** el colaborador ya no puede acceder al caso ni a sus documentos.

## **CU-11. Subir un documento a un caso**

**Actor principal:** Miembro del caso.
**Objetivo:** Incorporar documentación al caso.
**Precondiciones:** el usuario es miembro del caso.
**Flujo principal:** el usuario selecciona el archivo; el sistema valida tipo y tamaño; el sistema entrega una referencia de carga; el cliente sube el archivo; el sistema registra el documento.
**Flujo alternativo:** tipo o tamaño inválido → el sistema rechaza la operación; carga interrumpida → el documento queda en estado pendiente y no se expone.
**Postcondición:** el documento queda disponible para los miembros.

## **CU-12. Descargar un documento**

**Actor principal:** Miembro del caso.
**Objetivo:** Obtener un documento del caso.
**Precondiciones:** el usuario es miembro del caso.
**Flujo principal:** el usuario solicita el documento; el sistema valida el acceso; el sistema entrega una referencia de descarga de vigencia limitada; el usuario descarga.
**Flujo alternativo:** sin acceso → el sistema responde como si el recurso no existiera.
**Postcondición:** el usuario obtiene el documento.

## **CU-13. Eliminar un documento**

**Actor principal:** Usuario que subió el documento o propietario del caso.
**Flujo principal:** el usuario solicita la eliminación; el sistema valida el permiso; el documento deja de estar disponible.
**Postcondición:** el documento no es accesible para los miembros.

## **CU-14. Cargar una categoría**

**Actor principal:** Abogado autorizado.
**Objetivo:** Incorporar una rama o un trámite.
**Flujo principal:** el usuario crea la categoría, indicando su padre; el sistema valida y registra.
**Postcondición:** la categoría queda disponible para clasificar contenido.

## **CU-15. Marcar un contenido como revisado**

**Actor principal:** Abogado.
**Objetivo:** Indicar que un contenido fue validado.
**Precondiciones:** el contenido existe; el usuario tiene permiso de edición.
**Flujo principal:** el usuario completa la revisión; el sistema registra fecha y responsable.
**Postcondición:** el contenido se presenta como revisado.

## **CU-16. Gestionar usuarios**

**Actor principal:** Administrador de plataforma.
**Flujo principal:** el administrador lista usuarios o crea uno nuevo; el sistema valida y registra.
**Flujo alternativo:** email duplicado → el sistema lo informa.
**Postcondición:** el usuario queda disponible para autenticarse.

## **CU-17. Consultar el asistente sobre un modelo**

**Actor principal:** Abogado.
**Precondiciones:** el modelo es accesible para el usuario; el asistente está habilitado.
**Flujo principal:** el usuario solicita una explicación o adaptación; el sistema arma el contexto con el modelo y sus fuentes accesibles; el asistente genera la respuesta; el sistema valida las citas y presenta la respuesta con sus referencias y el aviso de revisión profesional.
**Flujo alternativo:** sin evidencia suficiente → el sistema lo comunica; cita inexistente → se descarta la referencia y se marca la respuesta.
**Postcondición:** el usuario obtiene asistencia sujeta a su evaluación profesional.

## **CU-18. Consultar al asistente sobre el corpus**

**Actor principal:** Abogado.
**Precondiciones:** el asistente está habilitado.
**Flujo principal:** el usuario formula una pregunta; el sistema recupera contenido accesible; el asistente responde con referencias.
**Flujo alternativo:** sin resultados relevantes → el sistema comunica que no encontró información suficiente.
**Postcondición:** el usuario obtiene una respuesta fundamentada o una negativa explícita.

---

# **6. Reglas de negocio**

| Código | Regla |
| --- | --- |
| **RN-01** | Los modelos y la información son recursos de asistencia. No sustituyen el criterio profesional ni la responsabilidad del abogado. |
| **RN-02** | Todo modelo debe revisarse y adaptarse antes de usarse en un caso concreto. |
| **RN-03** | Los contenidos deben permitir identificar su procedencia. Se priorizan las fuentes oficiales. |
| **RN-04** | La carga de un contenido no implica su validación. El sistema debe distinguir el contenido revisado del no revisado. |
| **RN-05** | Los contenidos pueden marcarse para revisión cuando se detecten cambios normativos o errores. |
| **RN-06** | La incorporación y reproducción de materiales debe respetar las condiciones de acceso y los derechos de autor. |
| **RN-07** | No deben incorporarse documentos reales de clientes sin las medidas de protección y autorizaciones correspondientes. En desarrollo y demostración se utilizan datos ficticios. |
| **RN-08** | Las respuestas del asistente no deben considerarse correctas por el hecho de ser generadas. Sus referencias deben poder verificarse. |
| **RN-09** | Un caso y sus documentos son accesibles únicamente a sus miembros. |
| **RN-10** | El administrador de plataforma no accede a casos de los que no es miembro. |
| **RN-11** | El contenido cargado con visibilidad de estudio es accesible a todos los usuarios autenticados; el contenido privado es accesible únicamente a su creador. |
| **RN-12** | La revocación del acceso a un caso produce efecto inmediato sobre el acceso al caso y a sus documentos. |

---

# **7. Restricciones y supuestos**

## **7.1. Restricciones**

1. El alcance debe ajustarse al tiempo disponible hasta el 5 de diciembre: cuatro integrantes y aproximadamente seis semanas.
2. La información jurídica debe poder verificarse mediante referencias.
3. La incorporación de materiales está sujeta a las condiciones de uso correspondientes.
4. Los documentos se almacenan en un depósito privado con acceso mediante referencias firmadas.
5. El asistente depende de la viabilidad técnica, económica y de privacidad del proveedor elegido.
6. La plataforma corresponde a una única institución. No contempla múltiples estudios.

## **7.2. Supuestos**

1. El estudio utiliza un único conjunto de credenciales por abogado.
2. Los usuarios son creados por el administrador; no existe alta autónoma.
3. La jurisdicción inicial es Corrientes, Argentina.
4. En desarrollo y demostración se utilizan datos ficticios.
5. Una profesional del derecho colabora en la validación de los contenidos.
6. El volumen de contenido del MVP permite utilizar búsqueda full-text sin recuperación vectorial.

## **7.3. Aspectos pendientes de definición**

| Pendiente | Responsable | Fecha límite |
| --- | --- | --- |
| Rama del derecho prioritaria | Abogada | 28/10 |
| Trámites y modelos iniciales | Abogada | 28/10 |
| Autorización de uso de los modelos | Abogada | 28/10 |
| Proveedor de IA | Arquitectura | Durante N0 |

---

# **8. Alcance del MVP**

## **8.1. MVP mínimo funcional**

El MVP queda delimitado por los siguientes bloques. Se considera entregable solo si están completos los bloques marcados como obligatorios.

| Prioridad | Bloque | Funcionalidades mínimas |
|---|---|---|
| Obligatorio | Acceso | Login, logout, usuario actual y cambio de password |
| Obligatorio | Usuarios | Alta, listado, edición y activación/desactivación por administrador |
| Obligatorio | Biblioteca | Listado paginado, búsqueda full-text, filtros, detalle completo y gestión de visibilidad |
| Obligatorio | Contenido | Crear y editar modelos; registrar, editar y asociar fuentes; categorías y jurisdicciones |
| Obligatorio | Revisión | Estado de revisión, fecha y responsable |
| Obligatorio | Exportación | Descarga DOCX y copia de texto |
| Obligatorio | Casos | Crear, listar, editar, archivar y compartir casos |
| Obligatorio | Documentos | Carga y descarga firmada de PDF hasta 10 MB, confirmación y eliminación |
| Obligatorio | Seguridad | Autorización en servidor, aislamiento de casos, modelo privado y URLs temporales |
| Obligatorio | Operación | Registro de búsquedas sin resultados y datos ficticios en desarrollo/demos |
| Condicional | IA N1 | Explicar un modelo con citas verificables y negativa ante falta de evidencia |
| Debería tener | IA N2 | Adaptación orientativa con cambios señalados y aviso profesional |
| Stretch | IA N3 | Pregunta libre sobre el corpus visible |

## **8.2. Límites de prioridad y recorte**

1. **Núcleo del MVP:** biblioteca, fuentes, búsqueda, revisión, exportación y seguridad.
2. **Segundo bloque obligatorio:** usuarios y colaboración por casos/documentos.
3. **IA independiente:** N1 puede retrasarse sin inutilizar el sistema, pero si se entrega debe cumplir grounding y citación. N2 sigue a N1. N3 es el primer recorte.
4. **Congelamiento:** una propuesta no entra al MVP si incrementa el alcance sin acercar al objetivo de encontrar un modelo útil y entenderlo en menos de dos minutos.

## **8.3. Excluido del MVP**

Multi-tenancy · registro público de usuarios · recuperación de password por email · verificación de email · gestión avanzada de expedientes · búsqueda dentro del contenido de archivos · versionado de documentos · antivirus · notificaciones · métricas avanzadas · pagos · integraciones con sistemas judiciales · internacionalización · envío de documentos de casos al asistente.

> El detalle y la justificación de cada exclusión están en `00_ ALCANCE Y DECISIONES.md`, sección 6.2.

---

# **9. Criterios generales de aceptación**

El MVP se considera funcionalmente validado cuando:

1. Un usuario no autenticado no accede a ningún contenido protegido.
2. Un abogado encuentra un modelo mediante búsqueda o filtros.
3. Puede consultar la finalidad, los requisitos y la documentación del modelo.
4. Puede identificar y acceder a las fuentes asociadas.
5. Puede descargar el modelo en DOCX y copiar su texto.
6. Puede cargar un modelo que el resto del estudio visualiza.
7. Puede crear un caso, compartirlo con otro abogado y que este acceda a sus documentos.
8. Al revocar el acceso, el colaborador deja de acceder al caso y a sus documentos.
9. Un usuario sin permisos no puede acceder a casos ajenos ni a contenido privado de otro usuario.
10. El sistema distingue el contenido revisado del no revisado.
11. El asistente responde con referencias verificables o comunica la ausencia de evidencia.
12. La interfaz permite completar el flujo principal sin dificultades relevantes.

La validación incluye pruebas funcionales, pruebas de autorización y una evaluación de uso con la profesional de referencia.

## **9.1. Trazabilidad de requisitos**

| Área | Requisitos principales | Contrato/API | Evidencia |
|---|---|---|---|
| Sesión y usuarios | RF-01 a RF-04, RF-32 | `auth.yaml`, `users.yaml` | Pruebas AUTH |
| Biblioteca | RF-05 a RF-11, RF-33 | `models.yaml` | Pruebas MOD |
| Fuentes | RF-12 a RF-14, RF-33 | `sources.yaml`, `models.yaml` | Pruebas de fuentes |
| Exportación | RF-15 y RF-16 | `export.yaml` | Prueba de DOCX |
| Casos y membresía | RF-17 a RF-19, RF-34, RF-37 | `cases.yaml` | Pruebas CASE |
| Documentos | RF-20 a RF-22, RF-38 | `documents.yaml` | Pruebas DOC |
| Categorías y jurisdicción | RF-23, RF-24, RF-35, RF-36 | `categories.yaml`, `jurisdictions.yaml` | Pruebas de integración |
| Observabilidad | RF-25, RF-39 | `admin.yaml` | Prueba de registros |
| IA | RF-26 a RF-31 | `ai.yaml` | Conjunto de evaluación N0 |

---

# **10. Conclusión**

Esta especificación define los requisitos de Lexora como herramienta de asistencia jurídica para un estudio jurídico, con énfasis en la trazabilidad de la información, el control de acceso y la colaboración entre profesionales.

El sistema prioriza la utilidad práctica sobre la cantidad de funcionalidades. Toda incorporación futura debe mantener como criterio central la resolución de una necesidad concreta y demostrable.
