# **Lexora — Tareas de IA (Asistente Jurídico)**

**Versión:** v1
**Fecha:** 22/10/2026
**Responsable:** Valentino
**Objetivos asociados:** O20, O21, O24
**Tareas:** LX-126 a LX-157
**Documentos relacionados:** `08_ Lexora - INVESTIGACION IA.md`, `02_ Lexora - ERS.md` (RF-26 a RF-31), `05_ Lexora - DECISIONES.md` (ADR-006), `06_ Lexora - CONTRATO DE API.md` (endpoints `/api/v1/ai/*`), `07_ Lexora - PLAN DE PRUEBAS.md` §5.6

---

# **1. Objetivos**

| ID | Objetivo | Owner | Cierre ideal | Prioridad | Corte asociado |
| --- | --- | --- | --- | --- | --- |
| **O20** | Investigación y asistente N1 | Valentino | 20/11 | Media | — |
| **O21** | Asistente N2 | Valentino | 24/11 | Media | IA N2 |
| **O24** | Asistente N3 *(stretch)* | Valentino | 29/11 | Baja | IA N3 |

---

# **2. Detalle de objetivos**

## **O20 · Investigación y asistente N1**

**Owner:** Valentino · **Cierre ideal:** 20/11 · **Prioridad:** Media
**Entregable:** Asistente que explica modelos con citas verificables.

**Tareas**
- [ ] **LX-126** Comparar proveedores por precio, contexto y salida estructurada
- [ ] **LX-127** Prototipo con dos modelos sobre contenido jurídico de prueba
- [ ] **LX-128** Definir el contrato de salida con citas y la validación de referencias
- [ ] **LX-129** Construir el conjunto de evaluación de 20 preguntas
- [ ] **LX-130** Escribir `08_ Lexora - INVESTIGACION IA.md`
- [ ] **LX-131** Implementar la construcción de contexto con modelo y fuentes accesibles
- [ ] **LX-132** Implementar la negativa explícita ante falta de evidencia y los límites de uso
- [ ] **LX-133** Construir la interfaz del asistente en la ficha del modelo
- [ ] **LX-134** Ejecutar el conjunto de evaluación de N1

**Criterio de aceptación:** RF-26, RF-29 a RF-31. Las respuestas citan fuentes reales y accesibles; sin evidencia, el asistente lo comunica.

**Dependencias:** O1

---

## **O21 · Asistente N2**

**Owner:** Valentino · **Cierre ideal:** 24/11 · **Prioridad:** Media · **Corte asociado:** IA N2
**Entregable:** Adaptación de modelos con cambios señalados.

**Tareas**
- [ ] **LX-135** Generar borrador con cambios señalados a partir de instrucciones
- [ ] **LX-136** Incorporar la jurisdicción al contexto
- [ ] **LX-137** Aviso visible de revisión profesional
- [ ] **LX-138** Interfaz de adaptación
- [ ] **LX-139** Ejecutar el conjunto de evaluación de N2

**Criterio de aceptación:** RF-27. El sistema devuelve un borrador orientativo con cambios señalados y aviso de revisión.

**Dependencias:** O20

---

## **O24 · Asistente N3** *(stretch)*

**Owner:** Valentino · **Cierre ideal:** 29/11 · **Prioridad:** Baja · **Corte asociado:** IA N3
**Entregable:** Consulta libre sobre el corpus.

**Tareas**
- [ ] **LX-153** Confirmar disponibilidad antes de iniciar (si no empezó el 26/11, se cancela)
- [ ] **LX-154** Recuperación sobre el corpus accesible al usuario
- [ ] **LX-155** Contrato de citas y negativa
- [ ] **LX-156** Interfaz de consulta libre
- [ ] **LX-157** Conjunto de evaluación de N3

**Criterio de aceptación:** RF-28. La consulta libre responde con referencias o declara falta de evidencia.

**Dependencias:** O21

> **Primer recorte del proyecto.** Si al 26/11 no está iniciado, se cancela y se documenta como trabajo futuro.

---

# **3. Reglas para este trabajo**

- **No inventar resultados.** El `08_ INVESTIGACION IA.md` debe llenarse con evidencia real del spike, no con suposiciones.
- **Pensar en ensamble, no en "el LLM".** La validación de citas, el filtro de privacidad, la construcción de contexto y la negativa son parte obligatoria del diseño.
- **Nunca enviar documentos de caso a ningún proveedor.** Esto debe quedar garantizado por el guarda de privacidad.
- **Sin RAG vectorial.** Usar búsqueda estructurada con FTS en español.
- **El validador de citas es innegociable.** Toda cita debe poder verificarse contra una fuente real y accesible.
- **La negativa es una respuesta correcta.** `insufficientEvidence: true` con explicación es preferible a una alucinación.
- **Código del spike es desechable.** El objetivo del N0 es decidir, no "aprovechar" el prototipo.

---

# **4. Trazabilidad**

| Requisito | Objetivo |
| --- | --- |
| RF-26, RF-29 a RF-31 (IA N1) | O20 |
| RF-27 (IA N2) | O21 |
| RF-28 (IA N3) | O24 |
| RNF-12 (registro de uso) | O20 |
