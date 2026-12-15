# RF-02 · QA de API y permisos (#166)

Informe de ejecución independiente de los bloques A–D y F de [RF-02-PLAN-DE-PRUEBAS.md](RF-02-PLAN-DE-PRUEBAS.md) para [#166](https://github.com/ifonlob/Cuidalia/issues/166). Los resultados se obtuvieron contra la API real, con MongoDB local aislado y datos ficticios; no se modificó `server/src/`.

## Entorno y ejecución

| Dato | Valor |
| --- | --- |
| Fecha | 2026-12-15 |
| Rama | `feature/166-qa-api-permissions` |
| Commit base | `7ebb085` |
| Node.js / npm | `v24.22.3` / `11.19.1` |
| Entorno | Linux local; MongoDB local en `127.0.0.1:27017` |
| Variable usada | `MONGODB_TEST_URI=mongodb://127.0.0.1:27017` |
| Bases aisladas | `cuidalia_test_136_rf02_qa_api` y `cuidalia_test_136_rf02_qa_data` |
| Suite API | `server/tests/rf02-qa-api.test.js` |
| Suite datos | `server/tests/rf02-qa-data.test.js` |

Comandos ejecutados desde `server/`:

```bash
MONGODB_TEST_URI=mongodb://127.0.0.1:27017 npm test -- tests/rf02-qa-api.test.js tests/rf02-qa-data.test.js
npm run lint
MONGODB_TEST_URI=mongodb://127.0.0.1:27017 npm test
```

Resultados reales:

- Suite QA (API + datos): **41 pruebas pasan y 1 fallo esperado** (`41 passed | 1 expected fail`, 42 pruebas). La comprobación adicional `QA-RF02-23-extra` está marcada con `it.fails` y apunta a #185 (DEF-01): su comportamiento actual es un fallo esperado hasta que backend corrija la clasificación de `MongoServerSelectionError`.
- Lint: **sin errores**.
- Suite completa del servidor: **567 pruebas pasan y 1 fallo esperado** (`567 passed | 1 expected fail`, 568 pruebas; 52 archivos, todos verdes).

## Resultados por identificador

Los 41 casos de #166 tienen traza directa por nombre de prueba en las dos suites QA.

| ID | Traza | Resultado observado | Estado |
| --- | --- | --- | --- |
| QA-RF02-01 | `rf02-qa-api.test.js` · `QA-RF02-01` | `200` con D-01, D-02 y D-03 y sus horarios completos | OK |
| QA-RF02-02 | `rf02-qa-api.test.js` · `QA-RF02-02` | D-04 no aparece en P-01 | OK |
| QA-RF02-03 | `rf02-qa-api.test.js` · `QA-RF02-03` | D-05 no aparece en P-01 | OK |
| QA-RF02-04 | `rf02-qa-api.test.js` · `QA-RF02-04` | P-03 devuelve solo D-05, con duración positiva | OK |
| QA-RF02-05 | `rf02-qa-api.test.js` · `QA-RF02-05` | F-04 aparece en P-01 con `endAt` fuera de `to` y ambos instantes completos | OK |
| QA-RF02-06 | `rf02-qa-api.test.js` · `QA-RF02-06` | P-02 devuelve `200` con `{ "visits": [] }` | OK |
| QA-RF02-07 | `rf02-qa-api.test.js` · `QA-RF02-07` | Falta `from` y falta `to` devuelven `400 VALIDATION_ERROR` con `details` del campo; `Visit.find` no se llama | OK |
| QA-RF02-08 | `rf02-qa-api.test.js` · `QA-RF02-08` | `from` repetido y `to` repetido devuelven `400` con `details` del campo | OK |
| QA-RF02-09 | `rf02-qa-api.test.js` · `QA-RF02-09` | `from` con desfase `-03:00` devuelve `400 VALIDATION_ERROR` | OK |
| QA-RF02-10 | `rf02-qa-api.test.js` · `QA-RF02-10` | `2026-02-30T00:00:00Z` devuelve `400 VALIDATION_ERROR` | OK |
| QA-RF02-11 | `rf02-qa-api.test.js` · `QA-RF02-11` | `from` igual o posterior a `to` devuelve `400` con `details` en `to`: «El fin debe ser posterior al inicio.» | OK |
| QA-RF02-12 | `rf02-qa-api.test.js` · `QA-RF02-12` | 32 días exactos devuelven `200` | OK |
| QA-RF02-13 | `rf02-qa-api.test.js` · `QA-RF02-13` | 32 días y un segundo devuelven `400` con «El periodo no puede superar los 32 días.» | OK |
| QA-RF02-14 | `rf02-qa-api.test.js` · `QA-RF02-14` | P-04 (167 h) devuelve `200` con lista vacía | OK |
| QA-RF02-15 | `rf02-qa-api.test.js` · `QA-RF02-15` | Octubre de Madrid (745 h) devuelve `200` con lista vacía | OK |
| QA-RF02-16 | `rf02-qa-api.test.js` · `QA-RF02-16` | Sin `Authorization`: `401 ACCESS_TOKEN_MISSING` | OK |
| QA-RF02-17 | `rf02-qa-api.test.js` · `QA-RF02-17` | Token mal formado o con firma inválida: `401 ACCESS_TOKEN_INVALID`, nunca `500` | OK |
| QA-RF02-18 | `rf02-qa-api.test.js` · `QA-RF02-18` | Access caducado: `401 ACCESS_TOKEN_EXPIRED`; reintento con access renovado de la misma sesión: `200` | OK |
| QA-RF02-19 | `rf02-qa-api.test.js` · `QA-RF02-19` | Cuidador con periodo válido: `403 INSUFFICIENT_ROLE` | OK |
| QA-RF02-20 | `rf02-qa-api.test.js` · `QA-RF02-20` | Cuidador con periodo inválido: `403 INSUFFICIENT_ROLE`; rol antes que periodo | OK |
| QA-RF02-21 | `rf02-qa-api.test.js` · `QA-RF02-21` | Sin sesión y periodo inválido: `401 ACCESS_TOKEN_MISSING`; `Visit.find` no se llama | OK |
| QA-RF02-22 | `rf02-qa-api.test.js` · `QA-RF02-22` | Coordinador con periodo inválido: `400 VALIDATION_ERROR` con `details`; `Visit.find` no se llama | OK |
| QA-RF02-23 | `rf02-qa-api.test.js` · `QA-RF02-23` y `QA-RF02-23-extra` | Conexión de Mongoose cerrada: `503 SERVICE_UNAVAILABLE`. Con `MongoServerSelectionError`: **`500 INTERNAL_ERROR`**; ver DEF-01 y #185 (`it.fails`) | **Fallo** |
| QA-RF02-24 | `rf02-qa-api.test.js` · `QA-RF02-24` | Coordinación demo no ve D-06 ni nombres de la segunda empresa | OK |
| QA-RF02-25 | `rf02-qa-api.test.js` · `QA-RF02-25` | Coordinación de la segunda empresa devuelve solo D-06 con Lucía y Carmen | OK |
| QA-RF02-26 | `rf02-qa-api.test.js` · `QA-RF02-26` | `companyId` en query se ignora; respuesta idéntica a la consulta sin el parámetro | OK |
| QA-RF02-27 | `rf02-qa-api.test.js` · `QA-RF02-27` | Cada visita expone solo `id`, `startAt`, `endAt`, `assistedPerson`, `caregiver`, `status`; sin `companyId`, `passwordHash` ni correos | OK |
| QA-RF02-28 | `rf02-qa-api.test.js` · `QA-RF02-28` | F-02 con referencia de otra empresa: `200`, campo afectado `null` y nombre ajeno no expuesto | OK |
| QA-RF02-29 | `rf02-qa-api.test.js` · `QA-RF02-29` | F-03 con referencias eliminadas: `200`, campos afectados `null`; el resto de visitas permanece | OK |
| QA-RF02-30 | `rf02-qa-api.test.js` · `QA-RF02-30` | `status: scheduled`, `id` string hexadecimal de 24 caracteres, `assistedPerson: { name }`, `caregiver: { id, name }` | OK |
| QA-RF02-31 | `rf02-qa-api.test.js` · `QA-RF02-31` | `startAt` y `endAt` en ISO 8601 UTC terminados en `Z` | OK |
| QA-RF02-32 | `rf02-qa-api.test.js` · `QA-RF02-32` | Orden ascendente por `startAt`: D-01, D-02, D-03 | OK |
| QA-RF02-33 | `rf02-qa-api.test.js` · `QA-RF02-33` | F-01 con mismo `startAt`: desempate por `_id` ascendente y orden estable en dos consultas | OK |
| QA-RF02-34 | `rf02-qa-api.test.js` · `QA-RF02-34` | P-02: `200` con lista vacía, distinguible de `503` | OK |
| QA-RF02-45 | `rf02-qa-data.test.js` · `QA-RF02-45` | Segunda ejecución del seed: `0` creados y `6/3/6` existentes; documentos de usuarios, personas y visitas sin cambios | OK |
| QA-RF02-46 | `rf02-qa-data.test.js` · `QA-RF02-46` | La conexión de pruebas usa `cuidalia_test_136_rf02_qa_data` | OK |
| QA-RF02-47 | `rf02-qa-data.test.js` · `QA-RF02-47` | F-01 a F-04 creadas como fixtures test-only; `createVisit` sigue rechazando referencias ajenas | OK |
| QA-RF02-48 | `rf02-qa-data.test.js` · `QA-RF02-48` | El modelo rechaza `endAt <= startAt`, estado no admitido y campos obligatorios ausentes sin documento parcial | OK |
| QA-RF02-49 | `rf02-qa-data.test.js` · `QA-RF02-49` | `createVisit` rechaza con `REFERENCE_NOT_FOUND`, `REFERENCE_COMPANY_MISMATCH` o `INVALID_CAREGIVER_ROLE` sin visita parcial | OK |
| QA-RF02-50 | `rf02-qa-data.test.js` · `QA-RF02-50` | `explain('queryPlanner')` de la consulta equivalente muestra el índice `companyId_1_startAt_1` | OK |
| QA-RF02-51 | `rf02-qa-data.test.js` · `QA-RF02-51` | Con la conexión cerrada, el servicio propaga `MongoNotConnectedError`; no devuelve lista vacía | OK |

Resumen de la matriz de #166: **40 `OK`, 1 `Fallo`, 0 `N/A`**.

## Defectos y desviaciones

### DEF-01 · `MongoServerSelectionError` devuelve `500` en lugar de `503`

- **Caso afectado:** QA-RF02-23 (MongoDB detenido y consulta válida). Complementa la evidencia de QA-RF02-51.
- **Comportamiento esperado:** `503` con `error.code: SERVICE_UNAVAILABLE` cuando MongoDB no está disponible.
- **Comportamiento observado:** la API real responde `500` con `error.code: INTERNAL_ERROR` y registra en stderr «Error interno al procesar una petición.».
- **Evidencia:** prueba `QA-RF02-23-extra` en `server/tests/rf02-qa-api.test.js`. Se obtiene un `MongoServerSelectionError` real intentando conectar un `MongoClient` a `127.0.0.1:1` y se inyecta en `Visit.find` mediante un spy mientras la autenticación, la sesión y la app real siguen vivas. Sin marcador, la prueba falla con `AssertionError: expected 500 to be 503`.
- **Causa observada sin modificar producción:** `server/src/controllers/visits.js` solo traduce a `503` `MongoNetworkError` y `MongoNotConnectedError`; `MongoServerSelectionError` (con causa `MongoNetworkError`, `ECONNREFUSED`) llega a `errorHandler` y se convierte en `500 INTERNAL_ERROR`. El cierre de conexión del caso QA-RF02-23 sí devuelve `503`, pero no cubre la selección fallida de servidor.
- **Tratamiento en #166:** se registra como `Fallo`/defecto sin tocar `server/src/`, según el alcance de la issue. La corrección se ha abierto como issue de backend [#185](https://github.com/ifonlob/Cuidalia/issues/185) (DEF-01). En la suite, `QA-RF02-23-extra` usa `it.fails` como marcador temporal: si backend corrige el defecto y la API devuelve `503`, Vitest fallará y obligará a retirar el marcador y convertirla en prueba normal.

No se detectaron otras desviaciones en los bloques A–D y F. En QA-RF02-50 el planificador usó el índice compuesto esperado.

## Límites de esta ejecución

- No se ejecutó el bloque E (QA-RF02-35 a QA-RF02-44), asignado a #167 y bloqueado por la navegación/UI de Cuadrantes.
- Las comprobaciones son locales; el repositorio no tiene CI todavía (#101).
- No se modificó la API, los modelos, el seed ni `server/src/`; las fixtures F-01 a F-04 son test-only y viven en las suites QA.
- El resultado de QA-RF02-18 verifica el rechazo del access caducado y el reintento con un access renovado de la misma sesión desde la API; la renovación automática del cliente Axios pertenece a la cobertura de frontend de RF-01.
