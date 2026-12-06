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
```

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Arranca con `node --watch` y carga `.env` si existe. |
| `npm run lint` | Ejecuta ESLint sobre el proyecto. |
| `npm test` | Ejecuta la suite con Vitest. |

## Endpoint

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

## Estructura

```text
server/
├── src/
│   ├── app.js                 # Configura Express y las rutas, sin abrir puerto
│   ├── server.js              # Valida el entorno, conecta a MongoDB y escucha
│   ├── config/db.js           # Ciclo de vida de Mongoose y comprobación de salud
│   ├── controllers/health.js  # Respuesta de GET /api/health
│   ├── middlewares/           # 404 JSON y manejador central de errores
│   ├── models/                # Modelos User y AuthSession
│   ├── routes/health.js       # Ruta /api/health
│   ├── seeds/                 # Datos ficticios idempotentes
│   ├── services/              # Operaciones de persistencia de usuarios y sesiones
│   └── utils/                 # Normalización, contraseñas, JWT y cookies
├── tests/                     # Pruebas con Vitest y Supertest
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

## Arranque manual

```bash
npm run dev
curl -i http://127.0.0.1:3000/api/health
```

Si falta `MONGODB_URI` o la conexión falla, el servidor muestra un mensaje claro y termina con código `1` sin imprimir la URI.

## Alcance

Este servidor cubre la base del Sprint 1 y la capa de persistencia de RF-01: conexión a MongoDB, salud, 404, errores centralizados, modelos `User` y `AuthSession`, operaciones atómicas de sesión y seed. Los endpoints de autenticación, CORS, Helmet, rate limiting y el resto de funcionalidades se añadirán en issues posteriores. OpenRouteService queda fuera del MVP.
