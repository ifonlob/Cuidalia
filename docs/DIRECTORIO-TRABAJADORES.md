# Directorio de trabajadores · API (#222)

Contrato **provisional** bajo DG-03 (autorización individual de la
responsable de #222; ratificación colectiva pendiente en #221).
Implementación en `server/src/services/workers.js`. La ficha web está
en la PR independiente de #223 y aún no está montada en rutas (#215).

## Endpoints (coordinación, empresa derivada de la sesión)

| Método | Ruta | Respuesta |
|---|---|---|
| GET | `/api/workers?q=&limit=50&offset=0&includeDeactivated=false` | `200 { workers, total }`; total previo a paginar; orden por nombre e `_id`; `q` ≤100, subcadena escapada sobre nombre/correo |
| GET | `/api/workers/:id` | `200 { worker }`; ajeno e inexistente → mismo `404` |
| POST | `/api/workers` `{ name, email }` | `201 { worker }` pendiente, rol `cuidador` del servidor; duplicado global → `409` |
| PATCH | `/api/workers/:id` `{ name }` | `200 { worker }`; cualquier otro campo → `400`; desactivada → `409` |
| POST | `/api/workers/:id/deactivate` | `200 { worker }`; con visitas sin resolver → `409` con `details` (máx. 20) y `totalBlockedVisits` |

Coordinación (`401` sin sesión válida, `403` otro rol, `400`
validación, `404` ajeno/inexistente, `409` estado). El parámetro
canónico para incluir desactivadas es `includeDeactivated=true`;
sin él, el listado incluye activas, pendientes e invitadas.

Cada trabajador expone `_id`, `name`, `email`, `role`, `companyId`,
`isActive`, `accountState` (`active|pending|invited|deactivated`),
`invitation { status, expiresAt }` y `assignable`, todo derivado en
el servidor. Nunca se exponen `passwordHash` ni la huella de
invitación. `assignable` expresa solo elegibilidad por estado de
cuenta, no disponibilidad horaria.

## Garantías acreditadas (tests/workers-http.integration.test.js)

- Aislamiento por empresa y precedencias 401/403/400/404/409.
- Desactivación en dos pasos reanudable: la suite inyecta un fallo
  de red en la escritura de revocación y verifica `503`, cuenta
  inactiva y sesión aún sin revocar en MongoDB. El reintento con la
  escritura real completa la revocación (`account_deactivated`),
  **sin reevaluar** los bloqueos ya decididos.
- Tras el paso 1, la cuenta inactiva no supera `authenticate` ni la
  renovación por refresh (rechazo acreditado en la ventana previa a
  la revocación y tras ella, sin reemisión de cookies).
- `createVisit` rechaza cuentas pendientes/desactivadas
  (`INACTIVE_CAREGIVER`); históricos de visitas y bajas se conservan.
- Sin reactivación: una desactivada es de solo lectura salvo reanudar
  su revocación.

## Limitaciones reales

- La carrera asignación↔desactivación **no es atómica**: una
  asignación que superó el chequeo de actividad antes de desactivar
  puede escribir. La cerrará la frontera de escritura de DG-05 (S5).
- Aceptación de navegador y recorrido completo sin consola: pendiente
  (DG-04 y montaje de #215), no acreditado por esta API.
