# RF-15 · Solicitudes familiares (S8-13 / #304)

Incremento independiente aprobado individualmente por Irene. No consta ratificación de Pablo ni Daniel. El criterio completo sigue pendiente: el familiar solo puede seguir sus propias peticiones y coordinación puede resolverlas. Las solicitudes familiares están separadas del hilo operativo de #269.

## Contrato de consumo para #305

Estos ejemplos describen módulos internos del servidor; no fijan una ruta, un formato HTTP ni el modelo familiar. Daniel podrá conectar los formularios, reintentos y avisos en #305 cuando exista el contrato integrado.

| Operación | Ejemplo de entrada validada | Regla |
| --- | --- | --- |
| Crear | `{ subject: 'Cambio de horario', text: '¿Se puede revisar el horario?' }` | El estado inicial es `open` (abierta). La sesión verificada fija el autor y la empresa; el servidor resuelve el hogar mediante el vínculo vigente. |
| Pasar a revisión | `{ status: 'in_review', expectedVersion: 0 }` | Solo coordinación de la misma empresa. Válido desde `open`; no admite respuesta. |
| Resolver | `{ status: 'resolved', expectedVersion: 1, response: 'Horario revisado.' }` | Solo coordinación de la misma empresa. Válido desde `open` o `in_review`. Exige una respuesta no vacía, sin edición ni eliminación en este flujo. |

`server/src/validation/familyRequests.js` exporta `createFamilyRequestSchema` y `updateFamilyRequestSchema` (Zod). Asunto: 1–120 puntos de código Unicode. Texto y respuesta: 1–2.000. Se recortan extremos antes de medir, conservando el espacio interno y el texto literal. Los esquemas rechazan otros tipos y campos no admitidos, incluidos los que intentan determinar autor, hogar, empresa o trazabilidad. `expectedVersion` es la versión observada para detectar cambios; el cliente no fija la nueva versión. Pendiente acordar con Daniel la traducción a la API, la proyección y la presentación como texto literal en el portal.

`server/src/services/familyRequestRules.js` contiene `FAMILY_REQUEST_INITIAL_STATUS`, `getFamilyRequestAccessError` y `getFamilyRequestUpdateError`. Las funciones devuelven `null` si el caso evaluado es admisible o el número de error descrito abajo. Trabajan con identificadores canónicos, una identidad verificada y un recurso obtenido por el servidor, o con `null` si no existe. `hasActiveLink` solo puede proceder de una comprobación actual del vínculo entre ese autor y ese hogar. Nunca se toma del cliente ni se infiere de la sesión. Las reglas no leen datos ni escriben; las consultas reales tendrán que limitar el ámbito en la base de datos.

Se limita este incremento a una respuesta de resolución. Las fichas #304/#305 no concretan quién puede ver, conservar o gestionar una secuencia de respuestas de seguimiento. `resolved` es terminal; las peticiones y su autoría histórica permanecen aunque se revoque el vínculo familiar.

## Matriz F1: dos empresas

Datos ficticios reproducibles en `server/tests/family-request-rules.test.js`: empresas A y B, hogares A1, A2 y B1. La solicitud `request-a1` es de un familiar de A1. Preparar otro familiar vinculado a A1, uno de A2, otro de B1, coordinación de ambas empresas y un cuidador de A. La revocación se representa conservando la identidad y cambiando el hecho de vínculo vigente; no se simula una sesión nueva.

| Actor o caso | Listado y detalle | Crear o actualizar |
| --- | --- | --- |
| Autor de A1 con vínculo vigente | Solo sus peticiones con vínculo vigente, incluidas las respuestas; detalle permitido. | Puede crear para A1. Cambiar estado o responder: `403`. |
| Mismo autor tras revocar el vínculo | La petición sale del listado y el detalle devuelve `404`, incluso con sesión activa. | Crear para A1: `404` ante un hogar fuera de su ámbito. Si revocar gana la carrera, la creación no debe persistir. |
| Otro familiar con vínculo a A1 | No ve `request-a1` ni su respuesta; detalle `404`. | Puede crear su propia petición si tiene vínculo vigente. No puede modificar la ajena. |
| Familiar de A2 o B1 | No ve `request-a1`; detalle `404`. | No puede crear para A1; `404`. |
| Coordinación de A | Consulta las de su empresa aunque se revoque el vínculo del autor. | Puede tramitar y resolver; una transición o versión incompatible devuelve `409` después de comprobar el acceso. |
| Coordinación de B | No ve la solicitud de A; detalle `404`. | Actualizar la de A: `404`, incluso con versión obsoleta. |
| Cuidador o rol sin permiso | `403`. | `403` antes de comprobar pertenencia o conflicto. |
| Sesión inválida | `401` antes de consultar el recurso. | `401` antes de cualquier comprobación de rol, pertenencia o versión. |
| ID inexistente para un rol permitido | `404` indistinguible de un recurso ajeno. | `404`; no se revela un conflicto de estado o versión. |

## Dependencias y prueba real pendiente

- **#271/#272 (Irene) y #275 (Daniel):** confirmar cómo un vínculo familiar-persona resuelve el hogar y cómo el alta de una petición se coordina con la revocación. Verificar listado y detalle con dos empresas, dos familiares del mismo hogar y la misma sesión tras revocar. La evaluación pura no prueba la revocación efectiva. #273 y #274 aportan la proyección y la entrada familiar de RF-09.
- **#304 (Irene, revisión de Pablo):** ratificar persistencia, consultas y API. El historial de peticiones puede crecer y se consulta por separado en la bandeja familiar y la de coordinación: comparar una colección de solicitudes referenciadas con incrustar las peticiones en el hogar. Para la primera opción, evaluar un índice por empresa y autor para el listado propio (añadir hogar si la consulta real es por hogar), e índice por empresa y estado si la bandeja se filtra por estado; completar ambos con el orden real y el desempate de paginación. Al ser una sola respuesta acotada, considerar guardarla con la solicitud. No se han creado colecciones ni índices.
- **Concurrencia:** la resolución debe condicionar la escritura a la pertenencia y la versión de la solicitud, y confirmar juntos respuesta, estado, versión y autor y fecha del cambio. Probar dos escrituras con la misma versión y que la perdedora no deje cambios parciales. La prueba pura solo compara versiones observadas. No incluir contenido de solicitudes o respuestas en logs.
- **#305 (Daniel, revisión de Alejandro):** conectar formularios, reintentos y aviso y comprobar la respuesta tras recargar en una sesión familiar autorizada. Mantener el hilo de #269 fuera del JSON y la pantalla familiar.

## Verificación

Desde `server/`, con Node 24.24.0:

- `npm test -- tests/family-requests-validation.test.js`: RED con 5 fallos esperados; GREEN 37/37.
- `npm test -- tests/family-request-rules.test.js`: RED con 29 fallos esperados; GREEN 35/35.
- `MONGODB_TEST_URI=mongodb://127.0.0.1:27017 npm test`: 708/708 en 58 archivos con MongoDB 8.0.40 aislado. `npm run lint` y `git diff --check`: correctos.
- Las 72 pruebas dirigidas son puras. La suite general con MongoDB aislado verifica la regresión del servidor existente, no escrituras de #304.
