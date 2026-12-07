# BE-7 · CSRF y defensa del login

Parte 1 de la tarea [#140](https://github.com/ifonlob/Cuidalia/issues/140) de RF-01. Referencias: [decisiones](../DECISIONES.md) (D5 y D7), [contrato HTTP](RF-01-CONTRATO-HTTP.md) y [mapa de datos](MAPA_DE_DATOS.md).

## Implementado en la Parte 1

- `server/src/utils/csrfToken.js`: generación de 32 bytes en base64url, validación de formato y comparación en tiempo constante.
- `server/src/services/csrfRecovery.js`: recuperación de `{ csrfToken, sessionId }` desde la cookie, admitiendo huella vigente o consumida.
- `GET /api/auth/csrf`: lectura sin bearer, sin rotación, sin ampliación de caducidad y con `Cache-Control: no-store`.
- `server/src/middlewares/requireAllowedOrigin.js`: validación exacta del origen público, incluido el rechazo de ausente, `null`, sufijos parecidos, otro esquema o puerto.
- `server/src/middlewares/requireClientHeader.js`: `X-Cuidalia-Client: web` exacto; no basta con que la cabecera exista.
- `server/src/middlewares/loginRateLimit.js`: 50 solicitudes por IP cada 15 minutos.
- `server/src/services/loginFailures.js` y `server/src/middlewares/loginEmailGuard.js`: 10 fallos por email normalizado cada 15 minutos, con `429` y `Retry-After`.
- `server/src/config/security.js`: `PUBLIC_ORIGIN` y `TRUST_PROXY`.

## Integración de la Parte 2

El plan original de [#140](https://github.com/ifonlob/Cuidalia/issues/140) situaba la Parte 2 después de fusionar #132 (login) y #138 (logout). Se acordó incorporar el cableado en esas mismas PR para que cada endpoint llegue a `develop` con persistencia real y sus protecciones. Este cambio de planificación requiere coordinación con Dani; no se montan rutas con dependencias simuladas. Helmet y CSP quedan fuera de este plan.

### Login

1. Antes de `prepareLogin` de #132, aplicar `createLoginIpRateLimit()` a todas las peticiones de login, seguido de `requireAllowedOrigin(createValidateOrigin(publicOrigin))` y `createRequireClientHeader()`.
2. `prepareLogin` valida el JSON y normaliza el email. Después, `createLoginEmailGuard({ failureLimiter })` comprueba la cuota de fallos de ese email.
3. En el controlador, llamar a `failureLimiter.recordFailure(req.loginFailureKey)` ante `INVALID_CREDENTIALS` y `failureLimiter.reset(req.loginFailureKey)` tras un login correcto.
4. Sustituir la generación inline de `randomBytes(32)` por `generateCsrfToken()`.
5. Mantener el DTO exacto `{ accessToken, csrfToken, sessionId, user }` y la cookie fuera del JSON.

### Logout

La PR #138 completa el cableado de logout en `server/src/app.js`. `createLogoutRouter` recibe el validador creado con `createValidateOrigin(securityConfig.publicOrigin)` y `validateCsrfToken`; reutiliza `requireAllowedOrigin` para proteger la entrada. El servicio consume directamente el objeto plano de `findSessionByRefreshHash` (`current` o `consumed`) y el resultado explícito de `revokeSession`, sin cambiar persistencia ni introducir un adaptador. Véase [BE-5](RF-01-BE-5.md) para el orden de los controles y las pruebas.

## Configuración

| Variable | Valor local | Producción |
|---|---|---|
| `PUBLIC_ORIGIN` | `http://localhost:5173` | Origen público exacto del frontend. Obligatorio. |
| `TRUST_PROXY` | `0` | Número real de proxies delante de Express. No usar `true` a ciegas. |

`loadSecurityConfig()` normaliza el origen y rechaza rutas, query, credenciales o esquemas distintos de HTTP/HTTPS. En producción, la ausencia de `PUBLIC_ORIGIN` impide arrancar.

## Pruebas

- `tests/csrf-token.test.js`: formato, unicidad y comparación segura.
- `tests/csrf-recovery.test.js`: huella vigente/consumida, sesión revocada/caducada, usuario inactivo, resultados inconsistentes y errores de persistencia.
- `tests/csrf.test.js`: HTTP, `no-store`, ausencia de bearer y de `Set-Cookie`, `401`, `503` y `500`.
- `tests/csrf.persistence.test.js`: sesión real con MongoDB aislado.
- `tests/require-allowed-origin.test.js`, `tests/require-client-header.test.js`, `tests/login-rate-limit.test.js`, `tests/login-failures.test.js` y `tests/login-email-guard.test.js`.

La prueba de persistencia y la suite completa necesitan MongoDB en `127.0.0.1:27017`. Sin MongoDB, esas suites fallan por conexión; no se debe interpretar como un fallo de la lógica.

## Fuera de alcance

Modelos, refresh, logout, frontend, Helmet/CSP y despliegue. La Parte 2 conecta login y logout; el endpoint de refresh mantiene su propio orden de controles.
