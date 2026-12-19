# BORRADOR — Contrato técnico compartido S4-13 / S4-14 / S4-15

> **Estado: propuesta consolidada pendiente de ratificación del equipo.** La responsable de S4-13 la aprueba individualmente para desarrollar #221 (Draft PR #329). Nada de este documento consta como aprobado colectivamente. No debe incorporarse a `docs/DECISIONES.md` ni a `docs/MAPA_DE_DATOS.md` como decisión aprobada hasta la ratificación; la entrada provisional ya registrada en `DECISIONES.md` desde #329 lo declara expresamente.
>
> Leyenda: **[O]** requisito obligatorio (issue/planificación vigente) · **[P]** propuesta técnica · **[D]** decisión pendiente de ratificación.

## 1. Alcance y requisitos funcionales

**[O]** #221 (S4-13): crear invitación de uso único con caducidad y huella persistida, vinculada a empresa y destinatario; permitir fijar contraseña desde un enlace entregado por canal privado de demostración; anular enlaces anteriores al reemitir; comprobar uso concurrente, vencimiento y ausencia de claves en logs y capturas. **Aceptación: solo una activación funciona y el rol lo fija el servidor.** **Estado: implementado en la Draft PR #329 (cinco incrementos + auditoría con barrera determinista, precedencia y límites corregidos), pendiente de ratificación y revisión.**

**[O]** #222 (S4-14): alta y edición de datos profesionales por API con empresa derivada; excluir inactivos; bloquear la desactivación si quedan visitas sin resolver; invalidar sesiones al desactivar preservando históricos. **Aceptación: otra empresa no puede editar ni consultar; la cuenta desactivada pierde el acceso.**

**[O]** #223 (S4-15): listado, búsqueda y formulario de alta/edición; integrar invitación y confirmación de desactivación con detalle de impedimentos; activar una cuenta e iniciar sesión desde navegador limpio. **Aceptación: coordinación completa el ciclo sin consola y el conflicto tiene una salida clara.**

**Encaje con el MVP [D]:** invitación privada como extensión acotada de RF-01 (sin registro público, sin recuperación por correo, sin gestión completa de usuarios). El directorio mínimo ya puede empezar con cuentas sembradas; esta extensión no amplía el alcance explorado en RF-01 sin ratificación.

## 2. Modelo de datos e invariantes

Sin campo `status` nuevo: el estado se deriva de `isActive`, presencia de `passwordHash` y del subdocumento `activation`.

| Estado | `isActive` | `passwordHash` | `activation` | Login | Asignable a visitas |
|---|---|---|---|---|---|
| Pendiente sin invitar | `false` | ausente | ausente | No | No |
| Pendiente invitada | `false` | ausente | `{tokenHash, expiresAt}` | No | No |
| Activa | `true` | presente | ausente | Sí | Sí |
| Desactivada | `false` | presente | ausente | No | No |

**Invariantes [P]:**
- `passwordHash` es obligatorio salvo en estado pendiente; `activation` solo existe en pendiente invitada.
- Email único global (existente), normalizado; empresa y rol los fija el servidor al provisionar —nunca el cuerpo de la petición—.
- `activation.tokenHash` lleva `select:false`; no se persiste el token en claro. **Sin índice sobre la huella**: la activación recibe `userId` y localiza por `_id` (índice nativo); la huella se comprueba dentro del filtro de la escritura condicional.
- `AuthSession.revocationReason` añade el valor `account_deactivated` al enum cerrado actual (`logout`, `refresh_reuse`, `rotation_limit`) **[D]**.
- Los históricos (`Visit.caregiverId`, bajas existentes) no se modifican al desactivar.

```mermaid
stateDiagram-v2
    [*] --> PendienteSinInvitar: provisionar (servidor)
    PendienteSinInvitar --> PendienteInvitada: emitir / reemitir
    PendienteInvitada --> PendienteInvitada: reemitir (sustituye huella)
    PendienteInvitada --> Activa: activar (escritura condicional)
    Activa --> Desactivada: desactivar + revocar sesiones
    Desactivada --> Desactivada: reintentar revocación (reanudar)
    Activa --> Activa: editar nombre
    PendienteSinInvitar --> PendienteInvitada: emitir
```

**Transiciones prohibidas:** activar sin invitación vigente; activar dos veces; reemitir sobre activa o desactivada; desactivar una pendiente (no procede: no tiene sesiones ni visitas asignables); editar email/rol/empresa; reactivar una desactivada (**fuera de alcance** salvo requisito expreso).

## 3. Contratos HTTP

Convenciones comunes: JSON estricto (Zod), empresa siempre derivada de `req.user`, respuestas de error `{error:{code,message,details?}}` como en RF-01/RF-02, `Cache-Control: no-store` en superficies con secretos, límites de cuerpo existentes. El `errorHandler` central solo mapea códigos permitidos y **no transporta `details`**; por eso estos controladores construyen su respuesta (patrón de `validateVisitsPeriod` y del login), o se amplía el manejador **[D]**.

### 3.1 Invitaciones (#221)

**`POST /api/auth/invitations`** — bearer de coordinación, cuerpo `{"userId":"<24 hex>"}`.
```json
200 OK
{"activationUrl":"https://…/activar#u=<userId>&t=<token>","expiresAt":"2026-12-20T10:00:00.000Z"}
```
Precedencia: límite IP `429` → `401` (token/sesión, códigos RF-01) → `403` rol/origen/cabecera → `400 VALIDATION_ERROR` → `404 RESOURCE_NOT_FOUND` idéntico para inexistente y de otra empresa → `409 RESOURCE_STATE_CONFLICT` si no está pendiente → `503 SERVICE_UNAVAILABLE`/`500 INTERNAL_ERROR` sin internos.

**`POST /api/auth/activate`** — sin sesión previa, cuerpo `{"userId":"…","token":"…","password":"…"}`.
```json
204 No Content
```
Precedencia completa: límite IP y por destinatario `429` (`Retry-After`) → `403` origen/cabecera → `400 VALIDATION_ERROR` (JSON, tipos, campos extra como `role/companyId/email`, contraseña fuera de política) → escritura condicional → `400 INVITATION_INVALID` **uniforme** para huella no coincidente, caducada, sustituida, ya usada o cuenta no pendiente → `503`/`500`. No emite cookies ni crea sesión. Abrir el enlace no consume la invitación; la pantalla retira el token de la URL visible y no lo persiste en Web Storage.

### 3.2 Directorio (#222)

**`GET /api/workers?q=&limit=50&offset=0`** — coordinación; empresa del token; incluye activas y pendientes (con banderas derivadas), excluye desactivadas por defecto.
```json
200 {"workers":[{"_id":"…","name":"Ana Demo","email":"ana@cuidalia.example","role":"cuidador","companyId":"…","isActive":true,"pendingActivation":false,"invited":false}],"total":1}
```

**`POST /api/workers`** `{"name":"…","email":"…"}` → `201 {"worker":{…}}` (pendiente, rol `cuidador` fijado por el servidor; sin token en la respuesta). Email duplicado → `409 RESOURCE_STATE_CONFLICT`.

**`GET /api/workers/:id`** → `200 {worker}`; ajeno e inexistente → mismo `404`.

**`PATCH /api/workers/:id`** `{"name":"…"}` → `200 {worker}`. Solo `name` es editable; cualquier otro campo → `400` por objeto estricto.

**`POST /api/workers/:id/deactivate`** → `200 {worker}` con `isActive:false`. Con impedimentos → `409`:
```json
409 {"error":{"code":"RESOURCE_STATE_CONFLICT","message":"El trabajador tiene visitas sin resolver.","details":[{"visitId":"…","assistedPersonName":"María Ejemplo","startAt":"2027-01-15T08:00:00.000Z","endAt":"2027-01-15T10:00:00.000Z"}],"totalBlockedVisits":1}}
```
`details` se limita a 20 elementos; `totalBlockedVisits` permite a la UI decir «y N más». Solo coordinación puede desactivar.

**Búsqueda [P]:** `q` cadena normalizada ≤100 caracteres, subcadena escapada sobre nombre/email (nunca operadores del cliente); `limit` 1–100 (defecto 50), `offset` ≥0.

## 4. Roles y permisos

| Operación | Coordinación | Cuidador | Anónimo |
|---|---|---|---|
| Emitir invitación | Sí, su empresa | `403` | `401` |
| Activar con enlace | — (sin sesión) | — | Solo con enlace válido |
| Listar/consultar trabajadores | Sí, su empresa | `403` | `401` |
| Alta/editar nombre | Sí, su empresa | `403` | `401` |
| Desactivar | Sí, su empresa con bloqueos | `403` | `401` |

`familiar` no existe en el MVP. El rol de una cuenta lo fija el servidor al provisionar; ningún contrato de estas tareas acepta `role` desde el cliente.

```mermaid
sequenceDiagram
    participant C as Coordinación
    participant API as API
    participant U as User (MongoDB)
    C->>API: POST /invitations {userId}
    API->>API: 32 bytes aleatorios, SHA-256, guardar huella+24h
    API-->>C: activationUrl (una vez, canal privado)
    Note over C: entrega el enlace al destinatario
    C->>API: POST /activate {userId, token, password}
    API->>U: updateOne condicional (huella, pendiente, sin hash, expiresAt>$$NOW)
    U-->>API: 1 documento actualizado / 0
    API-->>C: 204 (o 400 INVITATION_INVALID uniforme)
```

## 5. Aislamiento multiempresa

Toda lectura y escritura por `userId` incluye el `companyId` derivado de la identidad verificada; un recurso ajeno y uno inexistente devuelven el mismo `404` (D9). La activación no acepta empresa del cliente: la empresa es la ya fijada en la identidad localizada por `_id`. Las visitas de impedimento se resuelven solo dentro de la misma empresa.

## 6. Política de invitaciones, contraseñas y límites

- **Token [P]:** 32 bytes `node:crypto`, Base64url; solo se persiste SHA-256. Vigencia 24 h **[D]**. Una sola vigente: reemitir reemplaza la huella y anula la anterior. El token es localizable por `userId`, pero solo vale si la huella coincide en la escritura condicional.
- **Contraseña nueva [P]:** mínimo **15 caracteres** (`[...password].length ≥ 15`, unidades de puntos de código) y, por separado, máximo **72 bytes UTF-8** (`Buffer.byteLength ≤ 72`, utilidad existente). Son dos comprobaciones distintas: 15 emoji ocupan 60 bytes (válido); 20 emoji ocupan 80 (rechazado por bytes aunque supere el mínimo). Hash bcrypt coste 12 con `hashPassword`; sin `trim` ni transformaciones.
- **Límites [P]:** emisión 50/IP/15 min; activación 50/IP/15 min **y** 10 fallos/15 min por destinatario. El contador por destinatario **solo se crea si el `userId` existe y está pendiente** —un `userId` inventado solo consume el límite IP—, con expiración perezosa al leer, limpieza al acertar y tope de 10 000 entradas con expulsión de la más antigua. Almacenamiento en memoria por instancia (mismo patrón que el login): reiniciar pone los contadores a cero y con varias instancias el límite efectivo se multiplica; limitación aceptada en la demo, a menos que el equipo apruebe un almacén compartido.

## 7. Revocación de sesiones y recuperación ante fallos parciales

`POST /workers/:id/deactivate` opera en dos pasos **reanudables**:

1. Si la cuenta está activa: se evalúan bloqueos y se ejecuta la escritura condicional `isActive:true→false`. Si ya está desactivada, este paso se omite.
2. Revocación masiva idempotente (`updateMany`, motivo `account_deactivated`). Solo entonces `200`.

Si el paso 1 confirma y el 2 falla (`503`), la cuenta ya es inaccesible —`authenticate` exige `isActive` en cada petición— pero pueden quedar sesiones por revocar. **El reintento no vuelve a evaluar bloqueos**: la decisión de bloqueo se tomó antes del primer paso, y una visita creada después por la ventana de concurrencia (§8) no debe atrapar la recuperación; se reanuda solo el paso 2. Una visita de ese tipo queda visible para coordinación y se resuelve reasignándola en tareas posteriores, no bloqueando para siempre la desactivación. El éxito se comunica solo con ambos pasos confirmados.

## 8. Concurrencia asignación ↔ desactivación: garantías reales

- Hoy `createVisit` comprueba existencia, empresa y rol, pero **no `isActive`**. #222 añade la comprobación de actividad (cuentas pendientes y desactivadas no asignables).
- Aun así, leer `User` y escribir `Visit` son operaciones en colecciones distintas: **esa revalidación reduce la ventana, no garantiza atomicidad**. Entre la comprobación y la escritura, otra operación puede desactivar o asignar. No se presenta como barrera suficiente.
- Garantía exigible en #222: ningún camino posterior a una desactivación confirmada asigna la cuenta; el directorio y la autenticación la excluyen. La garantía fuerte entre documentos requeriría transacción (réplica) o revalidación dentro de la reserva atómica de S5; queda como limitación declarada y condición para S5-05/S5-08.

## 9. Dependencias entre tareas y compañeros

| Tarea | Responsable · revisor | Consume / exige |
|---|---|---|
| S4-13 #221 | Irene · Daniel | Identidad pendiente; habilita #222 |
| S4-14 #222 | Irene · Daniel | Exige #221 (provisión e invitación); lo consumen #223 y S5-04 |
| S4-15 #223 | Irene · Daniel | Exige #222 y **#215/S4-07 (Pablo)**: montaje y navegación donde vive la ruta |
| S4-07 #215 | Pablo · Alejandro | Aporta la navegación donde S4-15 cuelga `/trabajadores` |
| S4-10/11/12 | Alejandro · revisa Irene | `createAbsence` (#209) ya exige autor/coordinador activo de la empresa; el alta protegida no depende de #221 |
| S4-02 ya integrado | — | La consulta de afectados ya filtra por cuidador activo al crear la baja |
| S5-04 (Daniel) | Daniel · Alejandro | Agenda elegible «verificar al integrar: S4-02, S4-14»: necesita trabajadores activos del directorio |
| S5-07/S5-08/S5-09 (Pablo) | Revisa Irene | Candidatos/reasignación deben excluir pendientes y desactivados; S5-05 revalida al reservar |
| S7-19 | Familia | Reutiliza el formulario de invitación con rol `familiar` restringido en servidor (futura aprobación) |

## 10. Matriz de pruebas y aceptación

**#221:** pendiente sin hash ni sesión (login genérico); emisión/reemisión (solo huella, anterior anulada); activación única con barreras deterministas (activ×activ, activ×reemisión en ambos órdenes, borde exacto de caducidad con reloj de BD); contraseña 14 caracteres y 73 bytes rechazadas; precedencia HTTP completa; límites con `429` y contadores que no crecen con IDs inexistentes; token y contraseña ausentes de respuestas y de los caminos de log probados.
**#222:** listado por empresa sin desactivadas y con pendientes localizables; edición solo de nombre; `404` idéntico ajeno/inexistente; bloqueo D9 con `details` acotado; desactivación reanudable tras fallo simulado de revocación (sin reevaluar bloqueos); token vivo rechazado al instante tras desactivar; histórica intacta.
**#223:** listado/búsqueda con estados; formulario accesible sin empresa/rol editables; URL mostrada una sola vez y nunca persistida; conflicto de desactivación legible con salida; ciclo completo en navegador limpio sin consola.

## 11. Límites conocidos que se aceptarían con la ratificación

Sin índice de huella (localización por `_id`); límites en memoria por instancia; sin garantía transaccional asignación↔desactivación; sin reactivación; sin teléfono ni campos profesionales nuevos; enrolar `details` en errores sin pasar por el `errorHandler` central o ampliarlo (decisión de implementación). Canal de entrega manual en la demo; el correo transaccional queda fuera.

---

## Anexo — Versión breve para ratificación en GitHub

> **Propuesta para aprobar (S4-13/14/15).** Cuentas en cuatro estados derivables (pendiente sin invitar, pendiente invitada, activa, desactivada). La invitación es un token aleatorio de 32 bytes del que solo se guarda la huella SHA-256, vigente 24 h, una por cuenta; reemitir anula la anterior. Activar = una escritura condicional (huella + pendiente + caducidad según reloj de BD) que fija la contraseña —mínimo 15 caracteres y máximo 72 bytes UTF-8, bcrypt 12—, activa la cuenta y consume el enlace; rol y empresa los fija el servidor. Sin índice nuevo sobre la huella: basta el `_id`. Límites en memoria por instancia: 50/IP/15 min al emitir y activar, más 10 fallos/15 min solo para destinatarios pendientes reales (los IDs inventados no crean contadores). El enlace se entrega por canal privado y se muestra una sola vez; errores de enlace uniformes. En el directorio solo se edita el nombre; el listado incluye pendientes para reemitir y excluye desactivadas. «Sin resolver» = visita programada con fin posterior a ahora: bloquea la desactivación con detalle acotado de impedimentos. Desactivar es reanudable: si falla la revocación masiva, el reintento la completa sin reevaluar bloqueos, y el acceso ya estaba cortado porque la autenticación exige cuenta activa. La concurrencia asignación/desactivación entre colecciones no es atómica: se declara como limitación hasta la reserva de S5. Reactivar queda fuera. ¿Lo aprobamos así?
