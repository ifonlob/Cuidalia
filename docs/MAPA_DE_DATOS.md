# CUIDALIA - mapa conceptual de datos del MVP

## Entidades necesarias para el MVP

- **User**: cuenta de `coordinador` o `cuidador`. El teléfono y el perfil ampliado se aplazan hasta que una funcionalidad los necesite.
- **AuthSession**: sesión revocable de un `User`, identificada por `sid` en el JWT de acceso. Mantiene la huella vigente y el historial de huellas consumidas en un único documento.
- **AssistedPerson**: persona atendida a la que corresponde un servicio. Puede tener muchas visitas. Para el MVP solo se guarda la información ficticia estrictamente necesaria para identificar el servicio.
- **Visit**: servicio programado. Pertenece a una persona atendida y se asigna a un cuidador. Es la entidad consultada por el cuadrante y la comprobación de solapamientos horarios.
- **SubstitutionRequest**: solicitud de sustitución asociada a una visita. La solicita un coordinador, propone un cuidador y registra la aceptación de ese cuidador. Mantiene el estado y la trazabilidad del proceso.

## Modelos de RF-01

Este apartado describe el esquema acordado, no modelos ya implementados. Véanse la [justificación](DECISIONES.md#persistencia-de-rf-01--102-y-122) y las [operaciones de persistencia](RF-01-PERSISTENCIA.md).

### User

| Campo | Tipo | Restricción o finalidad |
| --- | --- | --- |
| `_id` | `ObjectId` | Identificador único generado por MongoDB. |
| `name` | `String` | Obligatorio, sin espacios sobrantes al principio ni al final. |
| `email` | `String` | Obligatorio, usa `trim().toLowerCase()` e índice único global `{ email: 1 }`. |
| `passwordHash` | `String` | Obligatorio, excluido de las consultas por defecto (`select: false`). Solo se selecciona expresamente en las operaciones que lo necesitan. |
| `role` | `String` | Uno de `coordinador` o `cuidador`. |
| `companyId` | `ObjectId` | Obligatorio. Pertenece a la empresa asignada por el servidor; no requiere un modelo de administración de empresas para el MVP. |
| `isActive` | `Boolean` | Obligatorio, `true` por defecto. |
| `createdAt`, `updatedAt` | `Date` | Gestionados automáticamente. |

### AuthSession

| Campo | Tipo | Restricción o finalidad |
| --- | --- | --- |
| `_id` | `ObjectId` | Identificador único generado por MongoDB. |
| `userId` | `ObjectId` | Referencia obligatoria al `User` propietario. |
| `currentRefreshHash` | `String` | Huella SHA-256 en hexadecimal del refresh vigente. No se almacena el refresh original. |
| `consumedRefreshHashes` | `String[]` | Empieza vacío; conserva todas las huellas consumidas, hasta el límite de rotaciones acordado. |
| `csrfToken` | `String` | CSRF estable y recuperable de la sesión. Excluido de las consultas ordinarias y de las respuestas no autorizadas. |
| `expiresAt` | `Date` | Caducidad absoluta fijada al iniciar sesión; la rotación no la cambia. |
| `revokedAt` | `Date` o `null` | `null` al crear la sesión; fecha irreversible al revocarla. |
| `revocationReason` | `String` o `null` | `null` al crear la sesión; motivo interno `logout`, `refresh_reuse` o `rotation_limit` al revocarla. |
| `createdAt`, `updatedAt` | `Date` | Gestionados automáticamente. |

**Índices:** `_id` (nativo, búsqueda por `sid`), `userId` (sesiones de un usuario), `currentRefreshHash` (único, búsqueda de huella vigente), `consumedRefreshHashes` (multikey, búsqueda de huellas consumidas) y `expiresAt` (TTL con `expireAfterSeconds: 0`). La limpieza TTL no es inmediata: las operaciones siempre comprueban `expiresAt`. Una sesión revocada se conserva con sus huellas hasta que la elimine el TTL.

No se almacena `status`. Una sesión está activa si `revokedAt` es `null` y `expiresAt > ahora`; está revocada si tiene `revokedAt` y caducada si `expiresAt <= ahora`. Las dos últimas condiciones pueden coexistir: se aplica la precedencia de [D11](DECISIONES.md#códigos-401-y-precedencia-d11). Si el documento ya no existe, no se presupone que se pueda recuperar su último estado.

## Relaciones del MVP

| Relación                                         | Cardinalidad                                   | Decisión                                                               | Consulta que la justifica                                                                      |
| ------------------------------------------------ | ---------------------------------------------- | ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| User -> AuthSession                              | 1:N                                            | Referencia desde `AuthSession` a `User`; el access referencia la sesión vía `sid`. | Comprobar sesión y titular en cada petición protegida y revocar una sesión sin afectar a las demás. |
| User (cuidador) -> Visit                         | 1:N                                            | Referencia desde Visit a User                                          | Buscar los servicios de un cuidador y comprobar solapamientos por intervalo temporal.          |
| AssistedPerson -> Visit                          | 1:N                                            | Referencia desde Visit a AssistedPerson                                | Consultar cuadrantes/visitas de una persona atendida sin duplicar la ficha en cada visita.     |
| Visit -> SubstitutionRequest                     | 1:N histórico como máximo una abierta a la vez | Referencia desde SubstitutionRequest a Visit                           | Consultar la solicitud vigente y conservar el histórico sin arrays crecientes dentro de Visit. |
| User (coordinador) -> SubstitutionRequest        | 1:N                                            | Referencia desde SubstitutionRequest al solicitante                    | Auditar qué coordinador inició el proceso.                                                     |
| User (cuidador propuesto) -> SubstitutionRequest | 1:N                                            | Referencia desde SubstitutionRequest al candidato                      | Mostrar al trabajador solo sus propuestas pendientes.                                          |
| User (cuidador) -> User profile (aplazado)       | 1:1                                            | Perfil incrustado si sus datos son acotados y se leen junto al usuario | Cargar cuenta y datos básicos del trabajador en una lectura, si se incorpora el perfil.          |

## Aislamiento y propiedad de los datos

- **Coordinador:** puede operar sobre servicios y solicitudes dentro de su `companyId`, según los permisos del rol.
- **Cuidador:** puede consultar sus propios servicios y consultar o aceptar propuestas de su empresa dirigidas a su cuenta, según los permisos y estado del recurso. No puede listar todos los usuarios ni consultar recursos de otros cuidadores.
- **Persona atendida:** no necesita cuenta de acceso en el MVP. Su ficha contiene únicamente datos ficticios mínimos.
- **Familiar:** fuera del MVP no habilitar rol, endpoints ni acceso a datos en esta versión.

El MVP representa **una sola empresa de demostración** identificada mediante un `companyId` estable asignado por el servidor. No hay alta de empresas, selector ni administración multiempresa. Solo los datos de prueba pueden representar una segunda empresa para comprobar el aislamiento.

Usuario, empresa y sesión usan `ObjectId` en MongoDB y se representan como strings cuando se exponen por HTTP o en claims. `sub` identifica al usuario y `sid` a la sesión. Esto no hace que `companyId` sea un claim ni obliga a incluirlo en el objeto público del usuario.

El backend obtiene identidad, rol y `companyId` del usuario autenticado y establece el ámbito de las lecturas y escrituras de visitas, personas atendidas y solicitudes; no acepta un ámbito decidido por el cliente. Cada issue de dominio concretará cómo se obtiene ese ámbito en sus consultas y relaciones. Para operaciones por ID, un recurso ajeno y uno inexistente devuelven el mismo `404`; solo se comprueba un conflicto de estado (`409`) sobre recursos autorizados. Véase [D9 y D11](DECISIONES.md).

## Fuera del modelo MVP

No crear todavía `Notification`, fichajes, tareas, medicación, patologías, chat, familiares autorizados, geolocalización ni preferencias de compatibilidad.
