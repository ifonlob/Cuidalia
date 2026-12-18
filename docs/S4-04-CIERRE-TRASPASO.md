# S4-04 · Cierre del traspaso S1–S3 y matriz de roles/empresas

Contraste realizado el 2026-12-18 sobre dos evidencias: el estado real en GitHub (consulta agregada `gh issue list`/`gh pr list`, una sola vez, sin tocar el Project) y el historial local de `origin/develop`. La reproducción ejecutable vive en `server/tests/s4-handover.test.js` (login real por HTTP y consultas directas, con las empresas y usuarios sembrados por `seedAbsences`). Esta rama, `feat/bajas-intervalos`, parte de un `develop` anterior al merge de #187: lo que allí se integró se señala como «en develop, no en esta rama».

## Contraste por issue

| Nº | Título | Estado en GitHub | Evidencia local | Reproducido aquí |
| --- | --- | --- | --- | --- |
| #102 | [RF-01] Iniciar sesión y proteger por rol | **CLOSED** | Contratos y suites de auth en el historial (`RF-01-*`, tests de login/sesión) | Sí: login HTTP de ambos roles, error genérico e inactivo |
| #103 | [RF-02] Consultar turnos en Cuadrantes | **CLOSED** | Cierre por bloqueo documentado en `RF-02-CIERRE.md`; aceptación completa pendiente en su día | Sí (backend): cuadrante por rol y empresa |
| #152 | S3-01 Contrato HTTP de Cuadrantes | **CLOSED** | `docs/RF-02-CONTRATO-HTTP.md` | Vía `GET /api/visits` real |
| #158 | S3-06 Validar filtros | **CLOSED** | `validateVisitsPeriod` y su suite en esta rama | Vía el periodo de la consulta reproducida |
| #159 | S3-07 Endpoint protegido | **CLOSED** | `routes/visits.js`: `authenticate` + `requireRole('coordinador')` | Sí: coordinador 200, cuidadora 403, sin token 401 |
| #160 | S3-08 Pruebas del backend | **CLOSED** | Suites de visits/persistencia en esta rama | Regresión completa (604 tests) |
| #164 | S3-12 Integrar datos y estados | **CLOSED** | Sustanciada por el PR #181 (ver abajo) | Datos sembrados por `seedQuadrants`/`seedAbsences` |
| #165 | S3-13 Plan de pruebas RF-02 | **CLOSED** | `docs/RF-02-PLAN-DE-PRUEBAS.md` | — (documento) |
| #166 | S3-14 QA de API y permisos | **CLOSED** | `docs/RF-02-QA-API.md` y suite QA de API | Equivalente S4 reproducido en `s4-handover` |
| #167 | S3-15 QA UI y recorrido completo | **CLOSED** | PR #188 MERGED (base `develop`); la UI quedó bloqueada hasta #187 | No en esta rama: ver pendiente 3 |
| #168 | S3-16 Cierre RF-02 | **CLOSED** | `docs/RF-02-CIERRE.md` (bloqueo documentado, no aceptación plena) | — (documento) |
| #181 | PR: integrar API de visitas en la página | **MERGED** (base `develop`) | Merge en el historial de `origin/develop` | Backend reproducido; la página no en esta rama |
| #101 | Automatizar comprobaciones | **CLOSED** | PR #192 MERGED; workflow de CI con trabajo de cliente y servidor separados (ver `DECISIONES.md` #101) | Local ≠ CI: ver pendiente 1 |

«CLOSED» en #102/#103 no equivale por sí solo a aceptación completa: el propio cierre de RF-02 (`RF-02-CIERRE.md`, #168) registró la puerta de salida como bloqueada en su momento. La navegación login→Cuadrantes llegó después con #187, ya fusionada en `develop` (PR #196), pero **no está en la base de esta rama**.

## Matriz reproducida (rol × empresa)

Ejecutada en `server/tests/s4-handover.test.js` contra la app real y MongoDB aislado, con el paquete B1 sembrado:

| Actor | Login | Cuadrante `GET /api/visits` (semana 7–13 dic) | Afectados directos |
| --- | --- | --- | --- |
| Coordinación demo (empresa A) | 200 `coordinador` | 200, 3 visitas (María, Jorge, María) | Ana → solo V1 |
| Ana_demo, cuidadora (empresa A) | 200 `cuidador` | **403** | Solo sus visitas; cruzado con B → `[]` |
| Coordinación segunda (empresa B) | 200 `coordinador` | 200, solo la visita de Lucía | Carmen → su visita |
| Usuario inactivo | 401 `INVALID_CREDENTIALS` (genérico, igual que contraseña errónea) | — | — |
| Sin token | — | 401 | — |

## Pendientes con responsable

1. **Publicación de S4-01…S4-04 y verificación de CI.** El trabajo está en local (`feat/bajas-intervalos`, commits de S4-01 a S4-04) sin push ni PR, por las condiciones fijadas al autorizar S4-01 (issue real de S4-01 y fin de los límites de GitHub). La suite local (604 tests) no prueba la CI: el workflow de #101 corre en la PR con su MongoDB efímero. Responsable de publicar y comprobar los checks: **Irene**; revisión: **Daniel**.
2. **Entrega del paquete B1 a Daniel.** Estado real: **no entregado todavía**. El paquete (`seedAbsences`) existe en esta rama en local; Daniel podrá consumirlo en cuanto la rama se publique o la incorpore a su trabajo. No se da por entregado sin esa publicación.
3. **Recorrido completo en navegador desde la portada.** La navegación de #187 está fusionada en `develop` pero no en esta rama; debe reproducirse actualizando la base (trabajo de Pablo en S4-07/S4-09 y acta de Daniel en S4-06), no desde `feat/bajas-intervalos`.
4. **Acta de aceptación S4** (login → cuadrante → baja → afectados → salida, en navegador real): **Daniel (S4-06)**.
5. **Proxy HTTPS de producción (RF-01, decisión D6).** Sigue sin evidencia en navegador real según `DECISIONES.md`; sin responsable confirmado en la documentación: asignar en la revisión S4-06.
6. **Rama desactualizada respecto a `develop`.** Antes de abrir la PR habrá que integrar el `develop` actual (incluye #187 y CI) en la rama de trabajo o recrearla; es una operación de historial que requiere autorización expresa y no se ha hecho.

## Qué no cubre este cierre

No se ha ejecutado el frontend en navegador, no se ha verificado la CI remota (solo las pruebas locales), no se ha tocado el Project de GitHub y no se ha publicado ninguna rama. Cada pendiente de arriba tiene prueba (suite citada), incidencia documental (este archivo) o un responsable y una condición de salida explícitos.

## Actualización tras la integración de `develop` (S4-05)

Con autorización expresa se integró `origin/develop` en `feat/bajas-intervalos` mediante merge (commit `1d21a43`, sin conflictos; los cambios locales ajenos quedaron intactos). Tras el merge: servidor 609 tests y cliente 151 tests + lint + build en verde (cliente con `npm ci`, porque `develop` había añadido `react-router-dom`). La rama se publicó y se abrió la **Draft PR #324** hacia `develop`, con el paquete B1 enlazado desde su descripción: la entrega a Daniel queda así referenciada, pero su aceptación sigue pendiente de su reproducción. Quedan pendientes el resultado real de la CI en esa PR, el acta en navegador (S4-06) y el proxy HTTPS de RF-01.
