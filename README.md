# Cuidalia Studio

Plataforma web para conectar a familias con cuidadores cualificados de personas dependientes y gestionar el seguimiento diario de la asistencia.

## El problema

Las familias se enfrentan a una notable falta de transparencia, lentitud y desconfianza en la búsqueda de personal para la atención de personas dependientes o mayores. Asimismo, carecen de un canal centralizado para coordinar horarios, turnos e incidencias. Por su parte, los cuidadores profesionales no disponen de una herramienta digital unificada que les permita registrar sus asistencias, planificar sus desplazamientos y mantener informadas a las familias en tiempo real. Cuidalia resuelve esta brecha ofreciendo trazabilidad, geolocalización de servicios y comunicación directa.

## El equipo y sus roles

- Irene Foncubierta: Backend Lead.
- Pablo Reyes: Database Manager.
- Dani Espinosa: Frontend Lead.
- Alejandro Espinosa: QA y Despliegue.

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

- Las pruebas del servidor necesitan MongoDB activo en `127.0.0.1:27017`. La prueba conectada usa la base `cata_test`, separada de `cata`, y cierra la conexión al terminar.
- Las pruebas del cliente no llaman a la API real: simulan `fetch` para comprobar el mensaje de espera, el `200`, el `503`, la API caída y una respuesta inválida.
- Antes del primer despliegue, ejecuta `npm run build` en `client/` como comprobación adicional.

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

- Tablero: [GitHub Projects de Cuidalia](https://github.com/ifonlob/Cuidalia/projects)
- Propuesta: [Fases de propuesta](./docs/propuesta/)
- Contrato: [Contrato de equipo](./docs/CONTRATO.md)
