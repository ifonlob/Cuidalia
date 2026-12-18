# Cuidalia · Servidor (Node + Express)

API REST de CUIDALIA construida con Node.js 24, Express y Mongoose.

## Requisitos

- Node.js 24.
- MongoDB local en `mongodb://127.0.0.1:27017` para desarrollo y pruebas.

## Instalación

```bash
cd server
npm ci
cp .env.example .env
```

`npm ci` instala exactamente las versiones de `package-lock.json`. Si actualizas dependencias, usa `npm install` y revisa el lockfile.

`server/.env` no se versiona. `.env.example` contiene valores ficticios locales:

```dotenv
MONGODB_URI=mongodb://127.0.0.1:27017/cata
PORT=3000
JWT_SECRET=
PUBLIC_ORIGIN=http://localhost:5173
TRUST_PROXY=0
```

| Variable | Uso |
|---|---|
| `MONGODB_URI` | Conexión de desarrollo con MongoDB local. |
| `PORT` | Puerto del servidor; si se omite, usa `3000`. |
| `JWT_SECRET` | Secreto Base64 de al menos 32 bytes. Se genera con `openssl rand -base64 32`. |
| `PUBLIC_ORIGIN` | Origen público exacto del frontend, sin ruta ni barra final. En desarrollo, `http://localhost:5173`; en producción es obligatorio. |
| `TRUST_PROXY` | Número de proxies de confianza delante de Express. `0` en local; debe coincidir con el proxy real en producción. |

No guardes credenciales reales ni cadenas de conexión con contraseña en el repositorio.

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Arranca con `node --watch` y carga `.env` si existe. |
| `npm run lint` | Ejecuta ESLint sobre el proyecto. |
| `npm test` | Ejecuta la suite con Vitest. |

## Endpoints

### `GET /api/health`

Comprueba la conexión real con MongoDB mediante `ping: 1`.

```http
200 OK
Content-Type: application/json

{ "status": "ok", "db": "up" }
```

```http
503 Service Unavailable
Content-Type: application/json

{ "status": "error", "db": "down" }
```

El endpoint es público y solo informa del estado de la base de datos; no expone datos de negocio.

### `GET /api/auth/csrf`

Recupera el CSRF y el `sessionId` de una sesión activa a partir de la cookie `refreshToken`. Acepta una huella vigente o consumida, no requiere bearer, no rota credenciales, no amplía la caducidad y no revoca la sesión.

```http
200 OK
Cache-Control: no-store
Content-Type: application/json

{ "csrfToken": "<token>", "sessionId": "<id>" }
```

```http
401 Unauthorized
Cache-Control: no-store
Content-Type: application/json

{ "error": { "code": "REFRESH_TOKEN_INVALID", "message": "No se pudo recuperar la sesión." } }
```

Si MongoDB no está disponible, responde `503 SERVICE_UNAVAILABLE`. La cookie debe tener `Path=/api/auth`, que es el alcance configurado para `refreshToken`.

## Estructura

```text
server/
├── src/
│   ├── app.js                    # Configura Express y las rutas, sin abrir puerto
│   ├── server.js                 # Valida entorno, configura trust proxy, conecta y escucha
│   ├── config/db.js              # Ciclo de vida de Mongoose y comprobación de salud
│   ├── config/jwt.js             # Política y secreto del access token
│   ├── config/security.js        # Origen público y trust proxy
│   ├── controllers/              # health y recuperación de CSRF
│   ├── middlewares/              # 404, errores, origen, cabecera de cliente y límites
│   ├── models/                   # User, AuthSession, AssistedPerson y Visit
│   ├── routes/                   # health y /api/auth/csrf
│   ├── seeds/                    # Datos ficticios idempotentes
│   ├── services/                 # Persistencia, recuperación de CSRF y fallos de login
│   └── utils/                    # CSRF, refresh, JWT, cookies, contraseñas y límites
├── tests/                        # Pruebas con Vitest y Supertest
├── eslint.config.js
├── .env.example
├── package.json
└── package-lock.json
```

## Pruebas

```bash
npm test
```

`npm test` necesita MongoDB local activo en `127.0.0.1:27017`. La prueba conectada usa la base `cata_test`, separada de `cata`, y cierra la conexión al terminar. La prueba desconectada comprueba el `503` sin abrir conexión.

Las pruebas de persistencia usan bases aisladas con prefijo `cuidalia_test_136_` y las eliminan al terminar. La URI base se puede cambiar con `MONGODB_TEST_URI` (por defecto `mongodb://127.0.0.1:27017`); la suite nunca usa `MONGODB_URI`.

## Seed de demostración

```bash
cd server
node --env-file-if-exists=.env src/seeds/run.js
```

Crea, solo si no existen, un coordinador activo, dos cuidadores activos de la misma empresa y un usuario inactivo, con datos y credenciales ficticias definidas en `src/seeds/demoUsers.js`. Es idempotente: repetirlo no duplica usuarios ni sobrescribe cuentas existentes. No se añade un script npm para no modificar `package.json` en esta issue.

El mismo comando siembra los cuadrantes ficticios de `src/seeds/quadrants.js`: personas atendidas y visitas de la empresa demo con la semana del 7 al 13 de diciembre de 2026 en `Europe/Madrid` (guardadas como instantes UTC), incluidos casos límite del periodo, más una segunda empresa ficticia solo para comprobar el aislamiento. Repetirlo tampoco duplica personas ni visitas. Ejecuta el seed únicamente contra una base local de demostración o de pruebas, nunca contra una compartida o de producción.

El mismo comando siembra además, desde `src/seeds/absences.js`, el ejemplo B1 de bajas de RF-03 (14 de enero de 2027, 09:00–12:00 Europe/Madrid): la baja de Ana Demo en la empresa demo con sus visitas V1 (afectada), V2a y V3 (adyacentes, no afectadas), y la copia de la baja en la segunda empresa para Carmen Segunda. Repetirlo conserva los mismos identificadores sin duplicar nada; la suite `tests/seed-absences.test.js` lo verifica contra una base aislada y comprueba que la consulta de afectados devuelve solo V1. Para limpiar el paquete, elimina únicamente la base aislada que hayas creado para ello (p. ej. la de prefijo `cuidalia_test_136_` que usa la suite, que ya se borra al terminar); nunca ejecutes la limpieza contra una base compartida o de producción.

## Arranque manual

```bash
npm run dev
curl -i http://127.0.0.1:3000/api/health
```

Si falta `MONGODB_URI`, `JWT_SECRET` o `PUBLIC_ORIGIN` en producción, o la conexión falla, el servidor muestra un mensaje claro y termina con código `1` sin imprimir secretos.

## Alcance

Este servidor cubre la base del Sprint 1, la capa de persistencia de RF-01 y la primera parte de BE-7: conexión a MongoDB, salud, 404, errores centralizados, modelos `User`, `AuthSession`, `AssistedPerson` y `Visit`, operaciones atómicas de sesión, seed, recuperación de CSRF y utilidades de origen, cabecera de cliente y límites de login.

El login y el logout siguen en los borradores #132 y #138; su conexión con estas defensas es la Parte 2 de #140. Helmet/CSP, refresh y el resto de funcionalidades se añadirán en tareas posteriores. OpenRouteService queda fuera del MVP.
