# **Lexora — Plan de Pruebas**

**Versión:** v1
**Fecha:** 22/10/2026
**Objetivo asociado:** O18 (pruebas de autorización), O22 (pruebas de extremo a extremo)
**Documentos relacionados:** `02_ Lexora - ERS.md` (RNF-01 a RNF-12), `04_ Lexora - MODELO DE DATOS.md` §4, `06_ Lexora - CONTRATO DE API.md`, `09_ Lexora - OBJETIVOS Y TAREAS.md`

---

# **1. Principio rector**

> **Un sistema que expone datos de clientes no es un MVP incompleto: es un sistema roto.**

Este plan prioriza una sola cosa por encima de todo: **demostrar que un usuario no puede acceder a datos que no le corresponden.** El resto de las pruebas son importantes; estas son obligatorias.

Todo lo demás en este documento se ordena alrededor de esa prioridad.

---

# **2. Herramientas**

| Herramienta | Rol | Por qué |
| --- | --- | --- |
| **Vitest** | Ejecutor de pruebas | Nativo para TypeScript y ESM; el repo usa `"type": "module"` |
| **Supertest** | Peticiones HTTP a la API | Prueba la API tal como la consume el frontend, sin levantar el servidor a mano |
| **Postgres real** | Base de datos de prueba | Ver nota abajo |
| **@testcontainers / docker-compose** | Provisión de la base | Base descartable y reproducible por corrida |
| **Testing Library** | Componentes del frontend | Prueba desde la perspectiva del usuario, no de la implementación |

## **2.1. Por qué Postgres real y no mocks**

Las pruebas de autorización verifican que una consulta **devuelve o no devuelve** filas según la membresía del usuario. Si se mockea la capa de datos, la prueba solo confirma que el mock responde como se le programó — **no confirma que la consulta SQL filtre correctamente.**

Ejemplo de lo que un mock no detectaría:

```sql
-- Query con el bug real:
SELECT * FROM cases WHERE id = $1;
-- ⚠️ Falta el JOIN con case_members. El mock no lo vería.
```

La prueba con base real detecta esto de inmediato: el usuario que no es miembro recibe filas, y la prueba falla.

**Regla:** toda prueba que verifique autorización o visibilidad se ejecuta contra Postgres real.

---

# **3. Pirámide de pruebas adaptada a este proyecto**

```
                    ╱╲
                   ╱  ╲        E2E (pocas, críticas)
                  ╱ 6  ╲       flujos completos manuales/asistidos
                 ╱──────╲
                ╱        ╲     Integración (el núcleo)
               ╱    ~60   ╲    API + base real, incluyen TODA la
              ╱            ╲   autorización
             ╱──────────────╲
            ╱                ╲  Unitarias (selectivas)
           ╱       ~30        ╲ lógica pura: Markdown→DOCX,
          ╱                    ╲ validaciones, helpers
         ╱──────────────────────╲
```

**Desviación deliberada de la pirámide clásica:** en este proyecto, las pruebas de **integración pesan más que las unitarias**. La razón es simple: el riesgo del proyecto no está en la lógica interna de una función, está en **si una consulta filtra datos correctamente**. Eso solo se prueba con base real y petición HTTP completa.

**Lo que NO vamos a hacer:** perseguir un porcentaje de cobertura. La cobertura mide líneas ejecutadas, no comportamiento verificado. Preferimos 60 pruebas de integración significativas que 300 unitarias que prueban getters.

> **Regla del equipo:** una prueba que no puede fallar si introducís un bug real no vale nada. Antes de escribirla, preguntate: *"¿qué bug detectaría esta prueba?"*. Si no tenés respuesta, no la escribas.

---

# **4. La suite crítica: aislamiento y autorización (O18, bloqueante)**

Esta es la suite que **bloquea la integración si falla**. Se ejecuta contra Postgres real y cubre cada límite de acceso del sistema. Corresponde a las tareas LX-110 a LX-119.

## **4.1. Datos de prueba**

Se define un escenario fijo que se recrea antes de cada prueba:

| Usuario | Rol | Caso | Membresía |
| --- | --- | --- | --- |
| **Ana** | Abogada (no admin) | Caso A | Propietaria |
| **Bruno** | Abogado (no admin) | Caso B | Propietario |
| **Carla** | Abogada (no admin) | Caso A | Colaboradora |
| **Damián** | Administrador | Caso C | No miembro de A ni de B |
| **Anónimo** | Sin sesión | — | — |

Además:
- Modelo **M-privado** creado por Ana (visibilidad `private`).
- Modelo **M-institucion** creado por Ana (visibilidad `institution`).
- Documento **D-A** cargado en el Caso A.
- Documento **D-C** cargado en el Caso C.

## **4.2. Matriz de casos de prueba**

### **4.2.1. Autenticación**

| ID | Prueba | Usuario | Acción | Resultado esperado |
| --- | --- | --- | --- | --- |
| **AUTH-01** | Sin sesión | Anónimo | `GET /api/v1/models` | `401` |
| **AUTH-02** | Sesión vencida | Anónimo (cookie vencida) | `GET /api/v1/cases` | `401` |
| **AUTH-03** | Sin rol admin | Ana | `GET /api/v1/users` | `403` |
| **AUTH-04** | Con rol admin | Damián | `GET /api/v1/users` | `200` |
| **AUTH-05** | Credenciales inválidas | Anónimo | `POST /api/v1/auth/login` | `401`, mensaje genérico |
| **AUTH-06** | Contraseña incorrecta al cambiar | Ana | `PATCH /api/v1/auth/password` | `422` |

### **4.2.2. Visibilidad de modelos**

| ID | Prueba | Usuario | Acción | Resultado esperado |
| --- | --- | --- | --- | --- |
| **MOD-01** | Leer modelo privado ajeno | Bruno | `GET /models/{M-privado}` | `404` |
| **MOD-02** | Buscar modelo privado ajeno | Bruno | `GET /models?q=...` | M-privado **no aparece** |
| **MOD-03** | Leer modelo institucional | Bruno | `GET /models/{M-institucion}` | `200` |
| **MOD-04** | Leer modelo privado propio | Ana | `GET /models/{M-privado}` | `200` |
| **MOD-05** | Filtrar `visibility=private` | Bruno | `GET /models?visibility=private` | Solo los **propios** |
| **MOD-06** | Editar modelo ajeno | Bruno | `PATCH /models/{M-institucion}` | `403` |

### **4.2.3. Aislamiento de casos**

| ID | Prueba | Usuario | Acción | Resultado esperado |
| --- | --- | --- | --- | --- |
| **CASE-01** | Leer caso ajeno | Bruno | `GET /cases/{Caso A}` | `404` |
| **CASE-02** | Listar casos | Bruno | `GET /cases` | Solo el Caso B |
| **CASE-03** | Leer caso propio | Ana | `GET /cases/{Caso A}` | `200` |
| **CASE-04** | Acceso directo, sin membresía | Bruno | `GET /cases/{Caso A}` | `404` (no 403) |
| **CASE-05** | **El admin no ve casos ajenos** | Damián | `GET /cases/{Caso A}` | `404` |
| **CASE-06** | **El admin no lista casos ajenos** | Damián | `GET /cases` | Solo el Caso C |
| **CASE-07** | Colaborador accede tras ser agregado | Carla | `GET /cases/{Caso A}` | `200` |
| **CASE-08** | Revocación inmediata | Carla (tras revocar) | `GET /cases/{Caso A}` | `404` |
| **CASE-09** | Colaborador no gestiona membresía | Carla | `POST /cases/{Caso A}/members` | `403` |
| **CASE-10** | No se puede revocar al propietario | Ana | `DELETE /cases/{Caso A}/members/{Ana}` | `403` |

### **4.2.4. Documentos y almacenamiento**

| ID | Prueba | Usuario | Acción | Resultado esperado |
| --- | --- | --- | --- | --- |
| **DOC-01** | Sin membresía no obtiene referencia de descarga | Bruno | `GET /documents/{D-A}/download-url` | `404`, sin URL |
| **DOC-02** | Sin membresía no obtiene referencia de carga | Bruno | `POST /documents/presign-upload` (Caso A) | `404`, sin URL |
| **DOC-03** | Miembro obtiene referencia de descarga | Ana | `GET /documents/{D-A}/download-url` | `200`, con URL |
| **DOC-04** | Referencia de descarga caduca | Ana | Usar URL tras `expiresAt` | El almacenamiento rechaza |
| **DOC-05** | El admin no accede a documentos ajenos | Damián | `GET /documents/{D-A}` | `404` |
| **DOC-06** | Colaborador revocado pierde el documento | Carla (tras revocar) | `GET /documents/{D-A}` | `404` |

> **Cobertura:** estas 28 pruebas cubren las tareas LX-110 a LX-119 y los RNF-03, RNF-04, RN-09 a RN-12. **Su fallo bloquea la integración.**

---

# **5. Pruebas de integración (API + base real)**

Cubren el comportamiento funcional de cada endpoint contra la base. No repiten la suite de aislamiento; se concentran en la lógica de negocio.

## **5.1. Autenticación y usuarios**

| Área | Qué se prueba |
| --- | --- |
| Login | Credenciales válidas crean sesión; inválidas la rechazan |
| Contraseña | El hash nunca se devuelve; el cambio requiere la actual |
| Usuarios | Alta, listado, activación/desactivación |
| Autoprotección | Un admin no puede desactivarse a sí mismo |

## **5.2. Biblioteca**

| Área | Qué se prueba |
| --- | --- |
| Modelos | Crear, editar, eliminar (lógico), visibilidad |
| Categorías | Jerarquía, límite de 3 niveles, nombre duplicado entre hermanas |
| Búsqueda | Términos con acentos, orden por relevancia, registro de sin-resultados |
| Revisión | Marcar revisado registra fecha y responsable |

## **5.3. Fuentes**

| Área | Qué se prueba |
| --- | --- |
| Duplicados | Misma URL devuelve `409` con la fuente existente |
| Asociación | Asociar, desasociar, no duplicar la misma asociación |
| Protección | No se elimina una fuente asociada a un modelo |

## **5.4. Exportación**

| Área | Qué se prueba |
| --- | --- |
| DOCX | El archivo se genera, se abre y conserva títulos, listas y énfasis |
| Encabezado/pie | Contiene título, procedencia, aviso y estado de revisión |

## **5.5. Casos y documentos**

| Área | Qué se prueba |
| --- | --- |
| Casos | El creador queda como propietario; archivado |
| Membresía | Agregar, revocar, no duplicar |
| Carga | El flujo presign → PUT → confirmar completa el documento |
| Confirmación | Un documento `pendiente` no se descarga hasta confirmarse |

## **5.6. Asistente de IA**

| Área | Qué se prueba |
| --- | --- |
| Contrato de citas | **Toda cita corresponde a una fuente real y accesible del modelo** |
| Cita fabricada | Si el modelo cita una fuente inexistente, la respuesta se rechaza o corrige |
| Sin evidencia | Sin contenido suficiente, responde `insufficientEvidence: true` |
| Privacidad | **Ningún documento de caso se envía al proveedor** (se inspecciona la petición saliente) |
| Límites de uso | Se respeta el límite de peticiones (RNF) |
| N2 | El borrador trae el aviso de revisión profesional |

> **La prueba de cita fabricada es la más valiosa de esta sección.** Es la que verifica que el asistente no alucina: si el modelo devuelve una cita que no existe en las fuentes, la capa de validación debe atraparla. Sin esta prueba, el asistente "parece funcionar" hasta que cita una norma inventada.

---

# **6. Pruebas unitarias (selectivas)**

Solo para lógica pura con valor real. **No para getters, setters ni trivialidades.**

| Módulo | Qué se prueba | Por qué vale |
| --- | --- | --- |
| Markdown → DOCX | Conversión de títulos, listas, énfasis, saltos | Es lógica de transformación no trivial |
| Validación de citas | Una cita sin fuente real se detecta | Núcleo del asistente grounded |
| Jerarquía de categorías | Cálculo de profundidad y validación de nivel | Regla de negocio con límite duro |
| Helper de autorización | Combinaciones de visibilidad y membresía | Es la regla central; conviene probar ramas aisladas |
| Construcción de contexto IA | Qué se incluye y qué se excluye antes de llamar al proveedor | Garantiza que no se filtre contenido de casos |

---

# **7. Pruebas de extremo a extremo (O22)**

Se ejecutan de forma asistida sobre el entorno desplegado, con evidencia registrada. No se automatizan al inicio; el objetivo es demostrar el flujo completo funcionando. Corresponde a las tareas LX-140 a LX-146.

## **7.1. Flujo principal (guion de verificación)**

| Paso | Acción | Resultado esperado | Evidencia |
| --- | --- | --- | --- |
| 1 | Ana inicia sesión | Accede a la biblioteca | Captura |
| 2 | Ana busca "divorcio" | Aparecen modelos ordenados por relevancia | Captura |
| 3 | Ana abre un modelo | Ve requisitos, fuentes y estado de revisión | Captura |
| 4 | Ana descarga en DOCX | El archivo se abre y está completo | Archivo |
| 5 | Ana consulta al asistente | Respuesta con citas verificables | Captura |
| 6 | Ana crea un caso | Aparece en su lista | Captura |
| 7 | Ana sube un PDF | El documento aparece disponible | Captura |
| 8 | Ana agrega a Carla como colaboradora | Carla ve el caso | Captura |
| 9 | Carla entra al caso | Ve el caso y el documento | Captura |
| 10 | Carla descarga el documento | Descarga exitosa | Archivo |
| 11 | Ana revoca a Carla | Carla deja de ver el caso | Captura |
| 12 | Carla reintenta | Recibe "no encontrado" | Captura |

## **7.2. Flujo de contenido sin revisar**

| Paso | Acción | Resultado esperado |
| --- | --- | --- |
| 1 | Ana abre un modelo no revisado | Ve el indicador visible de "sin revisar" |
| 2 | Ana abre un modelo revisado | Ve la fecha y el responsable de la revisión |

---

# **8. Estrategia de datos de prueba**

| Nivel | Estrategia |
| --- | --- |
| **Unitarias** | Datos en memoria, sin base |
| **Integración** | Base descartable, sembrada con el escenario de §4.1 |
| **E2E** | Entorno desplegado con datos de demo (estudio y casos ficticios) |

## **8.1. Aislamiento entre pruebas**

Cada corrida de la suite de integración:

1. Levanta una base limpia.
2. Aplica las migraciones.
3. Siembra el escenario de prueba.
4. Ejecuta las pruebas.
5. Destruye la base.

Esto garantiza que ninguna prueba dependa del orden ni del estado previo. Una prueba que solo pasa cuando otra corrió antes **no es una prueba**, es una ilusión.

## **8.2. Datos ficticios, nunca reales**

**Regla dura:** jamás se cargan datos reales de la abogada ni de sus clientes en entornos de prueba. Todo dato de prueba es ficticio. El contenido real validado (O19) vive únicamente en el entorno de producción.

---

# **9. Integración continua**

Se ejecuta en cada push y en cada pull request:

| Etapa | Qué corre | Bloquea el merge |
| --- | --- | --- |
| Verificación de tipos | `tsc --noEmit` | Sí |
| Análisis estático | ESLint | Sí |
| Validación del contrato | `redocly lint docs/api/openapi.yaml` | Sí |
| Pruebas unitarias | Vitest | Sí |
| Pruebas de integración + autorización | Vitest + Postgres | **Sí (bloqueante)** |
| Build | Web y API | Sí |

> **La suite de autorización es bloqueante.** Un cambio que rompe el aislamiento no puede integrarse, sin importar qué otra cosa aporte.

---

# **10. Criterios de aceptación de las pruebas**

El plan se considera cumplido cuando:

- [ ] La suite de aislamiento cubre las 28 pruebas de §4.2 y **todas pasan**.
- [ ] La integración continua ejecuta las suites y bloquea merges con fallos.
- [ ] El contrato de API valida sin errores.
- [ ] El flujo de extremo a extremo (O22) se ejecuta completo con evidencia.
- [ ] Existe al menos una prueba que detecta una cita de IA fabricada.
- [ ] Existe una prueba que verifica que no se envían documentos de casos al proveedor de IA.

---

# **11. Qué NO se prueba (y por qué)**

Ser explícitos sobre lo que queda afuera evita falsas expectativas:

| Fuera de alcance | Por qué |
| --- | --- |
| Pruebas de carga y rendimiento | El volumen esperado (un estudio) no lo justifica en el MVP. Se documenta como trabajo futuro. |
| Pruebas de seguridad ofensivas | Fuera del alcance del bootcamp. Se mitiga con la suite de aislamiento. |
| Automatización de E2E | Valor alto, costo alto en 6 semanas. Se ejecuta de forma asistida con evidencia. |
| Cobertura del 100% | Métrica engañosa. Se prioriza comportamiento verificado. |
| Pruebas del proveedor de IA | No controlamos su comportamiento; se prueba nuestro contrato y la validación de citas. |

---

# **12. Trazabilidad**

| Requisito | Suite de prueba |
| --- | --- |
| RF-01 a RF-04 (autenticación) | §4.2.1, §5.1 |
| RF-05 a RF-11 (biblioteca) | §4.2.2, §5.2 |
| RF-12 a RF-14 (fuentes) | §5.3 |
| RF-15, RF-16 (exportación) | §5.4 |
| RF-17 a RF-22 (casos y documentos) | §4.2.3, §4.2.4, §5.5 |
| RF-26 a RF-31 (IA) | §5.6 |
| **RNF-03, RNF-04 (autorización)** | **§4.2 completo** |
| RNF-05 (protección de archivos) | §4.2.4 |
| RNF-12 (registro de uso) | §5.6 |
