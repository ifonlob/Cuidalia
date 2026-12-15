# RF-02 · Cierre de Cuadrantes (#168)

Consolidación de la puerta de salida de [RF-02](https://github.com/ifonlob/Cuidalia/issues/103) para [#168](https://github.com/ifonlob/Cuidalia/issues/168), a partir de la matriz de [RF-02-PLAN-DE-PRUEBAS.md](RF-02-PLAN-DE-PRUEBAS.md) ([#165](https://github.com/ifonlob/Cuidalia/issues/165)) y de los resultados de [RF-02-QA-API.md](RF-02-QA-API.md) ([#166](https://github.com/ifonlob/Cuidalia/issues/166)) y del PR [#188](https://github.com/ifonlob/Cuidalia/pull/188) ([#167](https://github.com/ifonlob/Cuidalia/issues/167)).

Este documento **no ejecuta QA ni sustituye a las evidencias de #166 y #167**: comprueba que cada identificador tiene resultado o un bloqueo con responsable y siguiente paso, y deja constancia del traspaso técnico.

| Dato | Valor |
| --- | --- |
| Fecha de cierre | 2026-12-15 |
| Corte de evaluación | 16/12/2026 |
| Rama de integración | `develop` |
| Referencia integrada | `41ae78d` (merge del PR [#189](https://github.com/ifonlob/Cuidalia/pull/189)) |
| Casos de la matriz | 51 (`QA-RF02-01` a `QA-RF02-51`) |

## Veredicto

**La puerta de salida de RF-02 está BLOQUEADA** a 15/12/2026. RF-02 no se acepta y #103 no se cierra.

Los motivos son concretos y verificables:

1. Los 10 casos de interfaz y recorrido (bloque E) siguen sin ejecutarse en navegador real desde la entrada normal, porque [#187](https://github.com/ifonlob/Cuidalia/issues/187) no ha empezado.
2. El PR [#188](https://github.com/ifonlob/Cuidalia/pull/188) no tiene revisión ni está fusionado, por lo que su evidencia y la sincronización de la matriz no están en `develop`.
3. El caso `QA-RF02-23` no se ha re-ejecutado tras integrarse el arreglo de DEF-01, así que su resultado registrado sigue siendo `Fallo`.
4. No existe CI ([#101](https://github.com/ifonlob/Cuidalia/issues/101) abierta): todas las evidencias son locales.

## Resumen de los 51 casos

| Bloque | Casos | OK | Fallo | Bloqueado | N/A | Fuente |
| --- | --- | --- | --- | --- | --- | --- |
| A · Periodo, solapamiento y límites | 15 | 15 | 0 | 0 | 0 | #166 · `RF-02-QA-API.md` |
| B · Sesión, rol, precedencia y disponibilidad | 8 | 7 | 1 | 0 | 0 | #166 · `RF-02-QA-API.md` |
| C · Ámbito y aislamiento | 6 | 6 | 0 | 0 | 0 | #166 · `RF-02-QA-API.md` |
| D · DTO, proyección y orden | 5 | 5 | 0 | 0 | 0 | #166 · `RF-02-QA-API.md` |
| E · Interfaz y recorrido | 10 | 0 | 0 | 10 | 0 | #167 · PR #188 (no integrado) |
| F · Datos, persistencia y entorno | 7 | 7 | 0 | 0 | 0 | #166 · `RF-02-QA-API.md` |
| **Total** | **51** | **40** | **1** | **10** | **0** | |

Los recuentos se mantienen sin cambios respecto a las evidencias publicadas: este documento no añade ninguna ejecución nueva.

## Casos sin resultado `OK`

| Caso | Estado | Motivo | Responsable | Siguiente paso |
| --- | --- | --- | --- | --- |
| `QA-RF02-23` | Fallo | DEF-01: #166 registró `500` ante `MongoServerSelectionError`. El arreglo ya está integrado en `develop` (`41ae78d`), pero no se ha re-ejecutado el caso | QA (#166) | Re-ejecutar sobre `develop`, pasar el caso a `OK` y actualizar `RF-02-QA-API.md` |
| `QA-RF02-35` a `QA-RF02-41` | Bloqueado | Evidencia de componente en el PR #188; falta el recorrido en navegador real desde la entrada normal | FE (#187) y QA (#167) | Implementar #187; ejecutar los casos y registrar el resultado |
| `QA-RF02-42` | Bloqueado | La parte semántica está cubierta en #188; el recorrido con teclado real sigue pendiente | FE (#187) y QA (#167) | Ejecutar con teclado en navegador real |
| `QA-RF02-43` | Bloqueado | El ancho de 360 px solo puede comprobarse en navegador real | FE (#187) y QA (#167) | Comprobar en navegador real |
| `QA-RF02-44` | Bloqueado | No existe recorrido login → Cuadrantes desde la entrada normal | FE (#187) y QA (#167) | Implementar #187 y ejecutar el recorrido completo |

## DEF-01 · corregido e integrado, evidencia pendiente

- **Estado del código:** corregido. `server/src/controllers/visits.js` clasifica `MongoServerSelectionError` con causa `MongoNetworkError` como `503 SERVICE_UNAVAILABLE`, con el mismo criterio que `sanitizeAuthError.js`.
- **Integración:** PR [#189](https://github.com/ifonlob/Cuidalia/pull/189), fusionado en `develop` el 15/12/2026 (`41ae78d`) y aprobado por QA, no por el autor. El marcador `it.fails` de `QA-RF02-23-extra` se ha retirado.
- **Estado de la evidencia:** pendiente. No se ha re-ejecutado `QA-RF02-23` desde la integración, por lo que `RF-02-QA-API.md` sigue registrando `Fallo` y describe un `it.fails` que ya no existe.
- **Siguiente paso:** en #166, re-ejecutar el caso contra `develop` y actualizar `RF-02-QA-API.md`. [#185](https://github.com/ifonlob/Cuidalia/issues/185) ya está cerrada manualmente por Alejandro el 15/12/2026 tras la fusión; el repositorio sigue sin el workflow de cierre exigido por `AGENTS.md` §10, por lo que el cierre fue manual.

## Bloqueos reales

| Bloqueo | Evidencia | Responsable | Siguiente paso |
| --- | --- | --- | --- |
| #187 · login y navegación a Cuadrantes | Issue abierta, sin asignar, sin rama, sin PR y sin comentarios | FE | Asignar e implementar el acceso desde `App.jsx` |
| PR #188 · evidencia de QA UI | Abierto, sin revisiones; revisores solicitados: `ifonlob` y `DanielEpinosaAlberti` | Revisores | Revisar y fusionar; publica `RF-02-QA-UI.md` y sincroniza la matriz |
| #101 · CI | No existe `.github/workflows/`; 0 workflows y 0 ejecuciones | QA e integración | Decidir la implantación; mientras tanto, las evidencias son locales |
| #152 · contrato HTTP | QA ya registró su conformidad; falta la de BD | Alejandro (BD) | Registrar la conformidad de BD antes de cerrar |
| #159, #160, #164, #166 · aceptación | PR fusionados, issues abiertas | Daniel, Irene y QA | Registrar la aceptación de cada subtarea |
| Workflow de cierre de issues | No existe automatización; #185 se cerró a mano tras fusionar #189 | Equipo | Acordar y crear el workflow de `AGENTS.md` §10 |

## Qué falta para aprobar la puerta

1. Revisar y fusionar el PR #188, con la sincronización de `RF-02-PLAN-DE-PRUEBAS.md` y la publicación de `RF-02-QA-UI.md`.
2. Implementar #187 y ejecutar `QA-RF02-35` a `QA-RF02-44` en navegador real con API y MongoDB aislados, registrando el resultado en #167.
3. Re-ejecutar `QA-RF02-23` sobre `develop`, actualizar `RF-02-QA-API.md` y verificar el cierre de #185.
4. Registrar la aceptación explícita de #152 (BD), #159, #160, #164, #166 y #167.
5. Decidir el estado de #101 y del workflow de cierre de issues.
6. Solo entonces #168 podrá registrar la puerta como aprobada y #103 podrá aceptarse.

## Traspaso técnico a S4

**S4 no puede asumir que RF-02 está aceptada.** La consulta de visitas es funcional y está verificada en sus bloques de API, datos y persistencia, pero el recorrido de interfaz y la evidencia de disponibilidad siguen abiertos.

S4 hereda estos pendientes, con dueño y siguiente paso ya definidos:

- #187 (login y navegación) y la ejecución del bloque E en #167.
- Revisión del PR #188.
- Re-ejecución de `QA-RF02-23`, actualización de `RF-02-QA-API.md` y verificación del cierre de #185.
- Aceptación de #152, #159, #160, #164 y #166.
- #101 y el workflow de cierre de issues.
- Sincronización de la matriz en `RF-02-PLAN-DE-PRUEBAS.md`.

S4 sí puede apoyarse en: el modelo y las consultas de `Visit`, el seed idempotente de dos empresas, `GET /api/visits` con autenticación, autorización y aislamiento, el DTO acordado, y los estados de carga, vacío, error y reintento de `SchedulesPage` ya integrados. Los 40 casos `OK` de los bloques A–D y F cubren esa base.

## Límites de este cierre

- No hay CI: las comprobaciones son locales y no acreditan una ejecución automática.
- No se ha verificado el GitHub Project: la sesión de `gh` usada no tiene el scope `read:project`.
- Este documento no re-ejecuta ninguna prueba; consolida evidencias ya publicadas.
- `docs/RF-02-PLAN-DE-PRUEBAS.md` sigue indicando que el PR #181 está abierto (línea 130) aunque se fusionó el 15/12. La corrección corresponde al PR #188, que edita ese mismo fichero.
- `docs/RF-02-QA-UI.md` no existe en `develop`: vive en el PR #188 hasta que se fusione.
