# BE-5 · Estado e integración del logout

Subtarea [#137](https://github.com/ifonlob/Cuidalia/issues/137) de RF-01. Se mantienen los contratos de [HTTP](RF-01-CONTRATO-HTTP.md) y [persistencia](RF-01-PERSISTENCIA.md). Este documento describe el cableado local, no operaciones de base de datos nuevas.

## Implementado y probado con dobles

`createLogoutRouter` en `server/src/routes/logout.js` permite componer el router bajo `/api/auth`. Requiere cuatro funciones sin valores por defecto permisivos. **No se monta en `app.js`** y no debe montarse hasta conectar y probar las dependencias reales.

1. `validateOrigin(origin)`: función de integración de Dani, asíncrona o síncrona; solo `true` permite continuar. Debe rechazar origen ausente, `null` o no autorizado.
2. `findSessionByRefreshHash(hash, { includeCsrf: true })`: lectura de Pablo por huella vigente o consumida. La forma que consume este módulo es `null` para huella desconocida o `{ session, match }`, donde `match` es `vigente` o `consumida` y `session` incluye `_id`, `expiresAt`, `revokedAt` y `csrfToken`. Habrá que confirmar o adaptar esta representación al conectar BE-1; no se presupone que su API real esté ya implementada.
3. `validateCsrf(presented, expected)`: control de Dani, asíncrono o síncrono; solo `true` permite revocar. Debe rechazar valores ausentes o incorrectos y comparar de forma segura. Solo se llama después de comprobar que la sesión está activa y coincide con el identificador solicitado.
4. `revokeSession(session._id, 'logout')`: operación condicional de Pablo. Este módulo consume `true` como revocación confirmada y `false` como transición no aplicada. Cualquier otro resultado falla sin borrar la cookie. Confirmar o adaptar esta representación cuando BE-1 esté disponible, sin cambiar las garantías atómicas acordadas.

Se valida exclusivamente JSON `{ sessionId }`, con Zod; la búsqueda se hace por la huella SHA-256 del refresh de la cookie, nunca por el identificador solicitado. Los identificadores internos devueltos por persistencia conservan su tipo ObjectId al revocar.

La precedencia es: origen → cuerpo → cookie y lectura → sesión activa → coincidencia de ID → CSRF → revocación. Una cookie ausente o inválida, huella desconocida o sesión no activa produce `204` y borra la cookie. Una sesión activa distinta produce `409 SESSION_MISMATCH` antes de CSRF, sin `Set-Cookie`, revocación ni datos de sesión. CSRF incorrecto produce `403` sin cambios.

Si una revocación no se aplica, se vuelve a leer **por la misma huella**: sesión no activa permite el `204`; sesión activa distinta produce mismatch; sesión que sigue activa y coincide produce un error interno, no un éxito supuesto. No se repiten escrituras automáticamente. Las excepciones de persistencia nunca equivalen a ausencia de sesión. Solo `MongoNetworkError` se clasifica actualmente como indisponibilidad reconocida (`503`); las demás excepciones son `500`, sin exponer ni registrar detalles.

Se reutilizan `hashRefreshToken` y `clearRefreshCookie` de #133. No se requiere ni se verifica un bearer para cerrar la sesión. Todas las respuestas de esta ruta son `no-store`; solo los resultados `204` eliminan la cookie.

## Antes de integrar

- Pablo: conectar las dos operaciones y comprobar sus proyecciones y representaciones de resultados; verificar revocación irreversible, no sobrescritura, expiración y ambos órdenes concurrentes de logout/refresh con MongoDB real aislado.
- Dani: conectar controles reales de origen y CSRF antes de montar la ruta; comprobar origen público detrás del proxy y cabeceras reales.
- Comprobar qué excepciones temporales propagan las operaciones reales sin conexión; no ampliar indiscriminadamente el `503` a cualquier error de Mongoose.
- Verificar en navegador HTTPS el borrado de la cookie con el alcance establecido. Una prueba HTTP con dobles no demuestra atomicidad ni revocación real.

Las pruebas están en `server/tests/logout-*.test.js` y `server/tests/logout.test.js`. La suite completa también necesita MongoDB aislado en `127.0.0.1:27017` para la prueba de salud; esta última no demuestra que BE-5 esté integrado con persistencia real.
