# RF-03 · Contrato interno de persistencia de bajas (S4-01)

Describe lo implementado en S4-01 (Irene, revisión Daniel): el modelo `CaregiverAbsence` y la operación `createAbsence`. Es la interfaz mínima que consumirán S4-02 (consulta de visitas afectadas) y S4-11 (endpoint HTTP de Alejandro, subtarea S4-10/S4-11). No define rutas HTTP ni DTO: eso corresponde a S4-10.

## Modelo

Colección independiente de bajas. Cada documento guarda solo el intervalo operativo, sin diagnósticos ni información clínica (Mongoose descarta en modo estricto cualquier campo ajeno al esquema).

| Campo | Tipo | Restricción |
| --- | --- | --- |
| `_id` | `ObjectId` | Generado por MongoDB. |
| `companyId` | `ObjectId` | Obligatorio. Empresa de la baja, procedente del contexto de identidad verificado. |
| `caregiverId` | `ObjectId` (ref. `User`) | Obligatorio. Cuidador afectado. |
| `recordedById` | `ObjectId` (ref. `User`) | Obligatorio. Autor del registro, procedente de la identidad verificada. |
| `startAt` | `Date` | Obligatorio. Inicio del intervalo semiabierto `[startAt, endAt)`, en UTC. |
| `endAt` | `Date` | Obligatorio. Debe ser posterior a `startAt`. |
| `createdAt`, `updatedAt` | `Date` | Gestionados automáticamente (`timestamps: true`). |

**Índice:** `{ companyId: 1, caregiverId: 1, startAt: 1 }`, no único y sin TTL. Apoya la consulta prevista en S4-02 (bajas de un cuidador en una empresa con `startAt` anterior al fin de la visita buscada) y la lectura de bajas de un cuidador ordenadas por inicio. No es único porque el ejemplo B1 admite que una visita quede afectada por más de una baja; no se elimina nada por TTL porque el histórico lo necesitan requisitos posteriores.

## Operación de persistencia

```js
// server/src/services/absences.js
const created = await createAbsence({
  companyId,     // ObjectId: empresa del autor verificado, nunca del cliente
  caregiverId,   // ObjectId: cuidador afectado
  recordedById,  // ObjectId: usuario autenticado que registra la baja
  startAt,       // Date (instante UTC; Europe/Madrid es solo presentación)
  endAt,         // Date, estrictamente posterior a startAt
})
// Devuelve un objeto plano:
// { _id, companyId, caregiverId, recordedById, startAt, endAt, createdAt, updatedAt }
```

Antes de escribir, la operación lee ambos usuarios en MongoDB y comprueba: el cuidador existe, tiene rol `cuidador`, está activo y su `companyId` coincide con el de la operación; el autor existe, tiene rol `coordinador`, está activo y pertenece a esa empresa. El modelo comprueba además obligatoriedad, tipos (`ObjectId`/`Date` válidos) y `endAt > startAt`. Si todo pasa, crea el documento y devuelve la proyección anterior; la escritura queda confirmada porque se devuelve el documento creado por MongoDB.

### Rechazos de dominio (sin escritura)

El error es una instancia de `Error` con `code`, al estilo de `createVisit`:

| `code` | Causa |
| --- | --- |
| `REFERENCE_NOT_FOUND` | El cuidador o el autor no existe. |
| `REFERENCE_COMPANY_MISMATCH` | Cuidador o autor de otra empresa. |
| `INVALID_CAREGIVER_ROLE` | El titular no tiene rol `cuidador`. |
| `INACTIVE_CAREGIVER` | El cuidador está inactivo. |
| `INVALID_AUTHOR_ROLE` | El autor no tiene rol `coordinador`. |
| `INACTIVE_AUTHOR` | El autor está inactivo. |

Un intervalo vacío o invertido, una fecha inválida o un identificador no válido rechazan en el modelo (error de validación de Mongoose), también sin escritura.

### Fallos de infraestructura

Un fallo de MongoDB (p. ej. `MongoNotConnectedError`) se propaga tal cual: nunca se traduce a «referencia no encontrada» ni a éxito. La capa HTTP de S4-11 debe distinguirlo de los rechazos de dominio anteriores.

## Invariantes y limitaciones

- Intervalo semiabierto `[startAt, endAt)`: dos intervalos que se tocan en un extremo no se solapan. Instantes en UTC; la conversión desde Europe/Madrid ocurre en la capa que recoge la entrada.
- Una baja solapada con otra del mismo cuidador es válida: no hay prohibición de solapamiento ni índice único.
- Las comprobaciones previas no forman una transacción: si un usuario se desactivara entre la lectura y la escritura, la baja podría persistirse igualmente. S4-11 no debe atribuir a esta comprobación garantías de atomicidad; si una operación futura necesita esa garantía, debe revalidar o usar escritura condicional.
- La baja no guarda estado: no hay modificación ni finalización anticipada en S4-01. El histórico se conserva íntegro.

## Doble de persistencia para S4-11

Alejandro puede avanzar el endpoint inyectando un doble con la misma firma:

```js
const fakeAbsences = {
  async createAbsence(data) {
    if (data.caregiverId === FORBIDDEN_ID) {
      const error = new Error('El cuidador de la baja no existe.')
      error.code = 'REFERENCE_NOT_FOUND'
      throw error
    }
    return { _id: new Types.ObjectId(), ...data, createdAt: new Date(), updatedAt: new Date() }
  },
}
```

El doble reproduce el contrato (éxito o `Error` con `code`); la verificación contra MongoDB real queda en la suite de S4-01 (`server/tests/absence-persistence.test.js`), que incluye el ejemplo B1 (14/01/2027 09:00–12:00 Europe/Madrid = `2027-01-14T08:00:00.000Z`–`11:00:00.000Z`), los cruces de empresa y el índice real.
