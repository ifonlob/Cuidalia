# RF-01 · Contrato interno de persistencia

Acuerdo entre Pablo e Irene para [#102](https://github.com/ifonlob/Cuidalia/issues/102), documentado en [#122](https://github.com/ifonlob/Cuidalia/issues/122). Describe el comportamiento que se implementará, no interfaces ya disponibles. La [decisión y sus motivos](DECISIONES.md#persistencia-de-rf-01--102-y-122) y los [campos, relaciones e índices](MAPA_DE_DATOS.md#modelos-de-rf-01) tienen sus propias secciones. Los nombres de las operaciones son orientativos, no obligan a introducir un repositorio genérico.

## Responsabilidades

| Responsable | Entregables |
| --- | --- |
| **Pablo · persistencia** | Esquemas y modelos Mongoose, campos e índices, seeds, proyecciones, operaciones concretas y sus garantías atómicas. Pruebas contra MongoDB real aislado. |
| **Irene · backend** | Validar peticiones, comprobar credenciales, generar y verificar JWT, generar el refresh, coordinar login, refresh y logout, aplicar permisos y traducir los resultados internos a HTTP. |
| **Pablo e Irene** | Acordar una única utilidad por responsabilidad criptográfica, compartir los casos de prueba de concurrencia y revisar que las credenciales no lleguen a registros ni a respuestas no autorizadas. |

## Usuarios

| Operación | Entrada | Resultado esperado |
| --- | --- | --- |
| `findUserForLogin(email)` | Email validado y normalizado con la misma regla que usan creación y seeds. | Usuario y datos necesarios para verificar el login, con `passwordHash` seleccionado explícitamente, o cuenta inexistente. Una cuenta inactiva sigue siendo un resultado que Irene debe tratar como credenciales inválidas. |
| `findUserById(userId)` | `ObjectId` validado en el límite de entrada pertinente. | Identidad, rol, empresa y estado activo, sin hash, o cuenta inexistente. El backend construye expresamente el objeto público; no serializa el documento Mongoose. |
| `createUser(data)` | Datos validados del modelo, incluido un `passwordHash` ya generado. | Identidad creada, sin hash, o conflicto de unicidad confirmado por MongoDB. El modelo no genera ni repite el hash. No es un endpoint de registro público. |

La misma normalización de email se aplica a creación, seeds, búsqueda de login y futuros cambios de email. Creación y seeds usan la utilidad acordada `hashPassword`; el login usa `verifyPassword`, incluida la comparación con hash ficticio cuando no hay cuenta, según D11. Se mantiene bcrypt con coste inicial 12 sujeto a medición. La contraseña no se transforma y se rechaza si supera 72 bytes UTF-8. Solo el flujo autorizado de verificación lee `passwordHash`.

Los seeds serán repetibles sin duplicar usuarios ni sobrescribir innecesariamente cuentas existentes: un coordinador activo, dos cuidadores activos de la misma empresa y un usuario inactivo. La segunda empresa y su usuario se añaden solo en pruebas de aislamiento. Se usan exclusivamente datos y credenciales ficticios de desarrollo o pruebas.

## Sesiones

| Operación | Entrada | Resultado esperado |
| --- | --- | --- |
| `createSession(data)` | Usuario, huella inicial, CSRF y vencimiento absoluto. | Sesión nueva sin historial ni revocación. En caso de colisión o fallo de escritura no se emiten credenciales. |
| `findSessionById(sessionId)` | ID validado de un JWT previamente verificado. | Titular y estado necesario para autorización, sin hashes ni CSRF, o sesión inexistente. La consulta no devuelve exclusivamente sesiones activas: Irene necesita comprobar la precedencia de estados. |
| `findSessionByRefreshHash(hash, options)` | Huella de la credencial presentada. Opción de seleccionar explícitamente el CSRF solo para los flujos que lo requieren. | Sesión identificada y coincidencia `vigente` o `consumida`, o huella desconocida. Las lecturas ordinarias no devuelven el CSRF. |
| `rotateRefreshToken(data)` | Sesión identificada, huella vigente esperada, nueva huella y referencia temporal, tras superar origen, CSRF y las comprobaciones aplicables. | Rotación confirmada, revocación confirmada por límite o escritura no aplicada. Si no se aplicó, se debe distinguir el estado actual y el tipo de coincidencia antes de decidir si hay reutilización; no se presume a partir de un fallo de condición. |
| `revokeSession(sessionId, reason, conditions)` | ID y motivo controlado, tras superar los controles aplicables. Huella presentada para condicionar una revocación por reutilización o por límite. | Revocación confirmada o ninguna transición si la sesión ya está revocada, caducada, no existe o no cumple la condición del motivo. No sobrescribe fecha ni motivo. La reutilización exige que la huella figure como consumida; el límite se aplica según el apartado siguiente. |

Irene genera el refresh con 32 bytes de aleatoriedad criptográfica y calcula la huella SHA-256 de la misma representación que se verificará al recibirlo. Solo las huellas llegan a persistencia; el refresh original se entrega exclusivamente en la cookie acordada. El CSRF, aunque recuperable conforme a D5, no aparece en consultas ordinarias, registros ni respuestas fuera del flujo autorizado.

### Rotación, límite y carreras

- **Rotación:** una única escritura condicional sobre `AuthSession` comprueba ID, ausencia de revocación, expiración absoluta, huella vigente esperada e historial por debajo del límite. Sustituye la huella vigente y añade la antigua al historial en esa misma escritura. No extiende `expiresAt` ni emite credenciales antes de la confirmación. Si falla el índice único, no se deja una rotación parcial ni se emiten credenciales inconsistentes.
- **Límite:** antes de la primera rotación el historial está vacío. Se permite que la rotación número 2.048 lo lleve a 2.048 entradas. Una solicitud válida posterior con la huella todavía vigente no rota: se revoca mediante una escritura condicional que vuelve a comprobar sesión activa, huella vigente y límite alcanzado. El motivo interno es `rotation_limit`. No se añade ni se elimina ninguna huella. Dos solicitudes concurrentes no pueden sobrepasar el máximo. El valor se configura en un solo lugar.
- **Condición no satisfecha:** volver a consultar para distinguir cambio de huella, revocación, caducidad o desaparición. Con origen y CSRF válidos, una huella consumida de una sesión aún activa aplica la revocación por `refresh_reuse`, no la del límite. Una huella desconocida no modifica ninguna sesión. Una excepción de MongoDB no equivale a una condición no satisfecha.
- **Logout:** se localiza tanto por huella vigente como consumida. Tras validar los controles del flujo, solo cambia una sesión activa y la transición es irreversible. Si gana el logout, ninguna renovación puede escribir; si gana el refresh, el logout aún puede revocar esa sesión por la huella consumida. Una sesión revocada no recupera validez aunque se entregue una respuesta tardía.

### Resultados internos y fallos

Ausencia de sesión, huella desconocida, caducidad, revocación, límite y conflicto de unicidad son resultados distinguibles. No se convierte indisponibilidad de MongoDB en ausencia, credenciales incorrectas ni expiración. No se registran secretos, credenciales, hashes ni errores sin filtrar que puedan contenerlos. Los resultados internos no son nuevos códigos HTTP: el estado y código públicos para `rotation_limit`, la respuesta del cliente en ese caso y la política de *rate limiting* de `refresh` quedan pendientes con Dani. No cambia el [contrato HTTP ya acordado](DECISIONES.md#contrato-mínimo-de-endpoints).

## Comprobaciones previstas

- **Usuarios:** creación, email normalizado en seeds y búsquedas, convergencia de creaciones concurrentes al mismo índice único, índice listo antes de probar duplicados, roles inválidos, hash generado una sola vez, rechazo por bytes y proyecciones que no exponen `passwordHash`. Reejecutar seeds sin duplicación ni cambios innecesarios.
- **Sesiones:** relación con usuario, lecturas por ID y por huella vigente o consumida, historial íntegro tras rotar y acceso ordinario sin CSRF ni huellas. Comprobar expiración con reloj controlado mientras el documento todavía existe y que `expiresAt` no cambia al renovar.
- **Escrituras:** un único consumo exitoso ante renovaciones simultáneas; detección de cualquier huella consumida; no modificar ninguna sesión con una huella desconocida; no sobrescribir una revocación confirmada; probar ambos órdenes de refresh y logout. Desde 2.047 rotaciones, probar que la 2.048 puede completarse, que no se supera el límite con peticiones concurrentes y que una solicitud posterior válida con la huella vigente revoca sin recortar el historial ni emitir credenciales. Probar también el fallo de unicidad sin cambios parciales.
- **Integración con Irene y QA:** origen o CSRF inválidos no modifican sesiones; una indisponibilidad no se interpreta como una sesión inválida. El aislamiento por empresa se verifica en las consultas de dominio correspondientes, con una segunda empresa solo en las pruebas.

Las pruebas de concurrencia usan MongoDB real aislado, no mocks de Mongoose. Este diseño no requiere un *replica set* solo para probar la atomicidad de un documento. Los tests no apuntarán a bases compartidas ni de producción.
