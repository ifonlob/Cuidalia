# Cuidalia Studio

CUIDALIA es una aplicación web para ayudar a empresas de servicios de ayuda a domicilio a coordinar bajas y sustituciones. El MVP se dirige a coordinación y cuidadores y se desarrolla con datos ficticios.

## El problema

Cuando se produce una baja, coordinación necesita saber qué servicios quedan afectados, quién puede cubrirlos y si la sustitución se ha confirmado. El recorrido previsto permite consultar los turnos, localizar un servicio afectado, elegir un cuidador disponible sin conflicto horario, asignarle la sustitución y comprobar que la acepta.

El portal familiar, el fichaje, los mapas, el chat y las notificaciones quedan para futuras versiones. Véanse los [objetivos y el alcance](docs/propuesta/03-objetivos-y-alcance.md) y los [requisitos RF-01 a RF-05](docs/propuesta/02-viabilidad-tecnica.md#requisitos-del-mvp).

## El equipo y sus roles

| Integrante | Reparto inicial (sprints 1–2) | Sprint 3 |
|---|---|---|
| Irene Foncubierta | Backend | Frontend |
| Daniel Espinosa | Frontend | Backend |
| Pablo Reyes | Base de datos | QA |
| Alejandro Espinosa | QA e integración | Base de datos |

El [plan de nueve sprints](docs/PLANIFICACION_SPRINTS.md#3-rotación-y-equilibrio-de-horas) recoge el reparto de las siguientes iteraciones.

## Estado para el corte del 16 de diciembre de 2026

El avance integrado de Sprint 3 está en [`develop`](https://github.com/ifonlob/Cuidalia/tree/develop), revisado en [`590ff4c`](https://github.com/ifonlob/Cuidalia/tree/590ff4cdf76e62a0ba8d4bd04d8f1b9194cd9d5c). `main` es la rama estable y aún no incluye ese avance. La [PR #181](https://github.com/ifonlob/Cuidalia/pull/181) sigue abierta: su evidencia corresponde a su propia rama.

| Para consultar | Evidencia |
|---|---|
| Definición y alcance | [Propuesta consolidada](docs/propuesta/PROPUESTA.md) · [Objetivos y alcance](docs/propuesta/03-objetivos-y-alcance.md) |
| Planificación y backlog | [Calendario de nueve sprints](docs/PLANIFICACION_SPRINTS.md#2-calendario-general) · [Issues](https://github.com/ifonlob/Cuidalia/issues) · [Tablero](https://github.com/users/ifonlob/projects/6) |
| Seguimiento y aceptación | [RF-01: acceso y QA pendientes](docs/RF-01-QA-1.md#pendiente-y-límites) · [RF-02: subtareas, verificaciones y bloqueos](docs/PLANIFICACION_SPRINTS.md#seguimiento-de-rf-02-para-el-corte) |
| Decisiones, recursos y costes | [Registro de decisiones](docs/DECISIONES.md) · [Recursos y permisos](docs/propuesta/04-recursos.md#recursos-y-permisos-para-el-corte) · [Presupuesto](docs/presupuesto.md) |
| Validación y trabajo en equipo | [Protocolo de usabilidad](docs/propuesta/03-objetivos-y-alcance.md#protocolo-de-medición-propuesto-para-sprint-8) · [Revisión de PR](docs/CONTRATO.md#flujo-de-pull-requests-pr) · Aportaciones enlazadas abajo |

**Resultados disponibles.** RF-01 tiene API y gestión de sesiones integradas; desde la entrada normal todavía falta el login y la navegación por rol. En Cuadrantes están integradas la persistencia, la API protegida, la tabla y la selección semanal; la pantalla de `develop` aún usa datos de ejemplo. La conexión real, sus estados y el reintento se verificaron con un montaje aislado en la PR #181. Quedan la integración del PR, el acceso desde la aplicación y el QA independiente. El recorrido completo de sustitución y las mediciones de usabilidad se harán después de integrar RF-03 a RF-05. Las comprobaciones publicadas son locales; la automatización sigue en [#101](https://github.com/ifonlob/Cuidalia/issues/101).

| Integrante | Aportación, comprobación y siguiente paso |
|---|---|
| Irene | Tabla y filtros ([#177](https://github.com/ifonlob/Cuidalia/pull/177), [#179](https://github.com/ifonlob/Cuidalia/pull/179)); propuso el identificador de cuidador y comprobó la conexión real en [#181](https://github.com/ifonlob/Cuidalia/pull/181). Pendiente: revisión e integración de [#164](https://github.com/ifonlob/Cuidalia/issues/164). Daniel es el referente de revisión del contrato HTTP y Pablo del QA independiente. |
| Daniel | Contrato y validación ([#173](https://github.com/ifonlob/Cuidalia/pull/173), [#174](https://github.com/ifonlob/Cuidalia/pull/174)), endpoint y pruebas HTTP ([#175](https://github.com/ifonlob/Cuidalia/pull/175), [#176](https://github.com/ifonlob/Cuidalia/pull/176)). Pendiente: documentar la aceptación de estas subtareas con sus revisores. |
| Pablo | Modelos, índices y operaciones de usuarios y sesiones ([#139](https://github.com/ifonlob/Cuidalia/pull/139)). Pendiente en Sprint 3: matriz y QA independiente de Cuadrantes, desde [#165](https://github.com/ifonlob/Cuidalia/issues/165) hasta [#168](https://github.com/ifonlob/Cuidalia/issues/168). |
| Alejandro | QA automatizado de autenticación ([#147](https://github.com/ifonlob/Cuidalia/pull/147)) y diseño, consultas y datos ficticios de visitas ([#170](https://github.com/ifonlob/Cuidalia/pull/170), [#171](https://github.com/ifonlob/Cuidalia/pull/171), [#172](https://github.com/ifonlob/Cuidalia/pull/172)). Pendiente: apoyar la matriz de datos y retomar QA-1 en navegador cuando estén disponibles la interfaz y el entorno HTTPS. |

## Stack

- Frontend: React 19, Vite 8 y Tailwind CSS 4.
- Backend: Node.js 24, Express 5 y Mongoose 9.
- Base de datos: MongoDB.
- Calidad y pruebas: Vitest, Testing Library, Supertest y ESLint.

OpenRouteService figura en la propuesta, pero queda fuera del MVP y no se instala en esta base del proyecto.

## Requisitos

- Node.js 24 (`node --version`).
- npm 11 (`npm --version`).
- Git.
- MongoDB local escuchando en `127.0.0.1:27017`.
- Opcional: `mongosh` para comprobar la conexión a MongoDB.

## Estructura

```text
Cuidalia/
├── client/   # React + Vite + Tailwind (proyecto npm independiente)
├── server/   # Express + Mongoose (proyecto npm independiente)
├── docs/     # Propuesta, contrato y decisiones
└── README.md
```

`client/` y `server/` tienen su propio `package.json` y `package-lock.json`. No hay scripts npm en la raíz: cada comando se ejecuta desde la carpeta de su proyecto.

## Puesta en marcha desde cero

### 1. Clonar el repositorio

```bash
git clone https://github.com/ifonlob/Cuidalia.git
cd Cuidalia
```

### 2. Arrancar MongoDB

MongoDB debe estar en marcha antes de iniciar el servidor. Con `mongosh` instalado, comprueba la conexión:

```bash
mongosh --eval "db.runCommand({ ping: 1 })"
```

La respuesta esperada contiene `{ ok: 1 }`.

### 3. Instalar y arrancar el servidor

```bash
cd server
npm ci
```

Copia el archivo de variables de entorno de ejemplo:

```powershell
# Windows PowerShell
Copy-Item .env.example .env
```

```bash
# macOS / Linux
cp .env.example .env
```

Arranca el servidor:

```bash
npm run dev
```

La salida esperada es `Servidor escuchando en el puerto 3000.`

Si `MONGODB_URI` falta o MongoDB no está disponible al arrancar, el proceso muestra un mensaje claro y termina con código `1`; no se queda escuchando con la base de datos caída.

En otra terminal, comprueba la API y una ruta inexistente:

```bash
curl -i http://127.0.0.1:3000/api/health
curl -i http://127.0.0.1:3000/api/no-existe
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{ "status": "ok", "db": "up" }
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{ "status": "error", "message": "Not found" }
```

### 4. Instalar y arrancar el cliente

En otra terminal:

```bash
cd client
npm ci
npm run dev
```

Abre `http://localhost:5173`. El cliente consulta `GET /api/health` y Vite reenvía las peticiones que empiezan por `/api` a `http://127.0.0.1:3000`, así que no hace falta configurar CORS en desarrollo. En Windows, Vite escucha en `localhost` (IPv6 `::1`) por defecto, así que usa `http://localhost:5173` y no `http://127.0.0.1:5173`.

## Variables de entorno

`server/.env` no se versiona. `.env.example` contiene valores ficticios locales:

| Variable | Valor de ejemplo | Uso |
|---|---|---|
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/cata` | Conexión de desarrollo con MongoDB local. |
| `PORT` | `3000` | Puerto del servidor; si se omite, usa `3000`. |

No guardes credenciales reales, cadenas de conexión con contraseña ni secretos en el repositorio, en issues, en PR ni en registros.

## Scripts

### `server/`

| Comando | Qué hace |
|---|---|
| `npm run dev` | Arranca Express con `node --watch` y carga `.env` si existe. |
| `npm test` | Ejecuta la suite con Vitest. Necesita MongoDB local. |
| `npm run lint` | Ejecuta ESLint. |

### `client/`

| Comando | Qué hace |
|---|---|
| `npm run dev` | Arranca Vite en `http://localhost:5173`. |
| `npm run build` | Genera la versión de producción en `dist/`. |
| `npm run preview` | Sirve localmente la versión de producción. |
| `npm test` | Ejecuta la suite con Vitest y Testing Library. |
| `npm run lint` | Ejecuta ESLint. |

## Pruebas y linter

Ejecuta cada comando desde su proyecto:

```bash
cd server
npm test
npm run lint
```

```bash
cd client
npm test
npm run lint
```

- Para ejecutar la suite completa del servidor, usa MongoDB local en `127.0.0.1:27017`. La prueba de salud conectada usa `cata_test`, separada de `cata`; las suites de persistencia preparan y eliminan bases de prueba aisladas con el prefijo `cuidalia_test_136_`.
- La suite del cliente usa dobles de red y datos de prueba para comprobar la portada, el ciclo de sesión y los componentes de Cuadrantes. Las pruebas manuales contra la API se registran aparte.
- Antes del primer despliegue, ejecuta `npm run build` en `client/` como comprobación adicional.

## Integración continua

El workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) se ejecuta en los Pull Requests dirigidos a `develop`. Usa Node.js 24 y `npm ci` con los lockfiles versionados de cada proyecto, con permisos de solo lectura y sin secretos.

| Job | Carpeta | Comprobaciones |
|---|---|---|
| `client` | `client/` | `npm ci`, `npm run lint`, `npm test`, `npm run build` |
| `server` | `server/` | `npm ci`, `npm run lint`, `npm test` con un MongoDB `mongo:8` efímero del propio job |

Cada paso se ejecuta con su nombre visible: si falla la instalación, el lint, las pruebas o el build, el job se detiene y el check queda en rojo.

## Estados de la portada

La portada siempre muestra un mensaje, nunca queda en blanco:

| Situación | Respuesta de `/api/health` | Mensaje en pantalla |
|---|---|---|
| Servidor y MongoDB activos | `200` con `{"status":"ok","db":"up"}` | `La API responde y MongoDB también.` |
| Servidor activo y MongoDB detenido | `503` con `{"status":"error","db":"down"}` | `La API responde, pero MongoDB no está disponible.` |
| Servidor detenido con Vite activo | `5xx` devuelto por el proxy de Vite (con Vite 8 se observa `502 Bad Gateway`) | `No se ha podido consultar la API.` |

Mientras la petición está en curso se muestra `Consultando la API…`.

### Comprobar el `503`

Con el servidor y el cliente en marcha, detén MongoDB y recarga la portada:

```powershell
# Windows (PowerShell como administrador; el nombre del servicio puede variar)
Stop-Service MongoDB
```

```bash
# macOS
brew services stop mongodb-community
```

```bash
# Linux
sudo systemctl stop mongod
```

La portada debe mostrar `La API responde, pero MongoDB no está disponible.` y la pestaña Red debe registrar un `503`. Vuelve a arrancar MongoDB y recarga para recuperar el `200`.

### Comprobar el error del proxy (`5xx`)

Con Vite en marcha y el servidor detenido, recarga la portada. La petición a `/api/health` la responde el proxy de Vite con un error `5xx` (con Vite 8 se observa `502 Bad Gateway`), no con un error de conexión del navegador. La portada debe mostrar `No se ha podido consultar la API.` y la pestaña Red debe registrar ese `5xx`.

## Problemas frecuentes

- **`EADDRINUSE` en el puerto 3000 o 5173:** hay otro proceso usando el puerto. Ciérralo o detén el servidor que ya está en marcha.
- **`http://127.0.0.1:5173` no responde:** Vite escucha en `localhost`; abre `http://localhost:5173`.
- **El servidor termina al arrancar:** MongoDB no está disponible o `MONGODB_URI` no está definida. Arranca MongoDB, revisa `server/.env` y vuelve a intentarlo.
- **La portada muestra `No se ha podido consultar la API.`:** comprueba que el servidor está en marcha en el puerto 3000 y que la terminal de Vite sigue activa.
- **Una ruta inexistente devuelve `404` en JSON:** es el comportamiento esperado; todas las respuestas de error de la API son JSON.

## Enlaces

- Tablero: [GitHub Projects de Cuidalia](https://github.com/users/ifonlob/projects/6)
- Propuesta: [Fases de propuesta](./docs/propuesta/)
- Contrato: [Contrato de equipo](./docs/CONTRATO.md)
