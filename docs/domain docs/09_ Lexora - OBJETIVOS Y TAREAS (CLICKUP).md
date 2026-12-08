# **Lexora — Lotes Ejecutables (MVP) - CLICKUP IMPORT (Simplificado)**

**Versión:** v7 — reagrupado por feature slice con integración front+back  
**Fecha:** 22/10/2026  
**Ventana de trabajo:** 44 días (22/10 al 5/12/2026)  
**Equipo:** 4 integrantes

> **Importante:** Si un endpoint nuevo lo va a usar el frontend, ese trabajo va **en el mismo lote**.  
> **Nunca se recortan:** ML-03 (autorización) y ML-12 (pruebas de aislamiento). Son **BLOQUEANTES**.


**Versión:** v7 — reagrupado por feature slice con integración front+back
**Fecha:** 22/10/2026
**Ventana de trabajo:** 44 días (22/10 al 5/12/2026)
**Equipo:** 4 integrantes
**Objetivo del documento:** lotes ejecutables listos para importar a ClickUp, con fecha ideal de cierre por lote.
**Documentos relacionados:** `00_ Lexora - ALCANCE Y DECISIONES.md`, `02_ Lexora - ERS.md`, `03_ Lexora - PLANIFICACION DE PROYECTO.md`, `04_ Lexora - MODELO DE DATOS.md`, `06_ Lexora - CONTRATO DE API.md`, `07_ Lexora - PLAN DE PRUEBAS.md`
**Tareas de IA:** ver `10_ Lexora - TAREAS DE IA.md`

---

# **1. Cómo leer este plan**

## **1.1. Agrupado por slice usable**
Cada lote es una **rebanada vertical**: lo mínimo de backend + frontend para poder probar esa funcionalidad completa. Si para integrar con el front hay que ajustar el endpoint, el backend queda dentro del mismo lote.

## **1.2. Equipo y asignación**

| Integrante | Perfil | Foco |
| --- | --- | --- |
| **Martín** | Backend | API, base de datos, autorización |
| **Ramiro** | Backend | API, almacenamiento, exportación |
| **Valentino** | Frontend | Interfaz, biblioteca, workspace. **Cobertura de respaldo** del equipo |
| **Valentín** | Frontend | Interfaz, formularios, casos, diseño |

> **Cobertura de respaldo:** Valentino asume trabajo pendiente cuando un objetivo está en riesgo, sin esperar a la reunión semanal. Todo traspaso se registra en la tarea de ClickUp correspondiente.

---

# **2. Lotes por orden de ejecución**

| ID | Lote | Owner | Tareas | Cierre ideal | Prioridad | Dependencias |
| --- | --- | --- | --- | --- | --- | --- |
| **ML-01** | **Fundación** (repo, workspaces, TS, convenciones, rutas, contrato OpenAPI, envs, CI) | Los 4 | LX-001 a LX-015 | 26/10 | Crítica | — |
| **ML-02** | **Infra DB + Auth** (BD, migraciones, login, sesión, middleware, seed) | Martín | LX-016 a LX-024, LX-027 | 30/10 | Crítica | ML-01 |
| **ML-03** | **Usuarios + Autorización central** (gestión admin, cambio pass, helper auth, visibilidad, regla 404, patrón obligatorio) | Martín | LX-025 a LX-032 | 01/11 | Crítica | ML-02 |
| **ML-04** | **Catálogo base** (categorías, modelos, migraciones, CRUD, índices, visibilidad, revisión) | Martín | LX-033 a LX-039 | 04/11 | Crítica | ML-03 |
| **ML-05** | **Búsqueda + Fuentes** (FTS español, filtros, paginación, registro sin resultados, fuentes, asociación) | Martín + Ramiro | LX-040 a LX-049 | 06/11 | Alta | ML-04 |
| **ML-06** | **Shell UI + Login** (layout, navegación, login UI, protección rutas, componentes base, estados, espaciado) | Valentín | LX-050 a LX-056 | 08/11 | Crítica | ML-01, ML-02 |
| **ML-07** | **Biblioteca integrada: listado, búsqueda, filtros, ficha y fuentes** (consumo API + ajustes, detalle, fuentes, estado revisión, "sin revisar") | Valentino + Martín | LX-057 a LX-068 | 11/11 | Crítica | ML-05, ML-06 |
| **ML-08** | **Carga de modelos + Exportación DOCX end-to-end** (formularios, editor Markdown, asociación fuentes, visibilidad, DOCX, copiar, pruebas conversión) | Valentín + Ramiro | LX-069 a LX-080 | 13/11 | Alta | ML-07 |
| **ML-09** | **Casos y membresía** (casos, owner, colaboradores, restricciones, API) | Ramiro | LX-081 a LX-086 | 14/11 | Crítica | ML-03 |
| **ML-10** | **Documentos con presigned URLs + validación** (migración, presign upload/download, validación ANTES de emitir, confirmación, borrado, caducidad) | Ramiro | LX-087 a LX-094 | 15/11 | Crítica | ML-09 |
| **ML-11** | **Casos + Documentos integrados en UI** (listado/detalle casos, subir con presigned, descargar, compartir, revocar, panel miembros) | Valentín + Valentino + Ramiro | LX-095 a LX-109 | 18/11 | Alta | ML-06, ML-09, ML-10 |
| **ML-12** | **Pruebas de aislamiento de autorización (BLOQUEANTE)** (auth, visibilidad, casos, documentos, admin, revocación, caducidad) | Martín + Ramiro | LX-110 a LX-119 | 19/11 | Crítica | ML-10, ML-11 |
| **ML-13** | **Contenido real validado** (pedido, carga, fuentes, validación abogada, marcado revisado) | Valentín + equipo | LX-120 a LX-125 | 20/11 | Crítica | ML-08, ML-11 |
| **ML-14** | **Pruebas E2E + hardening** (flujo completo, casos, documentos, compartir/revocar, verificación, registro defectos) | Equipo | LX-140 a LX-144, LX-146 | 22/11 | Crítica | ML-08, ML-11, ML-12 |
| **ML-15** | **Despliegue a producción** (infra, secrets, migraciones, datos validados, pruebas en prod, rollback) | Martín | LX-147 a LX-152 | 25/11 | Crítica | ML-12, ML-13, ML-14 |
| **ML-16** | **Documentación + QA + Ensayos + Presentación** (manual, arquitectura, riesgos, referencias, contenido, ensayos, versión, retrospectiva, cierre) | Valentino + equipo | LX-158 a LX-171 | 05/12 | Crítica | ML-15 |

**Total:** 16 lotes | **150 tareas** cubiertas

> **Ruta rápida:** ML-01 (Fundación) → ML-02 (DB + Auth) → ML-03 (Autorización/Admin) → resto por dependencias.

---

# **3. Detalle por lote**

## ML-01 · Fundación
**Owner:** Los 4 | **Cierre ideal:** 26/10 | **Prioridad:** Crítica | **Tareas:** LX-001-LX-015
**Tareas:**
- [ ] **LX-001** Crear repositorio con `apps/web` (Next.js), `apps/api` (Express) y `packages/shared`
- [ ] **LX-002** Configurar workspace de paquetes
- [ ] **LX-003** Configurar TypeScript estricto
- [ ] **LX-004** Configurar ESLint y Prettier compartidos
- [ ] **LX-005** Definir convenciones de nombres, carpetas, ramas y commits
- [ ] **LX-006** Definir estructura por dominio (API) y por feature (web)
- [ ] **LX-007** Configurar scripts de desarrollo concurrente
- [ ] **LX-008** Documentar procedimiento en README
- [ ] **LX-009** Definir prefijo y estructura de rutas API
- [ ] **LX-010** Definir convención de respuestas y códigos de error
- [ ] **LX-011** Definir contrato de autenticación (cookie, expiración, redirección)
- [x] **LX-012** Escribir `06_ Lexora - CONTRATO DE API.md` y especificación OpenAPI en `docs/api/`
- [ ] **LX-013** Configurar redirección `/api/*` de Next hacia Express
- [ ] **LX-014** Configurar variables de entorno (local, pruebas, producción)
- [ ] **LX-015** Configurar CI con verificación de tipos, análisis y build

**Criterio de aceptación:** Repo funcional, convenciones acordadas, contrato congelado y CI operativo.

## ML-02 · Infra DB + Auth
**Owner:** Martín | **Cierre ideal:** 30/10 | **Prioridad:** Crítica | **Tareas:** LX-016-LX-024, LX-027 | **Depende de:** ML-01
**Tareas:**
- [ ] **LX-016** Provisionar BD y conexión con pooling
- [ ] **LX-017** Configurar migraciones
- [ ] **LX-018** Migración inicial extensión UUID
- [ ] **LX-019** Migración `users` y `jurisdictions` con seed Corrientes
- [ ] **LX-020** Documentar migraciones/reversión
- [ ] **LX-021** Endpoint login con hash
- [ ] **LX-022** Cookie sesión `httpOnly` + `SameSite`
- [ ] **LX-023** Logout y usuario actual
- [ ] **LX-024** Middleware de autenticación
- [ ] **LX-027** Seed de usuarios desarrollo

**Criterio de aceptación:** Se puede loguear con usuarios seed, sesión persistente, rutas protegidas requieren auth.

## ML-03 · Usuarios + Autorización central
**Owner:** Martín | **Cierre ideal:** 01/11 | **Prioridad:** Crítica | **Tareas:** LX-025-LX-032 | **Depende de:** ML-02
**Tareas:**
- [ ] **LX-025** Cambio de contraseña
- [ ] **LX-026** Gestión usuarios (listar/alta/activar) solo admin
- [ ] **LX-028** Helper central de verificación de acceso
- [ ] **LX-029** Visibilidad `institution` / `private`
- [ ] **LX-030** Verificación de membresía de caso
- [ ] **LX-031** Política respuesta (sin lectura -> recurso inexistente)
- [ ] **LX-032** Patrón obligatorio documentado con ejemplos

**Criterio de aceptación:** Autorización central funcional. **Sin permiso de lectura = 404.** Admin NO ve casos ajenos. **NO SE RECORTA.**

## ML-04 · Catálogo base
**Owner:** Martín | **Cierre ideal:** 04/11 | **Prioridad:** Crítica | **Tareas:** LX-033-LX-039 | **Depende de:** ML-03
**Tareas:**
- [ ] **LX-033** Migración `categories` auto-referencia + profundidad
- [ ] **LX-034** Migración `models` + FTS español
- [ ] **LX-035** Índices visibilidad/estado/categoría/jurisdicción
- [ ] **LX-036** Endpoints modelos (listado/detalle/alta/edición)
- [ ] **LX-037** Endpoints categorías y jurisdicciones
- [ ] **LX-038** Cambio de visibilidad
- [ ] **LX-039** Marcar como revisado (fecha/responsable)

**Criterio de aceptación:** CRUD de modelos y categorías funcionando con reglas de autorización.

## ML-05 · Búsqueda + Fuentes
**Owner:** Martín + Ramiro | **Cierre ideal:** 06/11 | **Prioridad:** Alta | **Tareas:** LX-040-LX-049 | **Depende de:** ML-04
**Tareas:**
- [ ] **LX-040** Búsqueda con `plainto_tsquery` en español
- [ ] **LX-041** Ordenamiento por relevancia
- [ ] **LX-042** Filtros combinables categoría/jurisdicción/estado
- [ ] **LX-043** Registro de búsquedas sin resultados
- [ ] **LX-044** Pruebas con acentos
- [ ] **LX-045** Migración `sources` y `model_sources`
- [ ] **LX-046** CRUD fuentes
- [ ] **LX-047** Asociación/desasociación
- [ ] **LX-048** Detección duplicado por URL
- [ ] **LX-049** Fuentes en detalle del modelo

**Criterio de aceptación:** Búsqueda integrada y fuentes asociables. Ajustes entre backend/frontend si hicieran falta para integración.

## ML-06 · Shell UI + Login
**Owner:** Valentín | **Cierre ideal:** 08/11 | **Prioridad:** Crítica | **Tareas:** LX-050-LX-056 | **Depende de:** ML-01, ML-02
**Tareas:**
- [ ] **LX-050** Rutas web
- [ ] **LX-051** Layout principal + navegación
- [ ] **LX-052** Login UI conectado a API
- [ ] **LX-053** Protección de rutas
- [ ] **LX-054** Componentes compartidos (botón, campo, tabla, tarjeta, diálogo)
- [ ] **LX-055** Estados carga/error/vacío
- [ ] **LX-056** Diseño adaptable + sistema de espaciado

**Criterio de aceptación:** App navegable, login funcional, protección correcta.

## ML-07 · Biblioteca integrada: listado, búsqueda, filtros, ficha y fuentes
**Owner:** Valentino + Martín | **Cierre ideal:** 11/11 | **Prioridad:** Crítica | **Tareas:** LX-057-LX-068 | **Depende de:** ML-05, ML-06
**Tareas:**
- [ ] **LX-057** Listado con tarjetas
- [ ] **LX-058** Buscador con debounce
- [ ] **LX-059** Filtros categoría/jurisdicción/estado
- [ ] **LX-060** Paginación
- [ ] **LX-061** Estado vacío/manejo errores
- [ ] **LX-062** Indicador "sin revisar"
- [ ] **LX-063** Ficha de detalle completa
- [ ] **LX-064** Sección requisitos/documentación
- [ ] **LX-065** Sección fuentes + enlace
- [ ] **LX-066** Estado revisión (fecha/responsable)
- [ ] **LX-067** Indicador información faltante
- [ ] **LX-068** Acciones descarga/copia

**Criterio de aceptación:** Biblioteca 100% funcional end-to-end. Martín ajusta endpoint/params si el front requiere cambios para integrar correctamente.

## ML-08 · Carga de modelos + Exportación DOCX end-to-end
**Owner:** Valentín + Ramiro | **Cierre ideal:** 13/11 | **Prioridad:** Alta | **Tareas:** LX-069-LX-080 | **Depende de:** ML-07
**Tareas:**
- [ ] **LX-069** Formulario creación/edición
- [ ] **LX-070** Editor Markdown + vista previa
- [ ] **LX-071** Selección categoría/jurisdicción/visibilidad
- [ ] **LX-072** Asociación fuentes desde formulario
- [ ] **LX-073** Formulario creación/edición fuentes
- [ ] **LX-074** Validación cliente + manejo errores
- [ ] **LX-075** Conversión Markdown->DOCX
- [ ] **LX-076** Encabezado/procedencia/pie/estado revisión
- [ ] **LX-077** Títulos/listas/énfasis
- [ ] **LX-078** Descarga con nombre significativo
- [ ] **LX-079** Copiar al portapapeles
- [ ] **LX-080** Pruebas conversión

**Criterio de aceptación:** Se puede cargar contenido desde UI y descargarlo en DOCX editable.

## ML-09 · Casos y membresía
**Owner:** Ramiro | **Cierre ideal:** 14/11 | **Prioridad:** Crítica | **Tareas:** LX-081-LX-086 | **Depende de:** ML-03
**Tareas:**
- [ ] **LX-081** Migración `cases` y `case_members`
- [ ] **LX-082** Creador queda como propietario
- [ ] **LX-083** CRUD/archivo casos
- [ ] **LX-084** Listado filtrado por membresía
- [ ] **LX-085** Alta/revocación colaboradores
- [ ] **LX-086** Solo propietario gestiona membresía

**Criterio de aceptación:** Casos con acceso explícito. Solo miembros ven sus casos.

## ML-10 · Documentos con presigned URLs + validation
**Owner:** Ramiro | **Cierre ideal:** 15/11 | **Prioridad:** Crítica | **Tareas:** LX-087-LX-094 | **Depende de:** ML-09
**Tareas:**
- [ ] **LX-087** Migración `documents`
- [ ] **LX-088** Interfaz almacenamiento (local + R2)
- [ ] **LX-089** Clave, tipos, límites de tamaño
- [ ] **LX-090** Presign upload
- [ ] **LX-091** Presign download
- [ ] **LX-092** **Validación de access ANTES** de emitir URL
- [ [ ] **LX-093** Confirmación carga + eliminación
- [ ] **LX-094** Pruebas emisión/caducidad

**Criterio of acceptance:** Upload/download seguro. Sin URL sin membresía. Caducidad probada.

## ML-11 · Casos + Documentos integrados en UI
**Owner:** Valentín + Valentino + Ramiro | **Cierre ideal:** 18/11 | **Prioridad:** Alta | **Tareas:** LX-095-LX-109 | **Depende de:** ML-06, ML-09, ML-10
**Tareas:**
- [ ] **LX-095** Listado casos
- [ ] **LX-096** Detalle caso + documentos
- [ ] **LX-097** Formulario creación/edición
- [ ] **LX-098** Estados vacíos/carga
- [ ] **LX-099** Componente subida con validación tipo/tamaño
- [ ] **LX-100** Carga directa con presigned
- [ ] **LX-101** Progreso + interrupciones
- [ ] **LX-102** Listado documentos + descarga
- [ ] **LX-103** Eliminación según permiso
- [ ] **LX-104** Errores + reintento
- [ ] **LX-105** Panel miembros (solo propietario)
- [ ] **LX-106** Agregar colaboradores
- [ ] **LX-107** Revocación con confirmación
- [ ] **LX-108** Indicador rol
- [ ] **LX-109** Manejo errores API

**Criterio de aceptación:** Expediente completo desde UI. Ramiro ajusta presign/acceso si hace falta durante integración.

## ML-12 · Pruebas de aislamiento de autorización (BLOQUEANTE)
**Owner:** Martín + Ramiro | **Cierre ideal:** 19/11 | **Prioridad:** Crítica | **Tareas:** LX-110-LX-119 | **Depende de:** ML-10, ML-11
**Tareas:**
- [ ] **LX-110** Sin sesión -> 401
- [ ] **LX-111** Sin admin -> 403
- [ ] **LX-111]** [sic]
- [ ] **LX-112** Modelo privado ajeno -> 404
- [ [ ] **LX-113** Caso ajeno (listado/directo) -> 404
- [ ] **LX-114** Colaborador accede tras agregar
- [ ] **LX-115** Revocación inmediata
- [ ] **LX-116** Colaborador no modifica membresía
- [ ] **LX-117** Sin acceso no se emite presign download
- [ ] **LX-118** Presign caduca
- [ ] **LX-119** Admin NO accede a casos ajenos

**Criterio de aceptación:** **Suite completa pasa. BLOQUEANTE. NO SE RECORTA.**

## ML-13 · Contenido real validated
**Owner:** Valentín + equipo | **Cierre ideal:** 20/11 | **Prioridad:** Crítica | **Tases:** LX-120-LX-125 | **Depende de:** ML-08, ML-11
**Tareas:**
- [ ] **LX-120** Enviar Microcuestionario 2
- [ ] **LX-121** Cargar modelos completos
- [ ] **LX-122** Cargar fuentes oficiales
- [ ] **LX-123** Asociar fuentes
- [ ] **LX-124** Solicitar validation abogada
- [ [ ] **LX-125** Marcar revisados / señalar no revisados

**Criterio de aceptación:** >=3 modelos validated con fuentes verificables.

## ML-14 · Pruebas E2E + hardening
**Owner:** Equipo | **Cierre ideal:** 22/11 | **Prioridad:** Crítica | **Tareas:** LX-140-LX-144, LX-146 | **Depende de:** ML-08, ML-11, ML-12
**Tareas:**
- [ ] **LX-140** Login + biblioteca
- [ ] **LX-141** Búsqueda, filtro, detalle
- [ ] **LX-142** DOCX + verificación
- [ ] **LX-143** Caso + documento + descarga
- [ ] **LX-144** Compartir + revocar
- [ ] **LX-146** Registrar defectos

**Criterio de aceptación:** Flujo principal completo con evidencia.

## ML-15 · Despliegue a producción
**Owner:** Martín | **Cierre ideal:** 25/11 | **Prioridad:** Crítica | **Tareas:** LX-147-LX-152 | **Depende de:** ML-12, ML-13, ML-14
**Tareas:**
- [ [ ] **LX-147** Infra BD, apps, storage
- [ ] **LX-148** Secrets/variables
- [ ] **LX-149** Pooling
- [ ] **LX-150** Migraciones + contenido validado
- [ ] **LX-151** Pruebas en producción
- [ ] **LX-152** Documentar rollback

**Criterio de aceptación:** **Feature freeze 25/11.** En producción con flujo verificado.

## ML-16 · Documentación + QA + Ensayos + Presentación
**Owner:** Valentino + equipo | **Cierre ideal:** 05/12 | **Prioridad:** Crítica | **Tareas:** LX-158-LX-171 | **Depende de:** ML-15
**Tareas:**
- [ ] **LX-158** Manual uso con capturas
- [ ] **LX-159** Arquitectura + despliegue
- [ ] **LX-160** Riesgos aceptados
- [ ] **LX-161** Informe final
- [ ] **LX-162** Actualizar 00-05
- [ ] **LX-163** Referencias cruzadas
- [ ] **LX-164** QA contenido
- [ ] **LX-165** Datos demo
- [ ] **LX-166** Guion / asignaciones
- [ ] **LX-167** Diapositivas
- [ ] **LX-168** Plan contingencia
- [ ] **LX-169** Ensayos (mín 2)
- [ ] **LX-170** Versión final + verificación
- [ ] **LX-171** Retrospectiva + cierre

**Criterio de aceptación:** **Code freeze 3/12.** Presentación **5/12**.

---

# **4. Reparto por lote por integrante**

## Martín (Backend)
ML-02, ML-03, ML-04, ML-05 (con Ramiro), ML-07 (con Valentino), ML-12, ML-15

## Ramiro (Backend)
ML-05 (con Martín), ML-08 (con Valentín), ML-09, ML-10, ML-11 (con front), ML-12

## Valentino (Frontend + cobertura)
ML-07 (con Martín), ML-11 (con front + Ramiro), ML-16 (con equipo), **Cobertura de respaldo**

## Valentín (Frontend)
ML-06, ML-08 (con Ramiro), ML-11 (con front + Ramiro), ML-13

## Equipo (compartidos)
ML-01, ML-12, ML-13, ML-14, ML-15, ML-16

---

# **5. Hitos de control**

| Fecha | Hito | Estado esperado |
| --- | --- | --- |
| 26/10 | ML-01 cerrado | Fundación + contrato congelado |
| 06/11 | ML-05 cerrado | Búsqueda + fuentes listas |
| 11/11 | ML-07 cerrado | **Biblioteca integrada end-to-end** |
| 18/11 | ML-11 cerrado | Casos + documentos integrados UI |
| 19/11 | ML-12 cerrado | **Pruebas aislamiento OK - BLOQUEANTE** |
| 20/11 | ML-13 cerrado | **Contenido real validado** |
| 25/11 | ML-15 cerrado | **Feature freeze - Producción** |
| 03/12 | ML-16 mitad/ensayos | **Code freeze** |
| 05/12 | ML-16 cerrado | **Presentación** |

---

# **6. Reglas de decisión**

## **6.1. Integración obligatoria**
Si un endpoint se acaba de crear y el front lo consume, **va en el mismo lote front+back**. No se deja para "integración después". Ahí es donde aparecen los ajustes de contrato y se corrigen ahora.

## **6.2. Orden de recorte**
| Orden | Se cancela o reduce | Se conserva |
| --- | --- | --- |
| 1 | Pulido UI de ML-11/ML-13 | Flujo casos/documentos funcional por API/UI mínima |
| 2 | ML-08 extra (pulido) | Descarga DOCX mínima |
| 3 | Ajustes menores de ML-16 | Manual mínimo + demo funcional |

> **Nunca se recorta:** ML-03 (autorización), ML-12 (pruebas aislamiento). Son **bloqueantes**.

## **6.3. Trabajo conjunto**
ML-01 es del equipo completo. Las integraciones ML-07, ML-08, ML-11 se hacen **conjuntas** para evitar bloqueos.

---

# **ANEXO A · Trazabilidad requisito → lote**

| Requisito | Lotes |
| --- | --- |
| RF-01 a RF-04 | ML-02, ML-03 |
| RF-05 a RF-11 | ML-04, ML-07, ML-08 |
| RF-06, RF-07, RF-25 | ML-05, ML-07 |
| RF-12 a RF-14 | ML-05, ML-07 |
| RF-15, RF-16 | ML-08 |
| RF-17 a RF-22 | ML-09, ML-10, ML-11 |
| RF-23, RF-24 | ML-04 |
| RNF-03, RNF-04 | ML-03, ML-12 |
| RNF-05 | ML-10, ML-11, ML-12 |
| RNF-12 | ML-14 |

**Nota:** Tareas de IA (LX-126 a LX-157) están en `10_ Lexora - TAREAS DE IA.md`.


---

**NOTA PARA IMPORT:** Usar este archivo con ClickUp AI. Las tareas usan `IMP-XXX` correlativos. El ID original `LX-XXX` se conserva entre paréntesis para trazabilidad.
