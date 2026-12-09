# FE-2 · Ciclo de sesión del cliente

Parte de la tarea [#142](https://github.com/ifonlob/Cuidalia/issues/142) de RF-01. Referencias: [decisiones](../DECISIONES.md) (D3 y D4), [contrato HTTP](RF-01-CONTRATO-HTTP.md) y [BE-7](RF-01-BE-7.md).

## Implementado

- `client/src/services/httpClient.js`: instancia Axios bajo `/api`, bearer solo en peticiones protegidas, renovación compartida y un único reintento ante `401 ACCESS_TOKEN_EXPIRED`.
- `client/src/services/authApi.js`: contrato exacto de login, CSRF, refresh, `me` y logout.
- `client/src/features/auth/authManager.js`: máquina de estados de sesión, arranque, login, logout, refresh, generación y mensajes entre pestañas.
- `client/src/features/auth/AuthProvider.jsx`: contexto React con `checking`, `authenticated`, `unauthenticated` y `unavailable`.
- `client/src/features/auth/pendingLogout.js`: indicador de cierre pendiente con **solo** `sessionId`.
- `client/src/features/auth/coordination.js`: Web Locks y BroadcastChannel con detección de capacidades.
- `client/src/main.jsx`: monta `AuthProvider` alrededor de la aplicación.

## Arranque tras recarga

1. `checking`.
2. Bajo el Web Lock `cuidalia-auth`: `GET /api/auth/csrf`.
3. Si hay cierre pendiente con el mismo `sessionId`, se reintenta `POST /api/auth/logout` con ese CSRF antes de renovar.
4. Si el cierre coincide y se confirma, no se refresca; se limpia la sesión.
5. Si el cierre apunta a otra sesión, se descarta solo ese indicador.
6. `POST /api/auth/refresh` con el CSRF recuperado.
7. `GET /api/auth/me` con el access nuevo.
8. `authenticated` o `unauthenticated`.

Un fallo de red, `429` o `503` produce `unavailable`; no se borra la sesión ni se redirige al login por sí solo.

## Renovación

- Solo `401 ACCESS_TOKEN_EXPIRED` inicia la renovación.
- Login, CSRF, refresh y logout están excluidos.
- Varias peticiones concurrentes comparten una sola promesa de refresh por pestaña.
- Cada petición se reintenta como máximo una vez.
- Si otra petición ya cambió el access, se reutiliza sin lanzar otra renovación.
- Una respuesta tardía no se aplica si la generación de sesión cambió.

## Coordinación entre pestañas

- `navigator.locks.request('cuidalia-auth', …)` serializa login, arranque, refresh y logout, incluida la respuesta que puede cambiar la cookie.
- `BroadcastChannel('cuidalia-auth')` notifica `logout`, `logout-start`, `logout-pending` y `account-change`. Nunca transporta access, refresh ni CSRF.
- Si faltan Web Locks o BroadcastChannel, el estado es `unavailable` y **no se renueva automáticamente**.

## Cierre pendiente y carrera refresh/logout

- Al iniciar logout se invalida la generación y se dejan de aceptar respuestas de la sesión anterior.
- Si el logout no se confirma por red, se guarda `{ sessionId }` en `sessionStorage` y se limpian los datos privados en memoria. No se anuncia éxito remoto.
- Un `409 SESSION_MISMATCH` descarta solo el cierre antiguo y vuelve a comprobar la sesión actual.
- Un refresh que termina después del logout no restaura el access: la generación ya cambió.
- `REFRESH_TOKEN_REUSED` y `SESSION_ROTATION_LIMIT_REACHED` limpian la sesión y dejan el código para que la interfaz muestre el mensaje correspondiente.

## Errores tratados

| Situación | Estado |
|---|---|
| `REFRESH_TOKEN_INVALID`, `SESSION_EXPIRED`, `SESSION_REVOKED`, `SESSION_INVALID` | `unauthenticated` |
| `REFRESH_TOKEN_REUSED` | `unauthenticated` + código |
| `SESSION_ROTATION_LIMIT_REACHED` | `unauthenticated` + código |
| `429` / `503` / red | `unavailable`, sin borrar la sesión |
| `403` | No renueva ni cierra automáticamente |
| `409` en logout | Descarta el cierre antiguo y recompone la sesión |

## Privacidad y almacenamiento

- Access, CSRF y `sessionId` viven solo en memoria.
- No se usa `localStorage`, `sessionStorage` ni IndexedDB para credenciales.
- El único dato persistido es `{ sessionId }` del cierre pendiente, que no es una credencial.
- No se decodifica el JWT para conceder permisos; el rol se toma del usuario que devuelve la API.

## Pruebas

- `src/services/httpClient.test.js`: bearer, refresh compartido, un reintento, exclusión de rutas de autenticación, generación y reutilización del access nuevo.
- `src/services/authApi.test.js`: payloads y cabeceras exactas del contrato.
- `src/features/auth/authManager.test.js`: arranque, cierre pendiente, 409, errores de refresh, logout, carrera y coordinación.
- `src/features/auth/AuthProvider.test.jsx`: contexto sin credenciales, `unavailable` y StrictMode.
- `src/features/auth/pendingLogout.test.js`: almacenamiento mínimo y tolerancia a errores.
- `src/features/auth/coordination.test.js`: lock, canal y fallback.
- `src/features/auth/twoTabs.test.js`: dos pestañas con lock compartido, control sin serialización y propagación de logout sin compartir credenciales.

`npm test`, `npm run lint` y `npm run build` pasan en `client/`.

## Pendiente de integración

- Login, logout, `me` y refresh reales: #132, #138, #130 y la tarea de refresh.
- Pantalla de login, navegación y rutas protegidas: FE-1.
- Verificación en navegador HTTPS con dos pestañas y cookie real.
- CI: #101.
