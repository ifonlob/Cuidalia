# RF-01 · Contrato HTTP de autenticación

Fuente de verdad para la integración entre Dani (frontend) e Irene (backend) en [#102](https://github.com/ifonlob/Cuidalia/issues/102). Describe el contrato acordado, no endpoints ya implementados. Los motivos de diseño están en [DECISIONES.md](DECISIONES.md#contrato-http-de-rf-01--102); los datos y las operaciones internas, en el [mapa de datos](MAPA_DE_DATOS.md#modelos-de-rf-01) y el [contrato de persistencia](RF-01-PERSISTENCIA.md).

## Convenciones

- Una instancia Axios usa `/api` en desarrollo y producción; el navegador ve el mismo origen. El cliente no llama directamente a Render desde Vercel.
- JSON con propiedades en inglés y `camelCase`, identificadores como strings, fechas ISO 8601 cuando se expongan y sin envoltorio `success`. Los códigos de error van en inglés y mayúsculas; los mensajes visibles, en español.
- `Cache-Control: no-store` en todas las respuestas de autenticación. No se devuelven documentos Mongoose ni campos privados como contraseñas, hashes, huellas, historial o motivos internos de revocación.
- Cookie `refreshToken`: `HttpOnly`, `Secure` en producción HTTPS, `SameSite=Lax`, `Path=/api/auth`, sin `Domain` y con expiración limitada por `expiresAt`. El backend la emite, rota y borra con el mismo nombre y alcance. No aparece en JSON ni se lee por JavaScript.
- `sessionId` es un identificador de correlación, no una credencial. No basta para acceder a la sesión ni para revocarla.

## Endpoints

`UserPublic` tiene exactamente esta forma, con datos ficticios. El backend sigue siendo la autoridad sobre rol y pertenencia; no toma permisos del estado de React ni de un `companyId` aportado por el cliente.

```json
{
  "id": "507f1f77bcf86cd799439011",
  "name": "María García",
  "email": "maria@cuidalia.example",
  "role": "cuidador",
  "companyId": "507f1f77bcf86cd799439012"
}
```

| Ruta | Petición y controles | Éxito |
| --- | --- | --- |
| `POST /api/auth/login` | JSON `{ email, password }`, `Content-Type: application/json`, `X-Cuidalia-Client: web` y `Origin` público permitido. Solo admite esos dos campos en el cuerpo. | `200` con `{ accessToken, csrfToken, sessionId, user: UserPublic }` y `Set-Cookie`. |
| `GET /api/auth/me` | `Authorization: Bearer <access-token>`. La cookie, aunque el navegador la envíe por su `Path`, no sustituye al bearer. | `200` con `{ user: UserPublic }`. |
| `GET /api/auth/csrf` | Cookie verificable por huella **vigente o consumida** de una sesión activa; no requiere bearer. | `200` con `{ csrfToken, sessionId }`. Es una lectura: no rota, no amplía la caducidad y no revoca. |
| `POST /api/auth/refresh` | Cookie, `Origin` permitido y `X-CSRF-Token`; no requiere cuerpo ni bearer. | `200` con `{ accessToken }` y `Set-Cookie` con el refresh rotado. No cambia el CSRF. |
| `POST /api/auth/logout` | `Origin` permitido y JSON `{ sessionId }` con un identificador válido. Si la cookie identifica esa misma sesión y está activa, requiere `X-CSRF-Token`. No requiere bearer. | `204` sin cuerpo después de revocar o si no identifica ninguna sesión activa que cerrar; borra la cookie en ambos casos. |

`role` solo admite `coordinador` o `cuidador`. Las rutas de negocio se autentican mediante bearer y verifican en el servidor el rol y la pertenencia. Un recurso inexistente y uno ajeno producen el mismo `404`; un `409` por estado se comprueba después de autorizar el recurso, como en [#107](https://github.com/ifonlob/Cuidalia/issues/107).

### Orden de controles de refresh

1. Aplicar el límite por IP, incluida toda petición con cookie ausente o desconocida. Identificar IP según los proxies reales y su configuración de confianza.
2. Comprobar `Origin`, validar la cookie y localizar la sesión por huella vigente o consumida. Comprobar que la sesión sigue activa y que el usuario puede acceder.
3. Validar `X-CSRF-Token` de esa sesión. Solo entonces contar la petición para el límite por sesión, usando el identificador de la sesión, no la huella.
4. Si la huella se consumió, aplicar la revocación por reutilización. Si es la vigente y ya hubo 2.048 rotaciones exitosas, aplicar la revocación por límite. En los demás casos realizar la rotación condicional atómica. No emitir credenciales sin confirmar la escritura; si la condición falla, reclasificar el resultado según persistencia.

Umbrales iniciales configurables de refresh: **60 peticiones por IP por minuto** y **10 por sesión por minuto**. Al superar cualquiera de ellos se devuelve `429` con `Retry-After`, sin rotar ni revocar. La cuota de sesión no se consume con CSRF inválido. Puede retrasarse la detección de reutilización hasta otra petición autorizada que supere ambos controles. El máximo de rotaciones es distinto: el siguiente intento válido con huella vigente después de 2.048 rotaciones devuelve `401 SESSION_ROTATION_LIMIT_REACHED` al confirmar la revocación, sin emitir access ni refresh ni recortar el historial. No amplía el límite absoluto de siete días; el access vence como máximo a los 15 minutos o cuando vence la sesión, lo que ocurra primero.

Para login se mantienen los controles independientes de [D7](DECISIONES.md#d7-limitación-de-intentos-de-login): 10 fallos por email normalizado y 50 solicitudes por IP en 15 minutos, con `Retry-After` ante `429`.

### Logout de una sesión concreta

Validar origen y cuerpo antes de buscar la sesión. La búsqueda se hace **exclusivamente por la cookie**, no por el `sessionId` recibido; admite una huella vigente o consumida. Si la cookie no identifica una sesión activa, se aplica el `204` idempotente. Si identifica una sesión activa diferente, devolver `409 SESSION_MISMATCH` **antes de validar CSRF**: no revocar ninguna sesión, no enviar `Set-Cookie` y no devolver datos de la sesión identificada. Solo si los identificadores coinciden se exige el CSRF de esa sesión; si falla, `403` sin cambios ni `Set-Cookie`. Con los controles válidos, el backend revoca la sesión y borra la cookie. No se necesita un access vigente.

El `409` no confirma que la sesión original haya sido revocada. Si el fallo de red impide confirmar el logout, el cliente limpia los datos privados locales sin anunciar éxito remoto y conserva solo un indicador de cierre pendiente asociado al `sessionId`, nunca credenciales persistidas. Antes de un refresh de arranque, compara el `sessionId` recuperado con el pendiente: si coincide, reintenta el cierre con ese CSRF; si es distinto, descarta el pendiente y comprueba la sesión actual. Si un reintento recibe `SESSION_MISMATCH`, descarta solo el cierre anterior y vuelve a comprobar la autenticación por el flujo coordinado. Nunca reintenta el cierre cambiándole el identificador por el de otra sesión.

## Errores de la API

Formato general de Cuidalia, excepto [`GET /api/health`](../server/README.md#endpoint), que mantiene su formato propio:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Revisa los datos introducidos.",
    "details": [{ "field": "email", "message": "Introduce un email válido." }]
  }
}
```

`details` es opcional, para validación; nunca incluye valores sensibles, trazas ni datos internos. El cliente usa `error.code`, no compara textos.

| HTTP | `error.code` | Significado y tratamiento |
| --- | --- | --- |
| `400` | `VALIDATION_ERROR` | Entrada incorrecta; si procede, mostrar errores por campo. |
| `401` | `INVALID_CREDENTIALS` | Mismo error de login para cuenta inexistente, contraseña incorrecta y cuenta inactiva. |
| `401` | `ACCESS_TOKEN_MISSING` | Falta bearer. No iniciar refresh automático. |
| `401` | `ACCESS_TOKEN_INVALID` | Bearer mal formado, firma, algoritmo o claims inválidos. No consultar con sus claims ni renovar automáticamente. |
| `401` | `SESSION_INVALID` | Con JWT verificado: sesión inexistente, titular que no coincide o usuario inexistente o inactivo, según la precedencia indicada abajo. Limpiar identidad sin exponer cuál de las causas ocurrió. |
| `401` | `SESSION_EXPIRED` / `SESSION_REVOKED` | Sesión verificable caducada o revocada. Limpiar identidad y volver al login. |
| `401` | `ACCESS_TOKEN_EXPIRED` | Access caducado pero sesión y usuario válidos. Es el único código que permite iniciar el refresh automático. |
| `401` | `REFRESH_TOKEN_INVALID` | Cookie ausente o inválida, huella desconocida o huérfana, o usuario no activo en refresh. Finalizar la recuperación sin mutar una sesión ajena. |
| `401` | `REFRESH_TOKEN_REUSED` | Reutilización confirmada que revocó la sesión. Limpiar estado, volver al login y mostrar que no se pudo recuperar la sesión. |
| `401` | `SESSION_ROTATION_LIMIT_REACHED` | Revocación confirmada en ese intento por máximo de rotaciones. «Tu sesión ha finalizado. Vuelve a iniciar sesión.» |
| `403` | `INSUFFICIENT_ROLE` / `CSRF_INVALID` / `ORIGIN_NOT_ALLOWED` / `CLIENT_HEADER_REQUIRED` | Rol no permitido, CSRF ausente o incorrecto, origen rechazado, o cabecera obligatoria ausente o incorrecta. No iniciar refresh ni logout automático por un `403`. |
| `404` | `RESOURCE_NOT_FOUND` | Recurso inexistente o fuera del ámbito; misma respuesta. |
| `409` | `RESOURCE_STATE_CONFLICT` | Operación incompatible con el estado de un recurso autorizado. |
| `409` | `SESSION_MISMATCH` | El logout apuntaba a otra sesión. No es confirmación de revocación; no revela IDs. |
| `429` | `RATE_LIMIT_EXCEEDED` | Límite temporal; respetar `Retry-After`, sin reintentos inmediatos. |
| `500` / `503` | `INTERNAL_ERROR` / `SERVICE_UNAVAILABLE` | Error inesperado o dependencia temporalmente indisponible; nunca tratar la indisponibilidad como sesión inválida. |

**Precedencia bearer (BE-3):** comprobar presencia, formato, algoritmo, firma y tipos/valores obligatorios de claims antes de usar `sid` o `sub`. El vencimiento efectivo de `exp` se evalúa al final, no se acepta un `exp` ausente o inválido. Con JWT verificado: comprobar existencia y titular de la sesión; si coinciden, comprobar en orden caducidad de sesión, revocación, existencia/actividad del usuario y caducidad del access. Si ambos plazos han vencido y el documento sigue presente con titular correcto, devolver `SESSION_EXPIRED`. Un fallo de base de datos se trata como fallo de infraestructura, no como ausencia de sesión. Rechazar antes de ejecutar la operación de negocio, para que el único reintento autorizado no repita efectos.

## Cliente y coordinación

- Dani mantiene una fuente de verdad en `AuthContext`, compartida con Axios: identidad y access/CSRF solo en memoria; estados `checking`, `authenticated`, `unauthenticated` y `unavailable`. No se decodifica el JWT para fijar permisos. Irene mantiene las validaciones, JWT, autorización, endpoints y su traducción de resultados a HTTP.
- Arranque: `checking` → `GET /auth/csrf` → comprobar si hay un logout pendiente → cuando corresponda `POST /auth/refresh` → `GET /auth/me`. Una indisponibilidad permite volver a comprobar la sesión; no obliga a iniciar sesión de nuevo. No redirigir antes de resolver `checking`.
- Axios añade bearer solo cuando toca. Ante `401 ACCESS_TOKEN_EXPIRED` en una petición protegida, una única renovación compartida por pestaña y como máximo un reintento; reutilizar el nuevo access de la misma sesión si ya fue renovado. Excluir login, CSRF, refresh y logout de la renovación automática. Ante cambio de cuenta o inicio de logout, invalidar la generación de las peticiones pendientes: no restauran estado ni se reintentan con credenciales de otra cuenta.
- Usar **Web Locks** en el mismo origen para serializar login, recuperación con CSRF/refresh y logout entre pestañas; el bloqueo cubre el flujo y la respuesta que puede cambiar la cookie. Usar **BroadcastChannel** para notificar logout o cambio de cuenta sin compartir credenciales. Ignorar respuestas en JS no impide que el navegador procese `Set-Cookie`; la serialización y el control de `sessionId` son necesarios. Si faltan capacidades requeridas, mostrar incompatibilidad y documentarla; no iniciar renovaciones sin coordinación ni introducir bloqueos alternativos en el MVP.

## Pruebas de aceptación previstas

| Escenario | Comprobación |
| --- | --- |
| Login de ambos roles, errores y datos públicos | DTO exacto incluido `sessionId` separado; cookie fuera del JSON; `no-store`; credenciales incorrectas o cuenta inactiva indistinguibles; validación y límites de login. |
| BE-3 y permisos | `me` exige bearer y devuelve el usuario acordado; firma inválida no consulta MongoDB; precedencia entre expiración, revocación y comprobación del titular; fallo de BD sin `401`. Probar `403` por rol y `404` idéntico por recurso inexistente o ajeno en las rutas aplicables. |
| Arranque y pérdida de respuesta de refresh | Con huella vigente se recupera sesión sin persistir credenciales. Con una huella consumida y sesión activa, el `GET /csrf` devuelve el mismo CSRF y `sessionId` sin mutar; el `POST` válido confirma reutilización y revoca. Huella desconocida o huérfana no altera ninguna sesión. |
| Orden y límites de refresh | Límite por IP antes de buscar sesión, incluso con cookie consumida. CSRF ausente, erróneo o de otra sesión no consume su cuota ni cambia estado. `429` temporal con `Retry-After`, sin rotar ni revocar; una petición válida posterior al límite temporal detecta reutilización. Rotación n.º 2.048 permitida; la siguiente válida revoca sin credenciales; probar concurrencia y caducidad absoluta. |
| Logout | Origen o cuerpo inválidos se rechazan antes del acceso a la sesión. ID distinto con cookie de otra sesión activa: `409 SESSION_MISMATCH` sin validar su CSRF, revocar, borrar cookie ni exponer datos. ID coincidente con CSRF inválido → `403` sin cambios; con CSRF válido → revocación y `204`. Probar access caducado, logout repetido y ambos órdenes de logout/refresh. |
| Logout pendiente y pestañas | Misma sesión tras recarga: reintentar cierre antes de refresh. Distinta: conservar la sesión nueva y descartar solo el pendiente antiguo. `SESSION_MISMATCH` durante el reintento no dispara otro logout. Varias peticiones caducadas comparten renovación y solo reintentan una vez; respuesta tardía no restaura estado ni usa otra cuenta. Sin capacidades requeridas no se renueva sin coordinación. |
| Navegador real en HTTPS | Verificar `/api` bajo el mismo origen y conservación de cabeceras a través del proxy, atributos/emisión/rotación/eliminación de la cookie, login, recarga, CSRF, refresh, logout y coordinación entre pestañas. Supertest no sustituye esta comprobación. |
