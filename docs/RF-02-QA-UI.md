# RF-02 · QA UI de componente (#167)

Informe de ejecución independiente de la evidencia de componente del bloque E de [RF-02-PLAN-DE-PRUEBAS.md](RF-02-PLAN-DE-PRUEBAS.md) para [#167](https://github.com/ifonlob/Cuidalia/issues/167). Los resultados se obtuvieron sobre `SchedulesPage` con Vitest, jsdom y Testing Library, con una `visitsApi` controlada y un contexto de autenticación simulado. No se modificó `client/src/` de producción ni se usaron montajes temporales. Esta evidencia no sustituye la aceptación en navegador real desde la entrada normal: los casos QA-RF02-35 a QA-RF02-44 permanecen en `Bloqueado` en la matriz hasta resolver [#187](https://github.com/ifonlob/Cuidalia/issues/187) y ejecutar el recorrido con API y MongoDB aislados.

## Entorno y ejecución

| Dato | Valor |
| --- | --- |
| Fecha | 2026-12-15 |
| Rama | `feature/167-qa-ui` |
| Commit base | `e380365` (`origin/develop`) |
| Issue de navegación bloqueante | #187 |
| Node.js / npm | `v24.22.3` / `11.19.1` |
| Entorno | Linux local; Vitest 5.1.2, jsdom y Testing Library; sin API ni MongoDB reales |
| Suite QA UI | `client/src/features/schedules/rf02-qa-ui.test.jsx` |

Comandos ejecutados desde `client/`:

```bash
npm test -- src/features/schedules/rf02-qa-ui.test.jsx
npm test
npm run lint
```

Resultados reales:

- Suite QA UI: **8 pruebas pasan** (8/8).
- Suite completa del cliente: **145 pruebas pasan** (145/145; 16 archivos).
- Lint: **sin errores**.

## Resultados por identificador

La matriz mantiene los 10 casos del bloque E en `Bloqueado`; la tabla separa la evidencia de componente obtenida de la aceptación en navegador pendiente.

| ID | Traza | Evidencia de componente observada | Estado en matriz |
| --- | --- | --- | --- |
| QA-RF02-35 | `rf02-qa-ui.test.jsx` · `QA-RF02-35` | `role="status"` con «Cargando turnos…», región con `aria-busy="true"`, sin vacío, alerta ni «Sin turnos»; la carga desaparece al resolver la consulta | Bloqueado |
| QA-RF02-36 | `rf02-qa-ui.test.jsx` · `QA-RF02-36` | Al seleccionar la semana 21–27/12 (P-02) muestra «No hay turnos para esta semana.» distinto de carga y error, sin tabla; la última consulta usa `from=2026-12-20T23:00:00.000Z` y `to=2026-12-27T23:00:00.000Z` | Bloqueado |
| QA-RF02-37 | `rf02-qa-ui.test.jsx` · `QA-RF02-37` | Ante un `500` del contrato muestra «No se pudo procesar la petición.» sin código interno, mensaje de Axios ni traza; no muestra datos de visitas | Bloqueado |
| QA-RF02-38 | `rf02-qa-ui.test.jsx` · `QA-RF02-38` | Un `503` muestra alerta y «Reintentar»; al reintentar recupera los datos. No se llamó a `logout`, `login` ni `retry` del contexto de autenticación. No se ejecutó `httpClient` ni la API real; el caso real con MongoDB detenido depende además de #185 (DEF-01) | Bloqueado |
| QA-RF02-39 | `rf02-qa-ui.test.jsx` · `QA-RF02-39` | Contexto con rol `cuidador` y `403 INSUFFICIENT_ROLE`: muestra «No tienes permiso para consultar los cuadrantes.», sin «Reintentar», una sola consulta y sin llamadas a `logout`, `login` ni `retry`. No acredita el login real de cuidador | Bloqueado |
| QA-RF02-40 | `rf02-qa-ui.test.jsx` · `QA-RF02-40` | Al cambiar de semana, la respuesta tardía anterior no muestra sus datos, se mantiene el periodo visible y la señal anterior queda abortada | Bloqueado |
| QA-RF02-41 | `rf02-qa-ui.test.jsx` · `QA-RF02-41` | Anterior, siguiente y «Esta semana» consultan P-01, P-03, P-02 y vuelven a P-01/P-03 con los `from`/`to` UTC correctos y fin exclusivo; el botón «Esta semana» se deshabilita solo en la semana actual | Bloqueado |
| QA-RF02-42 | `rf02-qa-ui.test.jsx` · `QA-RF02-42` | Verificada la parte semántica: encabezado `h1`, grupo «Semana», botones con nombre accesible y `type="button"`, iconos `aria-hidden`, región con `tabindex="0"` y `aria-busy`, tabla con `caption`, 8 cabeceras de columna y 2 de fila. No cubre foco visible, Tab real ni trampas de foco | Bloqueado |
| QA-RF02-43 | — | Sin evidencia de componente: jsdom no calcula layout ni scroll horizontal a 360 px | Bloqueado |
| QA-RF02-44 | — | Sin evidencia de componente: `client/src/App.jsx` no tiene login, router ni navegación a Cuadrantes; seguimiento en #187 | Bloqueado |

Resumen: 7 casos con evidencia de componente de su lógica (QA-RF02-35 a QA-RF02-41), 1 con evidencia semántica parcial (QA-RF02-42) y 2 sin evidencia de componente (QA-RF02-43 y QA-RF02-44). Ningún caso pasa a `OK` en la matriz.

## Defectos y observaciones

- No se detectaron fallos en la lógica de componente cubierta por la suite QA.
- **QA-RF02-37:** con el `500` del contrato (`INTERNAL_ERROR`, mensaje «No se pudo procesar la petición.») la pantalla muestra ese mensaje genérico y no expone código interno ni traza. Falta comprobarlo con la API real en navegador.
- **QA-RF02-38:** la prueba de componente confirma el reintento y que `SchedulesPage` no cierra ni renueva la sesión por su cuenta; no ejecuta `httpClient` ni la API real. El caso real con MongoDB detenido sigue condicionado por #185 (DEF-01).
- **QA-RF02-39:** la prueba simula el contexto de cuidador y el `403`; el login real de cuidador no existe todavía en `App.jsx`.

## Límites de esta ejecución

- No se ejecutó en navegador ni con API/MongoDB reales; `jsdom` no calcula layout ni foco visible o navegación real con Tab. Por eso QA-RF02-42 completo, QA-RF02-43, QA-RF02-44 y la verificación en navegador de QA-RF02-35 a QA-RF02-41 siguen bloqueados.
- `client/src/App.jsx` no tiene login, router ni navegación a Cuadrantes; el seguimiento está en #187.
- No se modificó `client/src/` de producción, no se añadieron dependencias y no se usaron montajes temporales. La suite es independiente de `SchedulesPage.test.jsx` (autor de #181) y usa solo datos ficticios.
- Las comprobaciones son locales; el repositorio no tiene CI todavía (#101).
