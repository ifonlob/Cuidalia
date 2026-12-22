# RF-14 · Grado de ayuda por actividad (S7-13 / #283)

Contrato del validador independiente aprobado individualmente por Irene. El grado describe la ayuda que se prestó en una actividad concreta de una visita; no es una puntuación general de autonomía ni una evaluación clínica. El [registro de la decisión](DECISIONES.md#2026-12-22--283--rf-14--grado-de-ayuda-por-actividad) distingue esa aprobación de la ratificación de Daniel sobre la semántica y la confirmación de Pablo sobre #278, ambas pendientes.

## Valor que valida #283

`activityAssistanceSchema`, de `server/src/validation/activityAssistance.js`, es un esquema Zod reutilizable. Conserva los valores admitidos sin coerción, recorte, cambio de mayúsculas ni valor por defecto.

| Entrada | Significado y efecto previsto en #278 |
| --- | --- |
| Campo omitido (en JavaScript, `undefined` como valor aislado) | No cambiar el grado previo. Un registro anterior que carece de grado sigue «Sin registrar». |
| `null` | Solicitar la retirada explícita del grado. Tras una escritura válida, mostrar «Sin registrar». |
| `autonomous` | Autónoma: no se prestó ayuda en esa actividad. |
| `partial` | Ayuda parcial en esa actividad. |
| `total` | Ayuda total en esa actividad. |
| Cualquier otro valor o tipo | Rechazo de validación; una petición inválida no debe modificar el resultado ni su grado en #278. |

«Sin registrar» es ausencia de información. No es un valor textual admitido, un cuarto grado ni un resultado del checklist. El esquema no prescribe si MongoDB representa la ausencia con un campo que falta o con `null`.

Ejemplo de composición en servidor, sin definir un nombre de campo público ni una ruta HTTP:

```js
import { z } from 'zod'
import { activityAssistanceSchema } from './src/validation/activityAssistance.js'

const exampleSchema = z.strictObject({ assistance: activityAssistanceSchema })

exampleSchema.parse({})                         // {}
exampleSchema.parse({ assistance: null })       // { assistance: null }
exampleSchema.parse({ assistance: 'partial' })  // { assistance: 'partial' }
```

La escritura debe usar datos validados y distinguir esas tres entradas. El esquema no decide si la actividad es elegible, no abre una conexión y no escribe.

## Matriz V2

Partir del ejemplo [V2 de S7](PLANIFICACION_SPRINTS.md#L1629): visita asignada, actividad compartible realizada y otra interna pendiente. Para las comprobaciones de escritura, preparar un titular alternativo de la misma empresa y otra empresa ficticia.

| Escenario | Resultado esperado | Evidencia |
| --- | --- | --- |
| Enviar `autonomous`, `partial` o `total` | Aceptar exactamente el valor. La operación real debe conservarlo al releer. | Validación unitaria verificada; persistencia pendiente de #278. |
| Registro previo sin grado; edición que omite el campo | Mostrar «Sin registrar» en el primero y conservar cualquier grado anterior en la edición. | El esquema conserva la omisión; lectura y escritura pendientes de #278/#284. |
| Una actividad realizada ya tiene `partial`; enviar `null` | El esquema conserva `null`; la escritura válida retira el grado, sin cambiar el resultado por el mero hecho de retirarlo. | Validación unitaria verificada; escritura pendiente de #278. |
| Cadena desconocida, vacía, con espacios, mayúsculas distintas, número, booleano, array u objeto | Rechazar el valor sin coerción ni mutación del input. #278 no debe guardar ningún cambio. | Validación unitaria verificada; ausencia de escritura pendiente de #278. |
| Actividad pendiente o no elegible | No puede quedar con grado registrado. Si la escritura acredita una transición válida a realizada, ambos valores se pueden guardar juntos. | Pendiente de la operación real de #278. |
| Titular incorrecto, titular sustituido o empresa ajena | No guardar; aplicar el `404` uniforme que corresponde a un recurso ajeno o inexistente para un rol permitido. | Pendiente de #278 y datos de dos empresas. |
| Actividad de visita cerrada o versión obsoleta | Una vez confirmado el ámbito, aplicar el conflicto previsto por el contrato de escritura, sin cambios parciales. | Pendiente de #278. |
| Dos escrituras incompatibles con la misma versión | Acreditar que la escritura ganadora conserva juntos resultado y grado y la otra no los sobrescribe. | Pendiente de #278 con MongoDB real aislado. |
| Tarea compartible con grado | El dato queda en la revisión interna; verificar ausencia en el JSON y la pantalla familiar aunque el vínculo sea válido. | Pendiente de #284 y de la proyección real de RF-09. |

## Frontera con #278 y #284

La frontera propuesta para #278, pendiente de confirmación por Pablo, sitúa las comprobaciones de identidad, rol, empresa, titularidad, estado, versión y elegibilidad en el servidor, sin confiar en una bandera del cliente. El estado persistido o la transición autorizada a realizada da la evidencia de elegibilidad. Resultado y grado deben actualizarse juntos; si una condición falla, no cambia ninguno. Se mantienen las precedencias de D9/D11: autorización antes de revelar un conflicto de estado. El contrato de #278 concretará ruta, campos públicos, respuestas y almacenamiento.

#284 consumirá el resultado autorizado y probará el control y la recarga. Compartir la tarea con un familiar no autoriza a compartir el grado. No se ha modificado `Visit`, añadido rutas ni implementado persistencia o proyección familiar en este incremento.

## Verificación del incremento independiente

Desde `server/`, con Node 24.24.0:

- `npm test -- tests/activity-assistance.test.js`: **RED 5 fallos** porque la validación aún no admitía grados acordados ni ausencia; **GREEN 16/16**.
- `MONGODB_TEST_URI=mongodb://127.0.0.1:27017 npm test`: **652/652**, 57 archivos, con MongoDB 8.0.40 aislado para las suites de persistencia existentes.
- `npm run lint` y `git diff --check`: correctos.

Las unitarias de #283 no usan MongoDB. La suite general no acredita la persistencia, la concurrencia, el aislamiento ni la privacidad de la futura escritura del grado. #283 sigue parcial hasta comprobar el contrato integrado con #278; la aceptación de pantalla y privacidad es #284.
