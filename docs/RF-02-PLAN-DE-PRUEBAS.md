# RF-02 · Plan de pruebas de Cuadrantes

Matriz de aceptación de [#165](https://github.com/ifonlob/Cuidalia/issues/165) (S3-13) para [#103](https://github.com/ifonlob/Cuidalia/issues/103). Convierte en casos ejecutables lo acordado en el [contrato HTTP](RF-02-CONTRATO-HTTP.md) y en el [contrato de persistencia](RF-02-PERSISTENCIA.md), y fija los datos ficticios que faltaban por concretar en S3-04. No sustituye al contrato ni contiene resultados de ejecución: los resultados se registran en [#166](https://github.com/ifonlob/Cuidalia/issues/166) y [#167](https://github.com/ifonlob/Cuidalia/issues/167), y la consolidación, en [#168](https://github.com/ifonlob/Cuidalia/issues/168).

## Alcance y criterio

La matriz cubre la consulta de solo lectura de Cuadrantes:

- Las **11 comprobaciones de aceptación** del contrato HTTP y las restricciones de `from`/`to` que el contrato exige pero no enumera en esa tabla.
- La precedencia de errores `401 → 403 → 400` y el aislamiento por empresa.
- La forma del DTO, la proyección mínima y el orden estable.
- Los estados visibles de la pantalla y el recorrido desde la entrada normal.
- Los invariantes de persistencia que sostienen esos comportamientos y el entorno de datos aislado.

Queda fuera: RF-03 a RF-05, la gestión de turnos o bajas, el despliegue, la implantación de CI ([#101](https://github.com/ifonlob/Cuidalia/issues/101)) y cualquier modificación del contrato. Este documento no ejecuta el QA.

Criterio de independencia: las suites de [#160](https://github.com/ifonlob/Cuidalia/issues/160) son una entrada de información, no evidencia de aceptación. Un caso solo pasa a `OK` cuando se ejecuta desde las issues de QA con datos aislados y se registra su resultado.

## Datos ficticios acordados con BD

Fuente: `server/src/seeds/quadrants.js`, idempotente y solo para bases locales de demostración o pruebas. Se ejecuta desde `server/` con `node --env-file-if-exists=.env src/seeds/run.js`; no hay script npm para el seed.

### Visitas sembradas

| Dato | Instantes UTC | Hora de Madrid | Qué aporta |
| --- | --- | --- | --- |
| D-01 | `2026-12-06T22:00:00Z` → `2026-12-07T00:00:00Z` | dom 23:00 → lun 01:00 | Turno del ejemplo del contrato; solapa el inicio del periodo |
| D-02 | `2026-12-07T07:00:00Z` → `2026-12-07T09:00:00Z` | lun 08:00 → 10:00 | Turno normal dentro de la semana |
| D-03 | `2026-12-09T15:00:00Z` → `2026-12-09T17:00:00Z` | mié 16:00 → 18:00 | Segundo turno normal; sirve para comprobar el orden |
| D-04 | `2026-12-06T21:00:00Z` → `2026-12-06T23:00:00Z` | dom 22:00 → 23:00 | Termina exactamente en `from` de la semana 7–13 |
| D-05 | `2026-12-13T23:00:00Z` → `2026-12-14T01:00:00Z` | lun 00:00 → 02:00 | Empieza exactamente en `to` de la semana 7–13 y exactamente en `from` de la semana 14–20 |
| D-06 | `2026-12-07T07:00:00Z` → `2026-12-07T09:00:00Z` | lun 08:00 → 10:00 | Visita de la segunda empresa; solo comprueba aislamiento |

Personas y cuentas ficticias: Ana y Luis (cuidadores de la empresa demo), Carmen (cuidadora de la segunda empresa), María, Jorge y Lucía (personas atendidas). Todos los correos usan el dominio `example`.

### Periodos de referencia

| Periodo | `from` | `to` (exclusivo) | Contenido esperado |
| --- | --- | --- | --- |
| P-01 · semana del contrato | `2026-12-06T23:00:00Z` | `2026-12-13T23:00:00Z` | D-01, D-02 y D-03; D-04 y D-05 quedan fuera |
| P-02 · semana vacía | `2026-12-20T23:00:00Z` | `2026-12-27T23:00:00Z` | Ninguna visita; es el periodo vacío oficial |
| P-03 · semana siguiente | `2026-12-13T23:00:00Z` | `2026-12-20T23:00:00Z` | Solo D-05 |
| P-04 · cambio de hora | `2026-03-22T23:00:00Z` | `2026-03-29T22:00:00Z` | Sin datos; 167 h de duración |

P-02 es el único periodo vacío del seed. La semana del 14 al 20 de diciembre **no** está vacía: contiene D-05, que empieza justo en su `from`. Usarla como caso de vacío sería un falso positivo.

### Fixtures test-only

El seed no puede producir estos casos porque `createVisit` rechaza referencias incoherentes y porque el mismo `startAt` no está sembrado. Se crean como fixtures de prueba, sin modificar `createVisit`, el modelo ni datos de producción:

| Fixture | Contenido | Para qué |
| --- | --- | --- |
| F-01 | Dos visitas con el mismo `startAt` (`2026-12-08T09:00:00Z`) y distinto `_id` | Desempate por `_id` |
| F-02 | Visita con `assistedPersonId` o `caregiverId` de la segunda empresa | Referencias ajenas devueltas en `null` |
| F-03 | Visita con una referencia eliminada | Referencias inexistentes devueltas en `null` |
| F-04 | Visita `2026-12-13T21:00:00Z` → `2026-12-14T02:00:00Z` | Solape por el final de P-01 |

## Estados de la matriz

| Estado | Significado | Quién lo usa |
| --- | --- | --- |
| `Listo` | Caso preparado y con datos o fixture definidos | #165 |
| `Bloqueado` | Caso preparado pero no ejecutable; el motivo y el siguiente paso están en «Casos bloqueados» | #165 |
| `OK` | Ejecutado con el resultado esperado | #166 y #167 |
| `Fallo` | Ejecutado con un resultado distinto del esperado; se registra como defecto | #166 y #167 |
| `N/A` | No aplica en la versión probada; se justifica | #166 y #167 |

Esta issue deja todos los casos en `Listo` o `Bloqueado`. Los resultados no se escriben aquí.

## Matriz de pruebas

Columnas: identificador, bloque temático, capa donde se verifica, dato de partida (seed, fixture o `n/a`), entrada, resultado esperado, issue que lo ejecuta y estado inicial.

### Bloque A · Periodo, solapamiento y límites

| ID | Bloque | Capa | Seed | Entrada | Resultado esperado | Issue | Estado |
| --- | --- | --- | --- | --- | --- | --- | --- |
| QA-RF02-01 | A | API | P-01 | `GET /api/visits?from=2026-12-06T23:00:00Z&to=2026-12-13T23:00:00Z` con coordinador | `200` con D-01, D-02 y D-03; cada visita muestra su horario completo | #166 | Listo |
| QA-RF02-02 | A | API | P-01, D-04 | Mismo periodo que 01 | D-04 no aparece: `endAt` coincide con `from` | #166 | Listo |
| QA-RF02-03 | A | API | P-01, D-05 | Mismo periodo que 01 | D-05 no aparece: `startAt` coincide con `to` | #166 | Listo |
| QA-RF02-04 | A | API | P-03, D-05 | `from=2026-12-13T23:00:00Z&to=2026-12-20T23:00:00Z` | `200` con D-05 como única visita: empieza en `from` y tiene duración positiva | #166 | Listo |
| QA-RF02-05 | A | API | P-01, F-04 | Mismo periodo que 01 con F-04 | F-04 aparece aunque `endAt` cae fuera de `to`; se muestran sus instantes completos | #166 | Listo |
| QA-RF02-06 | A | API | P-02 | `from=2026-12-20T23:00:00Z&to=2026-12-27T23:00:00Z` | `200` con `{ "visits": [] }`; no es error ni `null` | #166 | Listo |
| QA-RF02-07 | A | API | n/a | Sin `from`; después sin `to` | `400 VALIDATION_ERROR` con `details` del campo que falta; no se ejecuta la consulta | #166 | Listo |
| QA-RF02-08 | A | API | n/a | `?from=...&from=...` o `?to=...&to=...` | `400`; el parámetro repetido no se interpreta como un único valor | #166 | Listo |
| QA-RF02-09 | A | API | n/a | `from=2026-12-06T22:00:00-03:00` | `400`; el contrato exige ISO 8601 en UTC con `Z` | #166 | Listo |
| QA-RF02-10 | A | API | n/a | `from=2026-02-30T00:00:00Z` | `400`; una fecha imposible no se normaliza al mes siguiente | #166 | Listo |
| QA-RF02-11 | A | API | n/a | `from` igual a `to`; después `from` posterior a `to` | `400` con `details` en `to`: «El fin debe ser posterior al inicio.» | #166 | Listo |
| QA-RF02-12 | A | API | n/a | `2026-01-01T00:00:00Z` → `2026-02-02T00:00:00Z` | `200`: 32 días exactos se aceptan | #166 | Listo |
| QA-RF02-13 | A | API | n/a | El periodo de 12 más un segundo | `400` con «El periodo no puede superar los 32 días.» | #166 | Listo |
| QA-RF02-14 | A | API | P-04 | `from=2026-03-22T23:00:00Z&to=2026-03-29T22:00:00Z` | `200`: 167 h y cambio de hora no provocan error | #166 | Listo |
| QA-RF02-15 | A | API | n/a | `2026-09-30T22:00:00Z` → `2026-10-31T23:00:00Z` | `200`: octubre en Madrid, mes de 31 días con cambio de hora, dura 745 h y queda por debajo de 32 días (768 h) | #166 | Listo |

### Bloque B · Sesión, rol, precedencia y disponibilidad

| ID | Bloque | Capa | Seed | Entrada | Resultado esperado | Issue | Estado |
| --- | --- | --- | --- | --- | --- | --- | --- |
| QA-RF02-16 | B | API | n/a | Sin `Authorization` | `401` con el código de RF-01 (`ACCESS_TOKEN_MISSING`) | #166 | Listo |
| QA-RF02-17 | B | API | n/a | Token mal formado o inválido | `401` con el código de RF-01; nunca `500` | #166 | Listo |
| QA-RF02-18 | B | API | n/a | Token caducado | `401 ACCESS_TOKEN_EXPIRED`; el cliente de RF-01 puede renovar y reintentar una vez | #166 | Listo |
| QA-RF02-19 | B | API | n/a | Sesión de cuidador con periodo válido | `403 INSUFFICIENT_ROLE` | #166 | Listo |
| QA-RF02-20 | B | API | n/a | Sesión de cuidador con periodo inválido | `403`: el rol se comprueba antes que el periodo | #166 | Listo |
| QA-RF02-21 | B | API | n/a | Sin sesión y periodo inválido | `401`: la sesión se comprueba antes que el rol y el periodo | #166 | Listo |
| QA-RF02-22 | B | API | n/a | Coordinador con periodo inválido | `400 VALIDATION_ERROR` con `details`; no se consulta MongoDB | #166 | Listo |
| QA-RF02-23 | B | API | n/a | MongoDB detenido y consulta válida | `503 SERVICE_UNAVAILABLE`; no `401`, no `500`, no lista vacía | #166 | Listo |

### Bloque C · Ámbito y aislamiento

| ID | Bloque | Capa | Seed | Entrada | Resultado esperado | Issue | Estado |
| --- | --- | --- | --- | --- | --- | --- | --- |
| QA-RF02-24 | C | API | P-01, D-06 | Coordinador de la empresa demo | D-06 no aparece; solo se devuelven visitas de `req.user.companyId` | #166 | Listo |
| QA-RF02-25 | C | API | P-01, D-06 | Coordinadora de la segunda empresa | `200` y solo D-06; ninguna visita de la empresa demo | #166 | Listo |
| QA-RF02-26 | C | API | P-01 | La consulta de 01 añadiendo `&companyId=<segunda empresa>` | El parámetro se ignora; la respuesta es idéntica a 01 | #166 | Listo |
| QA-RF02-27 | C | API | P-01 | Cualquier consulta válida | Cada visita expone solo `id`, `startAt`, `endAt`, `assistedPerson`, `caregiver` y `status`; sin `companyId`, sin documentos Mongoose, sin `email` ni `passwordHash` | #166 | Listo |
| QA-RF02-28 | C | API | F-02 | Visita con referencia de otra empresa | `200`; el campo afectado vale `null`; no se expone el nombre ajeno ni se devuelve `500` | #166 | Listo |
| QA-RF02-29 | C | API | F-03 | Visita con referencia eliminada | `200`; el campo afectado vale `null`; el resto de visitas sigue en la respuesta | #166 | Listo |

### Bloque D · DTO, proyección y orden

| ID | Bloque | Capa | Seed | Entrada | Resultado esperado | Issue | Estado |
| --- | --- | --- | --- | --- | --- | --- | --- |
| QA-RF02-30 | D | API | P-01 | Consulta válida | `status` es `scheduled`; `id` es string; `assistedPerson` es `{ name }` y `caregiver` es `{ id, name }` | #166 | Listo |
| QA-RF02-31 | D | API | P-01 | Consulta válida | `startAt` y `endAt` son ISO 8601 en UTC con `Z` | #166 | Listo |
| QA-RF02-32 | D | API | P-01 | Consulta válida | Orden ascendente por `startAt`: D-01, D-02 y D-03 | #166 | Listo |
| QA-RF02-33 | D | API | F-01 | Dos visitas con el mismo `startAt` | Orden por `startAt` y desempate por `_id` ascendente; repetir la consulta mantiene el orden | #166 | Listo |
| QA-RF02-34 | D | API | P-02 | Consulta válida sin coincidencias | `{ "visits": [] }` como resultado válido, distinguible de un `503` | #166 | Listo |

### Bloque E · Interfaz y recorrido

La integración real [#181](https://github.com/ifonlob/Cuidalia/pull/181) ya está en `develop` (`7ebb085`), pero el recorrido en navegador sigue bloqueado: a 15/12/2026, `client/src/App.jsx` sigue siendo la portada de salud y no hay login, router ni acceso a `SchedulesPage`. El bloqueo de frontend se sigue en [#187](https://github.com/ifonlob/Cuidalia/issues/187). La lógica de componente de QA-RF02-35 a QA-RF02-41 y la parte semántica de QA-RF02-42 se verificó de forma independiente en [RF-02-QA-UI.md](RF-02-QA-UI.md); los estados de esta matriz se mantienen en `Bloqueado` hasta disponer de navegador real desde la entrada normal. QA-RF02-38 depende además de [#185](https://github.com/ifonlob/Cuidalia/issues/185) (DEF-01).

| ID | Bloque | Capa | Seed | Entrada | Resultado esperado | Issue | Estado |
| --- | --- | --- | --- | --- | --- | --- | --- |
| QA-RF02-35 | E | UI | P-01 | Abrir Cuadrantes y observar la petición en curso | Estado de carga visible, anunciado y distinto del vacío | #167 | Bloqueado |
| QA-RF02-36 | E | UI | P-02 | Seleccionar la semana 21–27/12 | Mensaje de vacío distinto de carga y error; no se muestra una tabla vacía sin explicación | #167 | Bloqueado |
| QA-RF02-37 | E | UI | n/a | Forzar `500` en la API | Mensaje de fallo inesperado, sin detalles internos | #167 | Bloqueado |
| QA-RF02-38 | E | UI | n/a | Detener MongoDB y consultar | Error recuperable con reintento; no se interpreta como sesión inválida ni redirige al login | #167 | Bloqueado |
| QA-RF02-39 | E | UI | n/a | Entrar con cuidador | Mensaje de rol sin permiso; no renueva la sesión ni la cierra | #167 | Bloqueado |
| QA-RF02-40 | E | UI | n/a | Cambiar de semana antes de que responda la consulta anterior | La respuesta antigua no sobrescribe el periodo visible | #167 | Bloqueado |
| QA-RF02-41 | E | UI | P-01, P-02 | Anterior, siguiente y volver a la semana actual | Cada movimiento consulta el periodo de Madrid correcto, con fin exclusivo | #167 | Bloqueado |
| QA-RF02-42 | E | UI | P-01 | Recorrer selector y tabla solo con teclado | Foco visible, controles accesibles, sin trampas de foco | #167 | Bloqueado |
| QA-RF02-43 | E | UI | P-01 | Ancho de 360 px | Sin scroll horizontal del documento y contenido legible | #167 | Bloqueado |
| QA-RF02-44 | E | UI | P-01 | Login de coordinador → navegación → Cuadrantes | La tabla muestra datos de la API, no datos de ejemplo | #167 | Bloqueado |

### Bloque F · Datos, persistencia y entorno

El seed y las fixtures sostienen las pruebas de API; su verificación se registra junto a ellas en #166, salvo que #168 acuerde otra cosa.

| ID | Bloque | Capa | Seed | Entrada | Resultado esperado | Issue | Estado |
| --- | --- | --- | --- | --- | --- | --- | --- |
| QA-RF02-45 | F | BD | Seed completo | Ejecutar el seed dos veces | No duplica usuarios, personas ni visitas; la segunda ejecución no sobrescribe datos | #166 | Listo |
| QA-RF02-46 | F | BD | n/a | Ejecutar las pruebas con `MONGODB_TEST_URI` | Base aislada con prefijo `cuidalia_test_136_`; nunca una base compartida o de producción | #166 | Listo |
| QA-RF02-47 | F | BD | F-01 a F-04 | Crear los casos no sembrables | Fixtures test-only, sin modificar `createVisit` ni el modelo y sin uso en producción | #166 | Listo |
| QA-RF02-48 | F | BD | n/a | `endAt` igual o anterior a `startAt`; `status` distinto de `scheduled`; campo obligatorio ausente | El modelo rechaza la escritura; no queda documento parcial | #166 | Listo |
| QA-RF02-49 | F | BD | n/a | `createVisit` con referencia inexistente, de otra empresa o con rol `coordinador` | Rechazo con código distinguible; no queda visita parcial | #166 | Listo |
| QA-RF02-50 | F | BD | P-01 | `explain` de `listVisitsByCompanyInPeriod` | La consulta usa `{ companyId: 1, startAt: 1 }`; si no lo usa, se registra la desviación con evidencia | #166 | Listo |
| QA-RF02-51 | F | BD | n/a | Detener MongoDB durante la consulta | El error se propaga y es distinguible de una lista vacía, hasta llegar al `503` de 23 | #166 | Listo |

## Casos bloqueados

| Caso | Motivo | Siguiente paso |
| --- | --- | --- |
| QA-RF02-35 a QA-RF02-44 | `client/src/App.jsx` no tiene login, router ni navegación a Cuadrantes y la aceptación exige navegador real desde la entrada normal. QA-RF02-38 depende además de #185 (DEF-01) | Resolver #187; después ejecutar en #167 con API/MongoDB aislados y registrar el resultado. La evidencia parcial de componente (35–41 y semántica de 42) está en [RF-02-QA-UI.md](RF-02-QA-UI.md) |

## Uso en #166, #167 y #168

- **#166** ejecuta los bloques A–D y F: API real con MongoDB aislado, permisos, aislamiento, DTO, orden, límites y datos. Registra `OK`, `Fallo` o `N/A` por identificador, con la evidencia y el comando.
- **#167** ejecuta el bloque E cuando sus dependencias estén resueltas. Registra el resultado por identificador y enlaza capturas o DevTools redactados. La evidencia parcial de componente sobre `SchedulesPage` se registra en [RF-02-QA-UI.md](RF-02-QA-UI.md) sin cambiar el estado `Bloqueado` de la matriz.
- **#168** comprueba que cada identificador tiene resultado o un bloqueo con responsable y siguiente paso, y consolida la puerta de salida de RF-02. No da RF-02 por terminado si falta evidencia.

## Pendiente y límites

- **Conformidad de QA con el contrato.** Esta matriz presupone el contrato integrado en `develop`. La revisión de QA que [#152](https://github.com/ifonlob/Cuidalia/issues/152) exige se registra allí, no en este documento.
- **Semana vacía.** P-02 es el único periodo vacío del seed; usar la semana del 14 al 20 de diciembre produciría un falso positivo (contiene D-05).
- **Límite de 32 días.** Un mes de 31 días puede durar 745 h si incluye el cambio de hora de octubre (744 h + 1 h); QA-RF02-15 usa ese caso. El tope son 768 h.
- **CI.** No hay workflows en el repositorio ([#101](https://github.com/ifonlob/Cuidalia/issues/101)); los resultados de #166 y #167 serán comprobaciones locales y así deben presentarse.
- **Alcance posterior.** La representación de visitas afectadas y los índices de RF-03 a RF-05 no se prueban aquí.
- **`explain` como criterio.** QA-RF02-50 está `Listo`, pero el uso del índice puede depender del planificador de MongoDB. Se registra la evidencia real; si no usa `{ companyId: 1, startAt: 1 }`, se documenta la desviación en lugar de declarar un fallo de producto.
