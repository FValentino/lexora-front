# 01 — Estado de las ramas del front de Lexora (ML-06 y ML-11)

**Función:** explicación en español del informe técnico. **Fuente de verdad:** [01_ Lexora - FRONT BRANCH STATUS REPORT.md](<01_ Lexora - FRONT BRANCH STATUS REPORT.md>). **Destinatarios:** personas que revisan qué rama conviene integrar y qué debe cambiar antes de dar por cerrado el trabajo. La evidencia procede de auditorías de solo lectura; no se modificó ninguna rama, índice, árbol de trabajo ni archivo fuente.

Este informe responde a una pregunta concreta: qué tiene cada rama, qué le falta y por qué eso cambia lo que puede ver una persona usuaria. Las ramas `main` y `develop` (`363579e`) son el mismo commit inicial sin funcionalidad de producto: contienen la plantilla de create-next-app y un ejemplo con `useState` (`main:src/app/page.tsx:6,23-27,30-37`). `ramaValentin` (`05c2cbf`) aporta la base de la interfaz (formulario de ingreso, endpoint simulado, guardia basada en la presencia de una cookie, componentes compartidos y estados genéricos), pero no tiene commits propios: su punta es alcanzable desde `feat/ui-studio-palette`. Esa última rama (`bf0003f`) aporta únicamente 11 commits de identidad visual (tokens de paleta, iconos, ingreso a dos columnas y panel de marca adaptable) y ningún commit funcional propio. Ninguna tarea alcanza el estado COMPLETE en ninguna rama y no existe ningún archivo de prueba ni configuración E2E. En términos de producto, las pantallas privadas no pueden demostrarse de extremo a extremo ni considerarse seguras; en términos de equipo, integrar es una decisión de diseño y no una simple orden de fusión.

**Alcance.** Se analizan solo ML-06 (interfaz base e ingreso) y ML-11 (casos y documentos en la interfaz), porque son las únicas tareas con evidencia distinta de cero en alguna rama. Las otras 13 tareas se marcan `NO APLICA` según la regla del rubro (0 % en las cuatro ramas): ML-02, ML-03, ML-04, ML-05, ML-07, ML-08, ML-09, ML-10, ML-12, ML-13, ML-14, ML-15 y ML-16. Diez de ellas (ML-02/03/04/05/09/10/12/13/15/16) son trabajo de backend, contenido, pruebas de aislamiento o despliegue, sin superficie frontend. ML-07, ML-08 y ML-14 son tareas frontend sin evidencia en estos árboles: para ellas `NO APLICA` significa «sin evidencia que permita puntuar», no «irrelevante para el proyecto».

## Rápido recorrido

1. Tomar `feat/ui-studio-palette` como base de interfaz (desciende de `ramaValentin`) y unificar el código de autenticación duplicado en una sola porción `src/features/auth/` más `backend/auth/`; conservar el trabajo visual, no dos copias del ingreso.
2. Resolver primero los contratos invisibles: una sesión firmada y con vencimiento, una sola guardia compatible con Edge, una única ruta `POST /api/auth/login` y configuración exclusivamente por variables de entorno.
3. Construir ML-11 como porciones verticales conectadas a la API, con cuatro estados explícitos y un flujo de carga validado mediante URL prefirmada.
4. Integrar en `develop` solo cuando la lista «Criterios de cierre» se verifique sobre el árbol fusionado.

## Cómo se midió

| Elemento | Regla |
| --- | --- |
| Fórmula | `(PASS + 0.5 * PARTIAL) / total de verificaciones` por tarea |
| COMPLETE | Todas las verificaciones en PASS y al menos una; ninguna tarea lo alcanza |
| Alcance contabilizado | 2 tareas: ML-06 (8 verificaciones) y ML-11 (8); 13 tareas `NO APLICA` |
| Reglas aplicadas | `AGENTS.md` global de OpenCode; no existe un `AGENTS.md` local en este repositorio |
| Método | Solo evidencia de lectura mediante `git show`. El branch activo es `feat/ui-studio-palette`; el archivo no rastreado `src/proxys.ts`, preexistente, no fue leído |
| Realidad de verificación | No hay archivos de prueba, runner E2E ni configuración E2E en ninguna rama |

La matriz siguiente conserva los números verificados; no se recalculan ni se modifica su redondeo.

| Tarea / grupo | main | develop | ramaValentin | feat/ui-studio-palette |
| --- | ---: | ---: | ---: | ---: |
| ML-06 — Interfaz base e ingreso | 6.25 | 12.50 | 81.25 | 81.25 |
| ML-11 — Casos y documentos en la interfaz | 0 | 0 | 6.25 | 6.25 |
| ML-07, ML-08, ML-14 — frontend sin evidencia (`NO APLICA`) | 0 | 0 | 0 | 0 |
| ML-02, ML-03, ML-04, ML-05, ML-09, ML-10, ML-12, ML-13, ML-15, ML-16 — sin superficie frontend (`NO APLICA`) | 0 | 0 | 0 | 0 |
| **Promedio por rama sobre tareas no `NO APLICA`** | **6.25 % (1 tarea)** | **12.50 % (1 tarea)** | **43.75 % (2 tareas)** | **43.75 % (2 tareas)** |

Las puntuaciones se armonizaron aplicando el mismo veredicto PARCIAL a ML-06/C2 y C6 en ambas ramas, porque la evidencia es idéntica; las dos ramas puntúan igual en ML-06.

## Qué aporta cada rama

- **`main` (`363579e`)** y **`develop` (`363579e`)**: árboles idénticos, sin commits propios. `src/app/layout.tsx:20-26` solo renderiza `children`; `src/app/page.tsx:30-37` es un conmutador de ejemplo con la clase inválida `rouded` en `:30`; `package.json:5-9` contiene solo `dev/build/start/lint` y `README.md:8-14` recomienda npm/yarn/bun pese a que `pnpm-lock.yaml` está versionado. Para ML-06 y ML-11 no hay ni una verificación en PASS.
- **`ramaValentin` (`05c2cbf`)**: aporta el ingreso (`src/components/LoginForm.tsx:24-25,31-40,63`), la guardia (`src/proxy.ts:4,7,10-16,21-22`), los componentes `Button`/`Input`/`EmptyState` y los estados de carga y error (`src/app/(app)/loading.tsx:3`, `error.tsx:14`). La ruta simulada `src/app/api/v1/auth/login/route.ts:9-36` decide todo en un solo controlador y fija el valor `"mock-session"` en `:30-34`, sin `secure` ni vencimiento.
- **`feat/ui-studio-palette` (`bf0003f`)**: conserva esa lógica y añade los tokens de `src/app/globals.css:3-12`, los iconos de `src/components/icons.tsx:15-47`, el panel de marca de `src/app/(auth)/login/page.tsx:6-25` y los acentos de `src/components/ui/{Button,Input}.tsx:19,22`. No aporta funcionalidad nueva: ML-06 queda en 81.25 % y ML-11 en 6.25 %.

En las cuatro ramas faltan, para las dos tareas analizadas, los mismos elementos de fondo: sesión verificable, ruta de ingreso única, navegación sensible al rol, estados conectados a datos reales y pruebas automáticas.

## Hallazgos que requieren decisión

Cada hallazgo sigue la misma forma: severidad, qué ocurre, por qué importa, cómo se corrige y cómo verificar el cierre.

- **CRITICAL (GF-1)** — qué ocurre: `ramaValentin:src/proxy.ts:4,7` comprueba solo que exista la cookie `lexora_session`, mientras `src/app/api/v1/auth/login/route.ts:30-34` asigna siempre el mismo valor sin `secure` ni `maxAge`; el código se repite en la rama de interfaz → por qué importa: la guardia es como un portero que cuenta bolsillos en lugar de revisar la credencial emitida por el local, así que cualquier persona puede crear la cookie desde el navegador y entrar a las rutas privadas → cómo se corrige: validar una sesión firmada y con vencimiento en `backend/auth/services/session.service.ts`, consumirla desde `src/features/auth/infrastructure/proxy-session.ts` y añadir cierre de sesión en `src/app/api/auth/logout/route.ts` → cómo verificar el cierre: una petición a `/casos` con `Cookie: lexora_session=anything` redirige a `/login`; las cookies vencidas y las cerradas hacen lo mismo; un ingreso válido devuelve `HttpOnly; Secure; SameSite=Lax; Max-Age`.
- **WARNING (GF-2)** — qué ocurre: ninguna rama tiene carpetas `features/`, `hooks/`, `utils/` ni `types/`, y `ramaValentin:src/components/LoginForm.tsx:4-7` mezcla autenticación con componentes compartidos → por qué importa: los límites de cada funcionalidad son invisibles, los cambios de autenticación se filtran hacia la interfaz compartida y los DTO no tienen ubicación definida → cómo se corrige: trasladar el código de dominio a `src/features/<feature>/{components,hooks,types}/` y dejar en `src/shared/components/ui/` solo los primitivos reutilizables → cómo verificar el cierre: `git ls-tree` muestra esas carpetas y ningún componente de dominio directamente bajo `src/components/`.
- **WARNING (GF-3)** — qué ocurre: `ramaValentin:src/app/api/v1/auth/login/route.ts:9-36` analiza la petición, compara credenciales, construye la respuesta y crea la cookie en el mismo controlador → por qué importa: el controlador actúa como recepcionista y contador a la vez, de modo que no hay una costura verificable ni límite de DTO → cómo se corrige: dejar solo análisis y mapeo en `src/app/api/auth/login/route.ts` y delegar en `backend/auth/services/login.service.ts`, con tipos y mapper en `backend/auth/types/` → cómo verificar el cierre: `git grep -n 'users.find' -- src/app` no devuelve resultados y el controlador contiene una sola llamada al servicio.
- **WARNING (GF-8)** — qué ocurre: `README.md:8-14` ofrece comandos npm, yarn y bun, mientras `package.json:27` fija pnpm y `pnpm-lock.yaml` está versionado → por qué importa: se generan lockfiles ajenos y árboles de dependencias divergentes → cómo se corrige: reescribir `README.md` solo con `pnpm install --frozen-lockfile`, `pnpm dev`, `pnpm lint` y `pnpm test:e2e` → cómo verificar el cierre: no queda ningún comando ajeno y la instalación con lockfile congelado termina sin cambios.
- **WARNING (GF-9)** — qué ocurre: `package.json:5-10` no define scripts de prueba, `:11-26` no declara runner y no existen `e2e/`, `*.spec.*` ni `playwright.config.*` → por qué importa: un script de lint no protege la guardia ni los futuros flujos de carga y exportación → cómo se corrige: añadir `playwright.config.ts`, `e2e/{auth,library,cases}.spec.ts` y `docs/defect-register.md` → cómo verificar el cierre: `pnpm test:e2e` termina con código 0 en CI y las especificaciones aparecen en `git ls-tree`.
- **WARNING (GF-10)** — qué ocurre: `ramaValentin:src/components/LoginForm.tsx:24-25` envía la petición a `/api/v1/auth/login`, mientras el contrato de ML-06 fija `/api/auth/login` → por qué importa: la interfaz funciona internamente pero incumple el contrato e invita a crear un segundo endpoint sin uso → cómo se corrige: declarar la ruta una sola vez en `src/features/auth/types/auth-endpoints.ts` y trasladar el controlador → cómo verificar el cierre: `git grep -n 'auth/login' -- src` muestra una sola ruta y la prueba de ingreso pasa.
- **SUGGESTION (GF-5)** — qué ocurre: `ramaValentin:src/components/ui/Input.tsx:18-27` asocia etiquetas y campos obligatorios, pero no expone `error`, `aria-invalid` ni `aria-describedby`; la alerta queda fuera del componente y el botón no tiene `aria-busy` → por qué importa: quien usa lector de pantalla sabe que el ingreso falló, pero no qué campo debe corregir → cómo se corrige: aceptar un error opcional en el componente compartido, enlazar un identificador de error y marcar `aria-busy` en el envío → cómo verificar el cierre: `axe` no informa violaciones en `/login` después de un 401.
- **SUGGESTION (GF-6)** — qué ocurre: `src/app/page.tsx:12` usa un espaciado base elevado y circulan clases inválidas (`rouded` en `main`/`develop`, `rounded-2x1` en `ramaValentin:src/components/ui/EmptyState.tsx:8`) → por qué importa: el espaciado móvil y el radio de borde divergen entre ramas → cómo se corrige: unificar tokens en `src/app/globals.css` y usar clases válidas en los primitivos compartidos → cómo verificar el cierre: no queda ninguna clase inválida y los valores calculados coinciden con los tokens.
- **SUGGESTION (GF-7)** — qué ocurre: ninguna rama referencia `process.env` ni `NEXT_PUBLIC_*` y la ruta de la API está escrita literalmente en el cliente → por qué importa: al mover la API fuera de esta aplicación no habrá URL base ni secreto de sesión configurados → cómo se corrige: centralizar ambos valores en `backend/shared/config/env.ts` y fallar en el arranque si faltan → cómo verificar el cierre: el módulo de configuración es el único lector de `process.env` y `pnpm build` termina correctamente con los valores provistos.
- **SUGGESTION (GF-11)** — qué ocurre: solo existe el `README.md` de plantilla y quedan comentarios de ejemplo en `next.config.ts:4` y `eslint.config.mjs:8,10` → por qué importa: se pierde el motivo de las redirecciones y de las ramas de error → cómo se corrige: incorporar `login-form.md` y `proxy.md` con sus homólogos `.es.md` junto a los módulos complejos y eliminar los comentarios que explican «qué» hace el código → cómo verificar el cierre: cada carpeta compleja contiene ambos documentos y no queda la cadena `config options here`.

## Decisiones y costo de no tomarlas

| Decisión | Motivo | Costo de postergarla | Criterio observable |
| --- | --- | --- | --- |
| Usar `feat/ui-studio-palette` como base de interfaz y unificar la autenticación | Es la única descendiente de `ramaValentin` y posee la identidad visual; dos copias de la guardia duplican cada corrección de seguridad | Divergencia entre dos flujos de ingreso y arreglos aplicados solo en una rama | Un solo `src/features/auth/`, un controlador y una guardia en el árbol resultante |
| Emitir una sesión firmada con vencimiento y verificarla en la guardia | La cookie funciona como una pulsera: debe validarse quién la emitió y cuándo vence | Acceso arbitrario a rutas privadas desde el navegador | Las cookies falsificadas, vencidas y cerradas redirigen a `/login` |
| Fijar `POST /api/auth/login` como contrato único | El formulario y el controlador usan prefijos distintos | Un endpoint duplicado sin uso y un ingreso que falla tras la integración | Una sola ruta en `git grep` y una prueba de ingreso que pasa |
| Crear `backend/auth/` y porciones verticales antes de ampliar la interfaz | El controlador debe anunciar la petición y llamar al especialista, no hacer su trabajo | Cada pantalla nueva inventa su validación y su acceso a datos | El controlador solo analiza, delega y mapea; `git ls-tree` muestra `src/features/` y `backend/` |
| Añadir especificaciones E2E y un registro de defectos antes de cerrar | Las páginas estáticas no permiten verificar ninguna epic | ML-06 y ML-11 siguen sin comprobación después de la fusión | `pnpm test:e2e` termina con código 0 y el registro incluye estado por defecto |

## Siguiente paso

Abrir un trabajo para converger `feat/ui-studio-palette` y `ramaValentin` en una sola implementación de autenticación con su costura en `backend/auth/`, incluyendo GF-1 y GF-10 en la misma unidad de trabajo. No fusionar ninguna de las dos ramas en `develop` mientras la guardia se limite a comprobar la presencia de una cookie.

## Criterios de cierre

Esta lista reproduce, en el mismo orden, los criterios del [informe técnico en inglés](<01_ Lexora - FRONT BRANCH STATUS REPORT.md>).

- [ ] Ambos archivos del informe tienen contenido, la matriz coincide exactamente con los números verificados y ninguna tarea figura como COMPLETE.
- [ ] Exactamente 13 tareas figuran como `NO APLICA`; ML-07, ML-08 y ML-14 llevan la nota «sin evidencia», no «irrelevante para el proyecto».
- [ ] Los promedios incluyen el número de tareas: main 6.25 % (1), develop 12.50 % (1), ramaValentin 43.75 % (2), palette 43.75 % (2).
- [ ] Una petición con `Cookie: lexora_session=anything` redirige a `/login`; lo mismo hacen las cookies vencidas y las cerradas.
- [ ] Un ingreso válido devuelve `HttpOnly; Secure; SameSite=Lax; Max-Age` y la contraseña de ejemplo queda fuera del árbol publicado.
- [ ] `git grep -n 'auth/login' -- src` muestra una sola ruta canónica, comprobada por una prueba de ingreso que pasa.
- [ ] `git ls-tree` muestra `src/features/{auth,navigation,library,cases,documents}/` y `backend/auth/`, sin componentes de dominio directamente bajo `src/components/`.
- [ ] El controlador de ingreso solo analiza la petición, llama a un caso de uso en `backend/auth/services/` y mapea un DTO; `git grep -n 'users.find' -- src/app` no devuelve resultados.
- [ ] Cada archivo `.ts` tiene como máximo 300 líneas; `pnpm exec tsc --noEmit` pasa y no quedan `any` ni comentarios de supresión.
- [ ] `axe` informa cero violaciones en `/login` después de un 401 y los prefijos `sm:`/`md:`/`lg:` aparecen en el layout y en los componentes compartidos sin clases inválidas.
- [ ] `git grep -n 'process.env' -- backend` encuentra solo el módulo de configuración; el README no contiene comandos npm/yarn/bun y la instalación con lockfile congelado termina correctamente.
- [ ] `pnpm test:e2e` termina con código 0 para ingreso→biblioteca, búsqueda→filtros→detalle, descarga DOCX, caso→documento y compartir→revocar; `docs/defect-register.md` registra el estado de cada defecto.
- [ ] ML-06/C1–C8 y ML-11/C1–C8 pasan sobre el árbol fusionado, con los cuatro estados verificables por separado en cada pantalla de casos y documentos.
- [ ] La revisión confirma que no se modificó ningún archivo, rama, índice ni árbol de trabajo del repositorio para producir este informe.
