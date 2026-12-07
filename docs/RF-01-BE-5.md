# BE-5 · Integración del logout

Subtarea [#137](https://github.com/ifonlob/Cuidalia/issues/137) de RF-01. Se mantienen los contratos de [HTTP](RF-01-CONTRATO-HTTP.md) y [persistencia](RF-01-PERSISTENCIA.md).

## Cableado real

La aplicación configurada monta `POST /api/auth/logout` en `server/src/app.js` con `createLogoutRouter`, las operaciones de Pablo y los controles compartidos de Dani. El router conserva la inyección para las pruebas con dobles.

- `createValidateOrigin` y `requireAllowedOrigin` verifican el origen público antes de leer el cuerpo o consultar MongoDB. Zod acepta exclusivamente `{ sessionId }`, con un ObjectId textual válido.
- `isRefreshTokenFormat` y `hashRefreshToken` permiten buscar solo por la huella de la cookie. `findSessionByRefreshHash(hash, { includeCsrf: true })` devuelve `null` u objeto plano con `match: 'current' | 'consumed'`.
- Sin sesión activa identificable se devuelve `204` y se borra la cookie. Una sesión activa distinta devuelve `409 SESSION_MISMATCH` antes de CSRF, sin revocar, borrar la cookie ni devolver datos de sesión.
- Para una sesión activa coincidente, `validateCsrfToken` comprueba el CSRF y `revokeSession(session._id, 'logout')` aplica la revocación condicional. Si devuelve `not_revoked`, se vuelve a leer por la misma huella. Solo se confirma éxito si la escritura se confirma para esa sesión o si la relectura ya no identifica una sesión activa. Si sigue activa y coincide, se devuelve un error; no se repite la escritura automáticamente.
- Solo el `204` borra la cookie con `clearRefreshCookie`. No se requiere access. Todas las respuestas de la ruta son `no-store`.

Los errores pasan saneados al manejador HTTP central. Con MongoDB aislado se observó `MongoNotConnectedError` en ambas operaciones al cerrar la conexión. Esta excepción y `MongoNetworkError` se clasifican como `503 SERVICE_UNAVAILABLE`; un fallo inesperado devuelve `500`. Ninguno borra la cookie ni confirma un cierre.

## Verificación y límites

`server/tests/logout.persistence.test.js` usa la aplicación configurada y MongoDB real para comprobar huellas vigentes y consumidas, revocación que no se sobrescribe, idempotencia, precedencia, rechazo sin mutaciones y desconexión. Las pruebas con dobles conservan escenarios controlados de escritura no aplicada y fallo al releer.

`server/tests/auth-lifecycle.persistence.test.js` verifica login → `/me` → logout contra los endpoints reales para ambos roles. Comprueba que se conserva otra sesión activa del mismo usuario, que un cierre pendiente de A no modifica la cookie ni la sesión de B, que el access aún vigente de una sesión revocada recibe `SESSION_REVOKED` y que una desconexión no produce un falso éxito.

Con MongoDB 8.0.38 aislado pasaron las 421 pruebas del servidor, incluidas 66 específicas de logout y 4 del ciclo conjunto. El linter también pasó. La prueba de desconexión cierra el cliente real y lo vuelve a conectar; no reproduce todos los fallos de red posibles.

Quedan pendientes la comprobación en navegador a través del proxy HTTPS desplegado y las garantías HTTP que requieren BE-4: renovación, reutilización, límite de rotaciones, concurrencia logout/refresh y recuperación automática completa del cliente.
