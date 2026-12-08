# 13 — Correcciones de ML-02 y ML-03

**Qué es este documento:** un resumen en lenguaje simple de lo que se corrigió en las épicas ML-02 (base de datos e inicio de sesión) y ML-03 (usuarios y autorización centralizada). Está pensado para alguien que no lee código.

**Resultado corto:** la base de datos ahora tiene una única receta versionada, la sesión se puede revocar de verdad, los permisos viven en un solo lugar y los recursos privados ajenos responden "no encontrado" en vez de confirmar que existen.

---

## 1. Problemas corregidos, agrupados por problema

### Problema 1: la receta de la base estaba repartida y TypeORM no la conocía

Había varios archivos SQL de Supabase que se pisaban entre sí, algunos con errores, y la herramienta que conecta el backend con la base (TypeORM) tenía su lista de migraciones vacía. En la práctica, nadie podía reconstruir la base desde cero con confianza.

**Por qué importa:** sin una receta única, cada entorno queda distinto. Un error en producción no se puede reproducir en local, y volver atrás es adivinar.

**Qué se hizo:** se crearon dos migraciones versionadas. La primera habilita la generación de identificadores UUID. La segunda crea las tablas base de forma segura (si ya existen, no las rompe), agrega las columnas nuevas y carga la jurisdicción Corrientes una sola vez. También se agregaron comandos para crear, ejecutar y revertir migraciones.

**Qué nota el equipo:** a partir de ahora los cambios de estructura se hacen con una migración nueva, no editando los archivos viejos de Supabase.

### Problema 2: la conexión a la base estaba duplicada y sin reglas claras

La conexión se armaba en dos lugares distintos, sin SSL configurable y sin un límite de conexiones explícito.

**Por qué importa:** dos configuraciones que se desincronizan producen errores difíciles de ver. Además, Supabase recomienda entrar por su "pooler" (una recepción que comparte pocas conexiones entre muchos clientes) y no por la conexión directa.

**Qué se hizo:** una sola configuración compartida para la conexión normal y para las migraciones, con SSL activo por defecto, límite de conexiones configurable y un archivo de ejemplo con marcadores de posición. No hay credenciales escritas en el código.

### Problema 3: cerrar sesión no invalidaba la sesión

Antes, cerrar sesión solo borraba la cookie del navegador. Si alguien había copiado el token, seguía sirviendo. Lo mismo pasaba al desactivar un usuario: podía seguir entrando hasta que venciera el token.

**Por qué importa:** "cerrar sesión" debe significar que la sesión dejó de valer, no solo que el navegador olvidó la cookie.

**Qué se hizo:** cada usuario tiene un número de versión de sesión. Al cerrar sesión o al desactivar la cuenta, ese número sube. El backend compara el número del token con el de la base en cada pedido y rechaza los tokens viejos. Los tokens emitidos antes de este cambio se tratan como versión cero, así que no se rompen de golpe.

**Qué nota el usuario:** después de cerrar sesión, el pedido de "quién soy" responde que no está autenticado. Un usuario desactivado pierde acceso de inmediato, aunque tenga la cookie.

### Problema 4: cada módulo decidía permisos por su cuenta

Las reglas de quién puede ver o editar estaban repetidas y con criterios distintos. Además, un recurso privado ajeno podía responder "prohibido", lo que confirmaba que existía.

**Por qué importa:** reglas duplicadas se desincronizan. Y confirmar la existencia de un recurso privado es una fuga de información.

**Qué se hizo:** un único módulo central decide lectura y escritura para modelos, fuentes y casos. La regla de respuesta quedó explícita: un recurso privado ajeno responde "no encontrado"; una escritura denegada sobre algo visible responde "prohibido". En los listados, el filtro se aplica en la consulta a la base, no después en memoria.

**Qué nota el usuario:** si intenta abrir un modelo privado de otra persona, recibe "no encontrado". Si intenta editar un modelo institucional que no es suyo, recibe "prohibido". Un administrador no obtiene acceso automático a casos ajenos.

### Problema 5: las fuentes no tenían control de visibilidad

El listado y el detalle de fuentes no distinguían entre institucionales y privadas. Una fuente privada de otra persona podía aparecer o incluso revelarse al intentar crear una con la misma dirección.

**Por qué importa:** una fuente privada puede contener estrategia legal o datos de un caso. Mostrarla o confirmar su existencia rompe el aislamiento.

**Qué se hizo:** se aplicó el mismo filtro de visibilidad que en modelos. Una fuente privada de otra persona responde "no encontrada". La detección de direcciones duplicadas solo compara contra fuentes que el usuario puede ver. Las fuentes institucionales mantienen el comportamiento que ya tenían.

### Problema 6: la gestión de usuarios estaba incompleta

Se podía listar, crear y activar usuarios, pero no desactivar. Crear un usuario siempre lo hacía común: no se podía indicar el rol.

**Por qué importa:** ML-03 pide que un administrador pueda activar y desactivar cuentas y crear usuarios con su rol.

**Qué se hizo:** se agregó la desactivación con corte inmediato de sesiones, la creación acepta rol y jurisdicción opcional, y los datos de entrada se validan antes de llegar al servicio. Las rutas siguen protegidas para administradores.

### Problema 7: los usuarios de desarrollo eran un solo administrador con contraseña expuesta

El seed creaba únicamente un administrador y tenía la contraseña escrita en el repositorio, por lo que quedó en el historial de git.

**Por qué importa:** una contraseña de administrador publicada es una puerta de entrada predecible.

**Qué se hizo:** ahora se crean dos cuentas (administrador y usuario común), se pueden reemplazar las contraseñas por variables de entorno, el comando se puede ejecutar varias veces sin duplicar usuarios y la contraseña vieja se reemplazó por una nueva. Volver a ejecutarlo no modifica la contraseña, el rol ni el estado activo de una cuenta existente; para rotar una contraseña de desarrollo hay que eliminar ese usuario primero. Se documentó que la contraseña anterior debe considerarse comprometida.

### Problema 8: faltaba documentación operativa

No había documentación de migraciones, del patrón de autorización ni de los usuarios de desarrollo.

**Por qué importa:** sin documentación, cada integrante resuelve los mismos problemas de otra forma.

**Qué se hizo:** se agregaron tres documentos técnicos en inglés con su explicación en español, y este resumen.

---

## 2. Qué cambia para quien usa la interfaz o la API

| Situación | Antes | Ahora |
|---|---|---|
| Cerrar sesión | Se borraba la cookie, el token seguía sirviendo | La sesión se invalida en el servidor |
| Usuario desactivado | Seguía entrando hasta que vencía el token | Pierde acceso en el siguiente pedido |
| Modelo privado ajeno | Podía responder "prohibido" | Responde "no encontrado" |
| Fuente privada ajena | Podía aparecer en listados | Queda fuera de listados y responde "no encontrado" |
| Editar modelo institucional ajeno | Respondía "prohibido" | Sigue respondiendo "prohibido" |
| Editar o eliminar fuente institucional ajena | Cualquier usuario autenticado podía | Solo el dueño o un administrador; el resto recibe "prohibido" |
| Editar un modelo con campos extra | Se podían cambiar dueño, visibilidad o estado | Solo se aceptan los campos editables; el resto se descarta |
| Caso ajeno, incluso para administrador | Sin control real | `GET /api/v1/cases/:caseId` responde "no encontrado" antes de leer el caso |
| Crear usuario | Siempre común | Permite indicar administrador o común |
| Desactivar usuario | No existía | Existe y corta la sesión |
| Cambiar contraseña | Las sesiones robadas seguían valiendo | Se cierran todas las sesiones, incluida la actual |
| Cerrar sesión con token vencido | La cookie vieja quedaba en el navegador | La cookie se limpia igual |
| Crear o editar categorías | Cualquier usuario autenticado | Solo administradores |
| Paginación inválida | Se aceptaban página o límite negativos | Se corrige a enteros positivos y límite máximo 100 |
| Crear una migración | El archivo no lo veía el ejecutor | Se descubre automáticamente al ejecutar |
| Revertir una migración | Podía borrar tablas sin freno | Se niega en producción y sin confirmación explícita |
| Conexión TLS | Se cifraba sin verificar el servidor | Se verifica el certificado; opt-out solo en desarrollo |
| Usuarios de prueba | Un admin con contraseña expuesta | Dos cuentas, contraseñas configurables; recargar no pisa cuentas existentes |

---

## 3. Lo que no se pudo cerrar todavía

Se lista con honestidad para que nadie lo dé por terminado sin verificarlo.

1. **La base real no se tocó.** No hay conexión disponible en este entorno, así que las migraciones no se ejecutaron contra PostgreSQL. La sintaxis está escrita para ser segura e idempotente, pero falta correrla. Tampoco se ejercitó la nueva clave foránea de `jurisdiction_id` ni la protección de reversión contra una base real. La prueba sin base demuestra que un archivo generado aparece en el glob de descubrimiento, pero probar que TypeORM aplica una migración nueva requiere PostgreSQL en vivo.
2. **La aplicación todavía no arranca.** La librería de TypeORM figura en el manifiesto del proyecto pero no está instalada en la carpeta de dependencias. No se instaló nada por indicación explícita. Mientras falte, el backend no inicia.
3. **La ruta mínima de lectura de casos ya existe.** `GET /api/v1/cases/:caseId` monta `authenticate` y `verifyCaseMembership`, responde `404 CASE_NOT_FOUND` a quien no es miembro antes de leer datos del caso y devuelve el detalle al miembro. El listado, la creación, la edición, el archivado y la gestión de miembros siguen en ML-09. La prueba real del `200/404` contra PostgreSQL sigue pendiente.
4. **Decisión pendiente sobre administradores y recursos privados.** La regla actual permite que un administrador lea modelos y fuentes privadas de otros usuarios, pero no casos. Confirmar si esa es la intención; el contrato quedó cubierto por una prueba explícita.
5. **Pruebas de integración reales.** Las pruebas agregadas no tocan la base. Falta la batería contra una base viva que ML-12 exige.
6. **La protección de reversión no valida el `down()`.** Evita una reversión accidental en producción o sin confirmación, pero no demuestra que el SQL de reversión sea correcto. Eso solo se prueba contra una base real.

---

## 4. Cómo verificar cada cambio cuando haya base de datos

1. **Migraciones:** ejecutar el comando de migraciones y confirmar que la tabla de control las registra. Volver a ejecutarlo no debe duplicar nada. Revertir la última solo con `--confirm` y volver a aplicar. Confirmar que la reversión sin confirmación y en producción se niega.
2. **Descubrimiento de migraciones:** crear una migración nueva y verificar que el ejecutor la toma sin editar ninguna lista fija. La prueba sin base ya verifica el descubrimiento del archivo.
3. **Tablas y Corrientes:** confirmar que existen usuarios, jurisdicciones, fuentes, casos, miembros, categorías, modelos, búsquedas y la relación modelo-fuente. Confirmar que Corrientes aparece una sola vez y que `users.jurisdiction_id` tiene su clave foránea.
4. **Usuarios de desarrollo:** ejecutar el comando de seed y entrar con las dos cuentas. Ejecutarlo dos veces no debe crear duplicados ni modificar contraseña, rol o estado de una cuenta existente; para rotar una contraseña hay que eliminar el usuario primero. Con `NODE_ENV=production` debe negarse antes de conectarse.
5. **Cierre de sesión:** iniciar sesión, consultar el usuario actual (funciona), cerrar sesión, volver a consultar (debe responder no autenticado). Repetir con un token vencido: la cookie debe quedar limpia.
6. **Desactivación:** desactivar una cuenta desde un administrador y usar su cookie en otro pedido (debe responder no autenticado). Reactivarla y volver a iniciar sesión.
7. **Cambio de contraseña:** cambiar la contraseña y confirmar que la sesión anterior deja de servir (incluida la que hizo el cambio) y que se puede entrar con la nueva.
8. **Modelo privado ajeno:** con un usuario, crear un modelo privado. Con otro usuario, pedirlo por identificador (debe responder "no encontrado") y buscarlo en el listado (no debe aparecer).
9. **Modelo institucional ajeno:** con otro usuario, intentar editarlo (debe responder "prohibido").
10. **Edición de modelo con campos extra:** intentar cambiar dueño, visibilidad o estado con la edición genérica. Esos campos deben quedar fuera.
11. **Fuente privada ajena:** pedirla por identificador (debe responder "no encontrada") y confirmar que no aparece en el listado.
12. **Fuente institucional ajena:** con otro usuario, intentar editarla o eliminarla (debe responder "prohibido").
13. **Duplicado de fuente:** intentar crear una fuente con la misma dirección que una fuente privada ajena. No debe revelar ni devolver esa fuente.
14. **Categorías:** con un usuario común, intentar crear o editar una categoría (debe responder "prohibido").
15. **Paginación:** pedir `page=-1`, `limit=0` y `limit=abc`; deben resolverse a valores positivos y el límite no debe superar 100.
16. **Caso ajeno:** pedir `GET /api/v1/cases/:caseId` con un usuario sin membresía (debe responder `404 CASE_NOT_FOUND`), incluso con un administrador.

---

## 5. Pruebas ejecutadas en este entorno

Se ejecutaron únicamente las pruebas que no necesitan base de datos: autorización, filtro de visibilidad, sesión, armado de la consulta de modelos, política de escritura y duplicados de fuentes, paginación y descubrimiento de migraciones.

Comando exacto, desde `lexora-back`:

```
node --import tsx --test src/services/authorization.service.test.ts src/services/visibility.test.ts src/services/session.service.test.ts src/services/model-query.test.ts src/services/source-policy.test.ts src/services/pagination.test.ts src/scripts/migration-files.test.ts
```

Resultado: **40 pruebas, 40 aprobadas, 0 fallidas**. Cubren reglas de administrador, lectura y escritura de recursos institucionales y privados, el rechazo de escritura sobre una fuente institucional ajena y el ocultamiento de una fuente privada ajena, roles de casos, el orden de parámetros del filtro SQL, el alcance de administrador en listados, el filtro de duplicados por visibilidad, la normalización de direcciones, tokens válidos, manipulados y firmados con otro algoritmo, la compatibilidad con tokens sin número de versión, las propiedades de la cookie, la paginación inválida y el descubrimiento de una migración recién creada.

---

## 6. Criterios de ML-02 y ML-03 que quedan demostrados

- Conexión configurada desde variables de entorno, con SSL y pool, compartida por la conexión y las migraciones.
- Migraciones versionadas para crear, ejecutar y revertir, con descubrimiento automático y protección contra reversión destructiva.
- Extensión UUID y tablas iniciales, incluida Corrientes y la clave foránea de jurisdicción en usuarios.
- Inicio de sesión con cookie segura, cierre de sesión que invalida y limpia cookies vencidas, y consulta del usuario actual.
- Cambio de contraseña que cierra todas las sesiones anteriores.
- Middleware de autenticación con relectura de la base y respuesta JSON uniforme ante errores.
- Dos usuarios de desarrollo con contraseñas configurables y negativa a ejecutarse en producción.
- Helper central de autorización con lectura, escritura y administrador.
- Política de escritura de fuentes con distinción entre "no encontrado" y "prohibido", y duplicados limitados a fuentes visibles.
- Visibilidad institucional y privada en modelos y fuentes, con listados filtrados y paginación saneada.
- Edición de modelos limitada a campos permitidos.
- Escritura de categorías reservada a administradores.
- Ruta mínima `GET /api/v1/cases/:caseId` con membresía, distinción entre dueño y colaborador, y `404` antes de leer el caso.
- Política de respuesta "no encontrado" para recursos privados ajenos.
- Documentación del patrón obligatorio con ejemplos correctos e incorrectos.

LX-030 y LX-031 quedan cubiertos por la ruta mínima `GET /api/v1/cases/:caseId`. El listado, la creación, la edición, el archivado y la gestión de miembros siguen en ML-09. Lo pendiente de base viva y de decisión de equipo está en la sección 3.
