# 12 — Informe de estado del backend

**Fecha:** 19 de noviembre de 2026  
**Qué se revisó:** tres ramas del backend (`ramaMartin`, `feat/ML-05-busqueda-fuentes` y `feat/casos-y-membresias`) contra las tareas explicadas de los archivos ML-02 a ML-09.  
**Qué se hizo:** solo leer y comparar. No se cambió código.

---

## Cómo decidimos que una tarea está terminada

Cada tarea dice «¿cuándo está terminado?». Solo la damos por cerrada si podemos mostrar cada una de esas condiciones. Que haya código, o que un cambio diga el nombre de la tarea, no cuenta.

**Resultado:** ninguna de las épicas está cerrada. Las más avanzadas están a mitad de camino.

---

## Los seis problemas de fondo

### 1. La base de datos no tiene un plan único

Para armar una base de datos desde cero se usan instrucciones que actúan como una receta. Esa receta está rota: falta la parte que crea la tabla de usuarios, hay dos partes que se pisan, el nombre de una tabla está mal escrito y una columna no existe. Además, esas instrucciones están en archivos separados y la herramienta que usa el proyecto para hablar con la base no las conoce.

**Por qué importa:** en tu computadora puede funcionar porque alguien armó la base a mano en algún momento. En la computadora de otro compañero, en pruebas o en producción, nadie puede asegurar que arranque. Es como tener la receta repartida en tres cuadernos y que el cocinero no sepa cuál usar.

**Qué se hace:** dejar una sola receta, que pueda ejecutarse desde cero y también deshacerse, y agregar una prueba que verifique que funciona.

### 2. No está claro cómo nos conectamos a la base

Hay tres maneras de hacerlo:

- **Ir directo:** la aplicación habla con la base sin intermediarios. Sirve para cambiar la estructura, pero cada conexión ocupa un lugar y, cuando la app corre en muchas copias pequeñas, se acaban los lugares.
- **Pedir una conexión por consulta:** un intermediario presta una conexión y la devuelve al terminar. Escala bien para consultas cortas, pero la aplicación pierde la memoria de lo que hizo antes en esa conexión.
- **Mantener una conexión para toda la aplicación:** el punto medio. Conserva esa memoria y limita la cantidad total de conexiones. Es lo que necesita este backend.

Hoy el código solo toma una dirección de un archivo de configuración y no dice cuál de las tres usa. Puede andar en desarrollo y fallar en producción.

**Qué se hace:** elegir la tercera opción para la aplicación, dejar la primera solo para los cambios de estructura, y escribir la decisión en la documentación.

### 3. No hay pruebas automáticas

Las tareas piden comprobaciones concretas: con datos de ejemplo, con palabras acentuadas y entre usuarios distintos. Las tres ramas tienen el script de pruebas todavía sin usar.

**Por qué importa:** sin pruebas, decir «funciona» es una impresión del momento. Varios de los errores de este informe habrían aparecido en la primera prueba. Una prueba es el papel que dice «esto quedó cerrado y sigue cerrado».

**Qué se hace:** una prueba por épica que muestre su condición principal.

### 4. Los permisos están repetidos

Cada parte del código decide por su cuenta quién puede ver qué. Es poner un candado distinto en cada puerta: si uno se olvida, se filtra información de otros usuarios. Además, cuando no hay permiso se responde «prohibido» en vez de «no existe», y eso le avisa a cualquiera que el dato está ahí.

**Qué se hace:** un solo lugar que decida los permisos y todas las partes lo consulten. La épica ML-03 es bloqueante: no se debería avanzar hasta cerrarla.

### 5. Falta lo que los tickets piden como documentación

No están documentadas las contraseñas de los usuarios de prueba, ni cómo se aplican los permisos con ejemplos, ni el formato único de las respuestas. Sin eso, nadie puede verificar la épica: tendría que adivinar.

### 6. Dos ramas hicieron lo mismo de formas distintas

Una rama habla con la base directamente y no tiene el catálogo de modelos. Las otras dos usan la herramienta que el proyecto eligió para la base y sí lo tienen. Al juntar todo van a chocar la forma de conectarse, el ingreso de usuarios y las dependencias.

**Qué se hace:** decidir antes cuál de las dos formas se conserva.

---

## Estado de cada épica

| Épica | Estado | Problema principal |
| --- | --- | --- |
| ML-02 — Base e ingreso | Parcial en las tres | La receta de la base está rota |
| ML-03 — Permisos | Parcial en las tres, bloqueante | No hay un lugar central que decida |
| ML-04 — Catálogo | Parcial en dos, ausente en la otra | No está el campo de búsqueda guardado |
| ML-05 — Búsqueda y fuentes | Parcial en su rama | No hay pruebas de acentos |
| ML-06, 07 y 08 — Pantallas | Sin empezar | No hay ninguna pantalla |
| ML-09 — Casos | Parcial y con errores | Quien crea un caso no queda como dueño |

### ML-02 — Base de datos e ingreso

Hay login, salida y consulta del usuario actual, pero falta definir la conexión, reparar la receta de la base, crear los usuarios de prueba —administrador y uno común— con sus contraseñas documentadas, y proteger las rutas. En la rama de casos se lee la cookie de sesión sin activar la parte que la interpreta, así que las rutas protegidas fallarían siempre.

**Para cerrarla:**

- [ ] Conexión elegida y explicada.
- [ ] Receta que arma la base desde cero y puede deshacerse.
- [ ] Tablas de usuarios y jurisdicciones.
- [ ] Ingreso con cookie segura, salida y consulta del usuario actual.
- [ ] Rutas protegidas.
- [ ] Usuarios de prueba documentados.
- [ ] Prueba de que una base vacía queda lista.

### ML-03 — Permisos · bloqueante

Se puede cambiar la contraseña y un administrador puede crear usuarios, pero no puede darlos de baja. No hay un lugar central que decida quién lee, quién escribe y quién es administrador. La pertenencia a un caso existe pero no se usa y no distingue entre dueño e invitado. Cuando no hay permiso se responde «prohibido» en vez de «no existe». Falta el documento con ejemplos.

**Para cerrarla:**

- [ ] Baja de usuarios por parte del administrador.
- [ ] Un solo lugar que decida los permisos, usado por todas las rutas.
- [ ] Los modelos privados invisibles para quien no debe verlos.
- [ ] Dueño e invitado claramente distintos en los casos.
- [ ] Respuesta «no existe» cuando no hay permiso de lectura.
- [ ] Documentación con ejemplos.
- [ ] Prueba de que un usuario no ve lo ajeno.

### ML-04 — Catálogo de modelos

Parecía terminado con los documentos viejos, pero no lo está. Las categorías guardan el número de la categoría padre como un dato suelto: no hay una relación real ni se evita que una categoría sea su propia padre; solo se limita la cantidad de niveles. Los modelos no tienen un campo donde guardar el texto listo para buscar: se arma de nuevo en cada consulta. Las instrucciones para mejorar las búsquedas están en archivos separados y no hay pruebas con datos de ejemplo.

**Para cerrarla:**

- [ ] Categorías como relación real, sin ciclos.
- [ ] Campo donde guardar el texto de búsqueda.
- [ ] Mejoras de búsqueda creadas por la receta de la base, no a mano.
- [ ] Pruebas con datos de ejemplo.
- [ ] Crear, listar, ver y editar modelos respetando permisos.
- [ ] Listado de categorías y jurisdicciones.
- [ ] Cambio de visibilidad y marca de revisión con fecha y responsable.
- [ ] Respuestas en el formato acordado.

### ML-05 — Búsqueda y fuentes

La búsqueda funciona, pero arma el texto en cada consulta en vez de usar el campo que ML-04 debería guardar. El registro de búsquedas guarda qué se buscó y cuántos resultados salieron, pero no los filtros usados —justo lo que sirve para saber qué necesita la gente—. No hay pruebas con acentos. Los archivos que representan las fuentes existen pero no están dados de alta en la configuración principal: como tener los planos en un cajón y no avisarle al constructor. Un cambio que dice «agregar búsqueda en español» solo tocó líneas en blanco; la búsqueda real ya estaba antes.

**Para cerrarla:**

- [ ] Búsqueda sobre el texto guardado.
- [ ] Orden por relevancia y filtros que se puedan combinar.
- [ ] Registro de búsquedas con los filtros.
- [ ] Pruebas con y sin acentos.
- [ ] Fuentes dadas de alta en la configuración y unidas a los modelos.
- [ ] Crear, editar y borrar fuentes con permisos.
- [ ] Asociar fuentes a modelos y evitar URLs repetidas.
- [ ] Fuentes en el detalle del modelo, sin mostrar las privadas de otros.

### ML-06, ML-07 y ML-08 — Pantallas

No hay pantalla de ingreso, biblioteca de modelos, editor de texto ni descarga en documento editable. Son 26 tareas sin empezar.

Antes de hacerlas hay que resolver un desacuerdo: la tarea pide que el ingreso llame a `/api/auth/login` y el backend responde en `/api/v1/auth/login`. Si cada lado usa uno, el botón no va a funcionar. Hay que elegir una dirección y escribirla en un solo lugar.

**Orden:** elegir la dirección → pantalla de ingreso protegida → listado con búsqueda y filtros → detalle con fuentes → formulario de carga → documento editable con pruebas → estados de carga, error y vacío → que se vea bien en el celular.

### ML-09 — Casos y membresía

Las instrucciones que arman las tablas y el código usan nombres de columna distintos, y el listado pregunta por una tabla que no existe. Al crear un caso no se registra a quien lo creó como dueño: un expediente al que su creador no puede volver a entrar no es privado, es un problema. Tampoco se puede editar, archivar, agregar colaboradores ni impedir que un colaborador agregue a otros. El propio cambio dice «falta testear» y no hay pruebas.

**Para cerrarla:**

- [ ] Tablas y código usando los mismos nombres.
- [ ] Quien crea el caso queda como dueño automáticamente.
- [ ] Crear, consultar, editar y archivar casos.
- [ ] Listado que muestre solo los casos en los que participa.
- [ ] El dueño agrega y quita colaboradores.
- [ ] El backend impide que un colaborador administre miembros.
- [ ] Pruebas de que los casos de unos no se ven desde otros.

---

## Por dónde empezar

1. **ML-02 y ML-03 juntas.** Son la base y ML-03 es bloqueante.
2. **ML-04 y después ML-05**, en la rama que ya las tiene. Empezar por la de casos sería ir para atrás.
3. **ML-09 después de ML-03**, para usar las mismas reglas de permisos.
4. **Las pantallas al final**, y solo después de elegir la dirección de las rutas.

Antes de cerrar el proyecto hay que correr la **ML-12**, la prueba de aislamiento entre usuarios. El plan la marca como bloqueante y hoy no existe.
