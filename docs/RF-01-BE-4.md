# BE-4 · Renovación de sesión

Subtarea [#144](https://github.com/ifonlob/Cuidalia/issues/144). Contratos: [HTTP](RF-01-CONTRATO-HTTP.md), [persistencia](RF-01-PERSISTENCIA.md) y [decisiones](DECISIONES.md).

La aplicación configurada monta `POST /api/auth/refresh`. No requiere cuerpo ni bearer. Aplica la cuota IP de 60/min antes de comprobar origen, huella y usuario activo. Solo tras validar CSRF aplica la cuota de 10/min por ID de sesión obtenido de MongoDB. Ambos contadores son independientes de login. `429` incluye `Retry-After`, sin mutación ni cookie; un CSRF incorrecto no consume cuota de sesión.

La operación de persistencia decide atómicamente entre rotación y revocación por límite; no se repite la revocación cuando devuelve `rotation_limited`. Una huella consumida da `REFRESH_TOKEN_REUSED` solo tras confirmar su revocación condicional. Una escritura no aplicada no emite credenciales. El éxito devuelve `{ accessToken }` y una nueva cookie refresh, con el vencimiento absoluto original. El CSRF permanece estable. No se guarda el refresh original, no hay periodo de gracia y un fallo posterior a la escritura no la revierte. Los fallos conocidos de conexión devuelven `503`; otros errores se sanean antes de llegar al manejador central.

## Evidencias

- **457/457** pruebas de servidor; **40/40** dirigidas (controles, servicio HTTP, persistencia y ciclo). MongoDB 8.0.38 aislado en memoria en `127.0.0.1:27017`.
- `server/tests/refresh.persistence.test.js`: 7 casos. Pausas explícitas antes o después de la escritura real de MongoDB demuestran ambos órdenes de logout/refresh, uso concurrente de la misma huella y carreras al llegar a 2.048. Se comprueba el historial completo y que las credenciales tardías de sesiones revocadas no sirven. También se comprueban cuota sin mutación y desconexión real.
- `server/tests/auth-lifecycle.persistence.test.js`: 8 casos en total, 4 nuevos. Login → `/me` → `/csrf` → refresh → `/me` → logout en ambos roles. También se descarta una respuesta de refresh exitosa en el lado de prueba y se inyecta un fallo de firma tras la escritura real: el CSRF se recupera con la huella consumida sin modificar la sesión, y un refresh posterior autorizado confirma la revocación.
- Cliente: **54/54**, lint y build correctos, sin cambiar sus módulos. Se comprobó en Chrome con el cliente real y Vite HTTPS local que se sustituye la cookie sin ampliar `Expires`; dos pestañas renuevan con Web Locks y el cierre se propaga por BroadcastChannel, eliminando la cookie.

La prueba de navegador no utiliza el proxy HTTPS desplegado. Las pruebas de desconexión cierran el cliente real y no reproducen todos los fallos de red. La comprobación de pérdida de respuesta no induce un corte de red: conserva la cookie anterior y descarta la respuesta después de confirmar la escritura.
