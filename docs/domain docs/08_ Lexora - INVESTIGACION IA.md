# **Lexora — Investigación de IA y Arquitectura del Asistente**

**Versión:** v1 — marco de trabajo
**Fecha:** 22/10/2026
**Owner:** Valentino
**Objetivos asociados:** O20 (N0 + N1), O21 (N2), O24 (N3)
**Estado:** **Pendiente de ejecución del spike N0.** Los resultados (§5) están en blanco a propósito; se completan cuando se corra el spike.
**Documentos relacionados:** `02_ Lexora - ERS.md` (RF-26 a RF-31), `05_ Lexora - DECISIONES.md` (ADR-006), `04_ Lexora - MODELO DE DATOS.md`, `07_ Lexora - PLAN DE PRUEBAS.md` §5.6

---

# **1. Propósito y estado de este documento**

Este documento tiene dos partes con naturalezas distintas:

1. **La arquitectura del asistente** (§3 y §4) — es **diseño puro**. No depende de ningún resultado experimental. Se puede cerrar hoy.
2. **La investigación de proveedores** (§5) — es **empírica**. Requiere correr el spike N0 y observar resultados reales.

> **Importante:** al momento de escribir, **nadie probó ningún proveedor de IA.** Los cuadros de §5 están vacíos deliberadamente. Este documento es el marco que guía ese trabajo, no un informe de resultados.

---

# **2. Idea central: el asistente NO es "un LLM"**

La conclusión de arquitectura más importante de este documento:

> **Una sola llamada a un modelo de lenguaje no cumple el objetivo.** Un asistente jurídico *grounded* —que cita fuentes verificables y se niega cuando no tiene evidencia— es un **ensamble de componentes**. El modelo de lenguaje es uno más, no el protagonista.

El riesgo real del proyecto no es "elegir el mejor LLM". El riesgo es **construir el andamiaje que impide que el LLM invente**. Ese andamiaje es código propio.

---

# **3. Qué tiene que hacer el asistente (desglose de capacidades)**

Las capacidades se organizan en cuatro niveles (N0 a N3), según el alcance ya definido.

## **N0 · Investigación (spike)**

**No es una capacidad del producto.** Es el experimento previo: comparar proveedores y decidir con evidencia. Se detalla en §5.

## **N1 · Explicar**

**Qué hace:** responde preguntas sobre un modelo — para qué sirve, cuándo se usa, qué requisitos exige.

**Requisitos:** RF-26, RF-29 a RF-31.

Desglose de subcapacidades:

| # | Subcapacidad | Entrada | Salida esperada |
| --- | --- | --- | --- |
| N1.1 | Recuperar el modelo y sus fuentes | `modelId` | Modelo + fuentes asociadas |
| N1.2 | Construir el contexto | Modelo + fuentes | Bloque de texto acotado para el modelo |
| N1.3 | Responder la pregunta | Contexto + pregunta | Respuesta en lenguaje llano |
| N1.4 | Proponer citas | Respuesta generada | Referencias a fuentes |
| N1.5 | **Validar cada cita** | Citas propuestas | Citas confirmadas o descartadas |
| N1.6 | Negarse sin evidencia | Pregunta sin soporte | Negativa explícita |

## **N2 · Adaptar**

**Qué hace:** genera un borrador del modelo adaptado a instrucciones concretas, señalando los cambios.

**Requisitos:** RF-27.

| # | Subcapacidad | Descripción |
| --- | --- | --- |
| N2.1 | Interpretar instrucciones | Traducir el pedido del usuario a directivas de edición |
| N2.2 | Incorporar jurisdicción | Usar la jurisdicción del modelo en la adaptación |
| N2.3 | Señalar cambios | Devolver qué se agregó, modificó o quitó |
| N2.4 | Aviso de revisión | Incluir siempre el aviso de revisión profesional |

## **N3 · Consultar** *(stretch)*

**Qué hace:** responde preguntas libres sobre el conjunto de modelos visibles para el usuario.

**Requisitos:** RF-28. **Primer candidato a recorte.**

| # | Subcapacidad | Descripción |
| --- | --- | --- |
| N3.1 | Recuperar modelos relevantes | Búsqueda sobre el corpus visible al usuario |
| N3.2 | Recuperar fuentes asociadas | Enriquecer el contexto |
| N3.3 | Responder con citas | Aplicar el mismo contrato de citas |
| N3.4 | Negarse sin evidencia | Igual que N1 |

---

# **4. El ensamble de herramientas**

Esta es la parte central. **Ningún componente por separado cumple el objetivo; juntos sí.**

## **4.1. Los componentes**

| # | Componente | Tipo | Qué aporta |
| --- | --- | --- | --- |
| 1 | **Proveedor de LLM** | Externo | Genera la redacción a partir del contexto |
| 2 | **Recuperación estructurada** | Código propio | Trae los modelos y fuentes relevantes |
| 3 | **Constructor de contexto** | Código propio | Decide qué entra al prompt y qué no |
| 4 | **Validador de citas** | Código propio | Verifica que cada cita exista de verdad |
| 5 | **Guarda de privacidad** | Código propio | Bloquea documentos de casos |
| 6 | **Orquestador** | Código propio | Encadena los pasos y maneja la negativa |

> **Cuatro de los seis componentes son código nuestro.** Por eso un proveedor de IA indistinto puede funcionar: el *grounding* no lo da el LLM, lo da el ensamble.

## **4.2. Cómo encajan (flujo de una consulta N1)**

```
Pregunta del usuario + modelId
        │
        ▼
┌─────────────────────────┐
│ 5. Guarda de privacidad │  ← Excluye cualquier documento de caso
└───────────┬─────────────┘
            ▼
┌─────────────────────────┐
│ 2. Recuperación          │  ← Trae el modelo y sus fuentes asociadas
│    estructurada          │     (FTS español, SIN vectores)
└───────────┬─────────────┘
            ▼
┌─────────────────────────┐
│ 3. Constructor de        │  ← Arma el bloque de contexto acotado
│    contexto              │     (modelo + fuentes + instrucción)
└───────────┬─────────────┘
            ▼
┌─────────────────────────┐
│ 1. Proveedor de LLM      │  ← Genera la respuesta
└───────────┬─────────────┘
            ▼
┌─────────────────────────┐
│ 4. Validador de citas    │  ← ¿Cada cita corresponde a una fuente real?
└───────────┬─────────────┘
            │
       ¿evidencia?
        │        │
    Sí  │        │  No
        ▼        ▼
   Respuesta   Negativa explícita
   con citas   (insufficientEvidence: true)
```

## **4.3. Qué hace cada componente (y por qué existe)**

### **1 · Proveedor de LLM**

- **Aporta:** la generación de texto. Nada más.
- **No aporta:** veracidad, citas correctas, conocimiento de nuestros datos, respeto de la privacidad.
- **Decisión pendiente:** cuál proveedor (§5).

### **2 · Recuperación estructurada**

- **Qué es:** búsqueda sobre contenido propio usando full-text search en español, **sin base de datos vectorial** (ADR-006).
- **Por qué sin vectores:** en un MVP con decenas de modelos, un sistema de embeddings añade infraestructura, costo y complejidad para un corpus que cabe en la cabeza. La búsqueda estructurada es suficiente y es auditable.
- **Entrada:** la pregunta o el `modelId`.
- **Salida:** candidatos relevantes con su procedencia.

### **3 · Constructor de contexto**

- **Qué es:** el punto donde se decide **qué ve el modelo**.
- **Por qué existe:** el LLM no puede usar datos que no le pasamos, pero **sí puede inventar sobre los que le pasamos mal**. Este componente garantiza que el contexto contenga solo el modelo y sus fuentes, en un formato acotado.
- **Decisión clave:** el tamaño del contexto se limita para no exceder la ventana del proveedor ni encarecer la llamada.

### **4 · Validador de citas**

- **Qué es:** la pieza que impide que el asistente cite una norma inventada.
- **Por qué existe:** los modelos de lenguaje fabrican referencias con total naturalidad. Este componente toma cada cita propuesta y **verifica que corresponda a una fuente real y accesible del modelo** antes de devolverla.
- **Regla dura:** una cita que no se puede verificar **no se muestra**. Ver §7 y `07_ Lexora - PLAN DE PRUEBAS.md` §5.6.

### **5 · Guarda de privacidad**

- **Qué es:** el filtro que garantiza que **nunca** se envíe contenido de casos al proveedor.
- **Por qué existe:** los documentos de un caso son datos sensibles de terceros. Enviarlos a un proveedor externo es un riesgo legal y ético (ADR-006).
- **Garantía verificable:** se prueba inspeccionando la petición saliente.

### **6 · Orquestador**

- **Qué es:** el código que encadena los pasos y decide cuándo **no** responder.
- **Por qué existe:** la negativa ante falta de evidencia no es un efecto del modelo; es una decisión de nuestro código. El orquestador la implementa.
- **Responsabilidad extra:** registrar cada interacción (RNF-12) y aplicar los límites de uso.

## **4.4. La idea que hay que retener**

Si alguien pregunta *"¿con qué IA están trabajando?"*, la respuesta correcta no es un nombre de proveedor. Es:

> *"Con un ensamble: recuperación estructurada + validación de citas + guarda de privacidad + un LLM intercambiable. El proveedor es la parte reemplazable."*

Esa es la diferencia entre un proyecto que usa IA y un proyecto que **depende** de un proveedor.

---

# **5. Investigación N0 — spike de proveedores** *(A EJECUTAR)*

> **Estado: sin ejecutar.** Esta sección se completa cuando se corra el spike. Detalle conceptual en §10.

## **5.1. Objetivo del spike**

Elegir un proveedor de LLM **con evidencia**, no con intuición. Reducir la incertidumbre antes de comprometer semanas de implementación.

**Duración objetivo:** 1 a 2 días.
**Entregable:** los cuadros de §5.4 a §5.6 completados y una decisión en §5.7.
**Regla:** el código del spike es **desechable**. No se promueve a producción.

## **5.2. Candidatos a comparar**

| Proveedor | Modelo candidato | Estado |
| --- | --- | --- |
| *(a definir)* | | Pendiente |
| *(a definir)* | | Pendiente |

**Criterio de selección de candidatos:** al menos dos proveedores distintos, con salida estructurada disponible y precio publicable.

## **5.3. Criterios de evaluación**

| Criterio | Qué se mide | Peso |
| --- | --- | --- |
| **Fidelidad a la fuente** | ¿Inventa datos que no están en el contexto? | Alto |
| **Formato de citas** | ¿Respeta el formato pedido? | Alto |
| **Salida estructurada** | ¿Devuelve JSON válido y parseable? | Alto |
| **Costo por consulta** | Precio por 1000 tokens de entrada y salida | Medio |
| **Ventana de contexto** | ¿Alcanza para modelo + fuentes? | Medio |
| **Español jurídico** | Calidad de redacción en registro jurídico argentino | Medio |
| **Latencia** | Tiempo de respuesta percibido | Bajo |
| **Negativa** | ¿Admite "no tengo evidencia" con la instrucción adecuada? | Alto |

## **5.4. Conjunto de evaluación** *(A COMPLETAR)*

20 preguntas sobre contenido jurídico de prueba. Los resultados se registran por proveedor.

| # | Pregunta | Tipo | Respuesta esperada |
| --- | --- | --- | --- |
| 1 | | | |
| … | | | |
| 20 | | | |

**Tipos de pregunta a incluir:**
- Directas (respuesta en el contexto).
- De cita (requieren referencia a una fuente).
- **Sin respuesta (deben provocar una negativa).**
- Con trampa (el contexto no contiene la respuesta).

> **Las preguntas sin respuesta son las más importantes.** Un proveedor que responde todo es un proveedor que inventa.

## **5.5. Resultados por proveedor** *(A COMPLETAR)*

| Métrica | Proveedor A | Proveedor B |
| --- | --- | --- |
| Respuestas correctas / 20 | | |
| Citas reales / citas propuestas | | |
| Citas fabricadas detectadas | | |
| Negativas correctas ante falta de evidencia | | |
| Costo estimado por consulta | | |
| Ventana de contexto | | |
| ¿JSON válido siempre? | | |

## **5.6. Decisión** *(A COMPLETAR)*

| Aspecto | Decisión |
| --- | --- |
| Proveedor elegido | |
| Modelo | |
| Justificación | |
| Riesgos aceptados | |

---

# **6. Diseño técnico del asistente** *(DISEÑO — se puede cerrar hoy)*

## **6.1. Contrato de salida**

Toda respuesta del asistente respeta la estructura definida en `06_ Lexora - CONTRATO DE API.md` (schemas `AiAnswer` y `Citation`):

```json
{
  "answer": "Texto de la respuesta en Markdown",
  "citations": [
    { "sourceId": "…", "title": "…", "url": "…", "reference": "Art. 437 CCyCN" }
  ],
  "insufficientEvidence": false,
  "conversationId": "…",
  "interactionId": "…"
}
```

## **6.2. Regla de la negativa**

Cuando el validador no confirma evidencia suficiente:

- `insufficientEvidence: true`
- `answer` explica por qué no puede responder.
- `citations` va vacío.

**La negativa es una respuesta correcta.** No es un error del sistema.

## **6.3. Registro de interacciones**

Cada consulta se registra (tabla `ai_interactions`, RNF-12): nivel, proveedor, tokens, costo estimado, si hubo negativa, si se descartaron citas. Esto permite auditar el comportamiento y ajustar.

---

# **7. Las tres garantías verificables**

El asistente solo es confiable si estas tres afirmaciones se pueden **probar**, no solo prometer:

| Garantía | Cómo se verifica |
| --- | --- |
| **1. No cita lo que no existe** | Una prueba inyecta una cita fabricada y verifica que el validador la descarta |
| **2. No inventa sin evidencia** | Las preguntas sin respuesta del conjunto de evaluación deben provocar negativas |
| **3. No filtra datos de casos** | Una prueba inspecciona la petición saliente y verifica que no contiene documentos |

Ver `07_ Lexora - PLAN DE PRUEBAS.md` §5.6.

---

# **8. Alcance y límites explícitos**

| Decisión | Razón |
| --- | --- |
| **Sin RAG vectorial** | El corpus es chico; la búsqueda estructurada es suficiente y auditable (ADR-006) |
| **Sin documentos de casos a la IA** | Riesgo legal y ético (ADR-006) |
| **Sin fine-tuning** | Fuera del alcance del bootcamp; el grounding se logra por ensamble |
| **Asistente orientativo** | Las respuestas acompañan, no reemplazan el criterio profesional |
| **N3 es opcional** | Primer candidato a recorte si el tiempo aprieta |

---

# **9. Riesgos**

| Riesgo | Impacto | Mitigación |
| --- | --- | --- |
| El proveedor cambia precios o deprecación | Alto | Proveedor intercambiable; el ensamble no depende de uno |
| El LLM alucina pese al validador | Alto | Validador estricto; negativa ante duda; pruebas |
| Costo por consulta se dispara | Medio | Límites de uso; contexto acotado; registro de costos |
| El spike no se ejecuta a tiempo | Medio | Tiene fecha propia; si no se corre, se elige el proveedor más conservador |
| El conjunto de evaluación es flojo | Alto | Incluir preguntas sin respuesta y con trampa |

---

# **10. Glosario**

| Término | Significado |
| --- | --- |
| **Spike** | Experimento corto con fecha de vencimiento que reduce incertidumbre antes de comprometerse a implementar. Su entregable es conocimiento, no código. |
| **Grounded** | Que las respuestas se apoyan en fuentes reales y verificables, no en el conocimiento paramétrico del modelo. |
| **Alucinación** | Cuando un modelo de lenguaje genera información falsa con apariencia de certeza. |
| **Validador de citas** | Componente que verifica que cada cita corresponda a una fuente real antes de mostrarla. |
| **Contexto** | El texto que se le entrega al modelo como base para responder. |
| **RAG** | Recuperación aumentada por generación: técnica de traer fragmentos relevantes para incluirlos en el contexto. Aquí se hace de forma estructurada, sin vectores. |

---

# **11. Trazabilidad**

| Requisito | Sección de este documento | Objetivo |
| --- | --- | --- |
| RF-26, RF-29 a RF-31 (explicar con citas) | §3 N1, §4 | O20 |
| RF-27 (adaptar) | §3 N2 | O21 |
| RF-28 (consultar) | §3 N3 | O24 |
| ADR-006 (retrieval estructurado) | §4.3, §8 | — |
| RNF-12 (registro de uso) | §6.3 | O20 |
