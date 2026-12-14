# Lexora

Lexora es una aplicación web para un estudio jurídico. Reúne en un solo lugar:

- **Casos**: cada abogado organiza sus casos, sube los documentos (PDF) y comparte el caso con colaboradores.
- **Biblioteca**: modelos de escritos, fuentes (legislación, jurisprudencia, doctrina) y trámites, para reutilizar el conocimiento del estudio.
- **Asistente con IA**: responde preguntas sobre un modelo usando sus fuentes, y ayuda a completar plantillas con los datos de un caso.

Proyecto integrador del Bootcamp 5.0.

## Funcionalidades

| Área | Qué se puede hacer |
|---|---|
| Acceso | Iniciar y cerrar sesión. Las pantallas internas requieren sesión. |
| Casos | Listar, crear y editar casos. Ver el detalle con el rol del usuario (propietario o colaborador). |
| Documentos | Subir PDF (hasta 10 MB) con barra de progreso y cancelación, descargarlos y eliminarlos según permisos. |
| Miembros | El propietario agrega y quita colaboradores de su caso. |
| Biblioteca | Buscar y filtrar modelos, fuentes y trámites; crear y editar modelos; marcarlos como revisados; descargarlos en DOCX. |
| IA | Asistente sobre un modelo y completado de plantillas de trámites (requiere `GROQ_API_KEY`). |
| Administración | Solo administradores: gestión de usuarios y de categorías. |

## Tecnologías

- **Next.js 16** (App Router) con **React 19** y **TypeScript**. El front y la API viven en el mismo proyecto: la API está en `src/app/api/v1` y la lógica del back en `src/backend`.
- **Tailwind CSS 4** para los estilos.
- **PostgreSQL** (Supabase) con **TypeORM** para las migraciones.
- **Almacenamiento de archivos** local en desarrollo, o Cloudflare R2 en producción.
- **Groq** como proveedor de IA.

## Requisitos

- [Node.js](https://nodejs.org/) 22 o superior (probado con Node 24).
- [pnpm](https://pnpm.io/) 11. Si no lo tenés: `npm install -g pnpm@11.21.0`.
- Una base PostgreSQL. Hay dos opciones, explicadas en el paso 3:
  - un proyecto gratuito de [Supabase](https://supabase.com/), o
  - PostgreSQL local con [Docker](https://www.docker.com/).
- Opcional: una API key de [Groq](https://console.groq.com/) para probar las funciones de IA.

## Instalación

### 1. Clonar e instalar dependencias

```bash
git clone https://github.com/FValentino/lexora-front.git
cd lexora-front
pnpm install
```

### 2. Crear el archivo de entorno

Las variables se leen de `.env.development`, **en la raíz del proyecto**. Hay un ejemplo en `src/backend/.env.example`:

```bash
# PowerShell
Copy-Item src/backend/.env.example .env.development

# macOS / Linux
cp src/backend/.env.example .env.development
```

Después completá `.env.development`:

| Variable | Qué poner |
|---|---|
| `DATABASE_URL` | La conexión a la base (ver paso 3). **Obligatoria.** |
| `DATABASE_SSL` | `true` para Supabase, `false` para PostgreSQL local. |
| `JWT_SECRET` | Un texto largo y aleatorio. **Obligatoria.** Por ejemplo, el resultado de `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. |
| `DEV_ADMIN_PASSWORD` / `DEV_USER_PASSWORD` | Contraseñas para los usuarios de prueba (paso 5). |
| `STORAGE_DRIVER` | Dejá `local`: los archivos se guardan en la carpeta `.local-storage`. |
| `GROQ_API_KEY` | Opcional, no está en el ejemplo. Agregala solo para usar la IA. Sin ella, la IA responde "El asistente todavía no está configurado" y el resto funciona igual. |

El archivo `.env.development` está en `.gitignore`: no se sube al repositorio.

### 3. Preparar la base de datos

Elegí **una** de las dos opciones.

**Opción A: Supabase**

1. Creá un proyecto en Supabase.
2. En el proyecto, tocá **Connect** y copiá la conexión **Session pooler** (puerto `5432`).
3. Pegala en `DATABASE_URL`, reemplazando `[YOUR-PASSWORD]` por la contraseña de la base, y dejá `DATABASE_SSL=true`.

Si al conectar aparece un error de certificado, poné `DATABASE_SSL_REJECT_UNAUTHORIZED=false` (solo en desarrollo).

**Opción B: PostgreSQL local con Docker** (permite cargar datos de demostración, paso 6)

```bash
docker run --name lexora-db -e POSTGRES_PASSWORD=lexora-local -p 5433:5432 -d postgres:17
```

En `.env.development`:

```
DATABASE_URL=postgresql://postgres:lexora-local@localhost:5433/postgres
DATABASE_SSL=false
```

Se usa el puerto **5433** a propósito: los scripts de datos de demostración solo aceptan una base local en ese puerto, para no borrar nunca una base real.

### 4. Crear las tablas

```bash
pnpm migration:run
```

Tiene que terminar con `Migraciones ejecutadas: 9` y la lista de migraciones.

### 5. Crear los usuarios de prueba

```bash
pnpm seed:users
```

Crea dos cuentas, con las contraseñas que pusiste en el paso 2:

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@lexora.com` | `DEV_ADMIN_PASSWORD` |
| Usuario común | `user@lexora.com` | `DEV_USER_PASSWORD` |

Si no definiste esas variables, usa las contraseñas por defecto de [`src/backend/docs/development-users.es.md`](src/backend/docs/development-users.es.md).

### 6. Cargar datos de demostración (opcional, solo opción B)

Carga casos, un modelo, fuentes y un PDF ficticios. **Borra** los casos, documentos, modelos, fuentes y categorías existentes, pero conserva los usuarios.

```bash
# PowerShell
$env:DEMO_DATA_RESET_CONFIRM="true"; pnpm seed:demo-reset

# macOS / Linux
DEMO_DATA_RESET_CONFIRM=true pnpm seed:demo-reset
```

Con Supabase (opción A) este paso no se puede usar: los datos se cargan desde la aplicación.

### 7. Levantar la aplicación

```bash
pnpm dev
```

Abrí **http://localhost:3000/login** e iniciá sesión con alguno de los usuarios del paso 5.

## Cómo probarlo

1. **Casos:** entrá con `user@lexora.com`, creá un caso desde **Casos → Nuevo caso** y abrilo.
2. **Documentos:** en el caso, subí un PDF. Para ver la barra de progreso, en las DevTools del navegador (pestaña **Network**) elegí una velocidad lenta, como **Slow 4G**. Después descargalo y eliminalo.
3. **Miembros:** como propietario, agregá a `admin@lexora.com` como colaborador. Iniciá sesión con esa cuenta: el caso aparece en su lista, pero no puede editarlo ni gestionar miembros.
4. **Biblioteca:** creá un modelo, asociale fuentes, marcalo como revisado y descargalo en DOCX.
5. **Administración:** con `admin@lexora.com`, en el menú aparecen **Usuarios** y **Categorías**.
6. **IA** (con `GROQ_API_KEY`): en el detalle de un modelo, hacele una pregunta al asistente.

## Scripts

| Comando | Qué hace |
|---|---|
| `pnpm dev` | Levanta la aplicación en modo desarrollo en el puerto 3000. |
| `pnpm build` / `pnpm start` | Compila y levanta la versión de producción. |
| `pnpm lint` | Revisa el código con ESLint. |
| `pnpm migration:run` | Aplica las migraciones pendientes. |
| `pnpm migration:revert -- --confirm` | Revierte la última migración. **Borra datos.** |
| `pnpm seed:users` | Crea o actualiza los usuarios de prueba. |
| `pnpm seed:demo-reset` | Recarga los datos de demostración (solo base local en el puerto 5433). |
| `pnpm test:backend` | Tests del back. |
| `pnpm test:ml11` | Tests de casos y documentos. |
| `pnpm test:docx` | Tests de la generación de DOCX. |

## Estructura

```
src/
├── app/
│   ├── (auth)/login        Pantalla de inicio de sesión
│   ├── (app)/              Pantallas internas: casos, biblioteca, documentos, admin
│   └── api/v1/             API REST (route handlers de Next)
├── backend/                Lógica del back: servicios, entidades, migraciones, scripts
├── components/             Componentes de React (ui/ tiene los genéricos)
├── hooks/                  Hooks para consumir la API
├── lib/                    Validaciones, formatos y llamadas a la API
└── types/                  Tipos compartidos
docs/domain docs/           Documentación del proyecto: requisitos, modelo de datos, contrato de API, decisiones
```

## Documentación

- [Requisitos (ERS)](docs/domain%20docs/02_%20Lexora%20-%20ERS.md)
- [Modelo de datos](docs/domain%20docs/04_%20Lexora%20-%20MODELO%20DE%20DATOS.md)
- [Contrato de API (OpenAPI)](docs/domain%20docs/06_%20Lexora%20-%20CONTRATO%20DE%20API.yaml)
- [Plan de pruebas](docs/domain%20docs/07_%20Lexora%20-%20PLAN%20DE%20PRUEBAS.md)
- [Migraciones](src/backend/docs/migrations.es.md) y [permisos](src/backend/docs/authorization.es.md)

## Equipo

- **Valentino Farias**: gestión del proyecto, integración y back/front.
- **Ramiro Benitez**: back/front.
- **Martín Montaño**: back.
- **Valentin Acevedo**: front.