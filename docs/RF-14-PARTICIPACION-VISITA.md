# RF-14 · Participación en la visita (S7-14 / #284)

Entrega independiente: el control de grado de ayuda de una actividad y sus pruebas con un doble. `develop` (`e1c5ea0`) aún no tiene el checklist de #277, la escritura de #278 ni el resumen familiar de RF-09. El control no está montado en una ruta de producción.

## Consumo interno

`ActivityAssistanceField` (`client/src/features/visits/ActivityAssistanceField.jsx`) se monta dentro de la actividad. El checklist autorizado usa `mode="edit"` y le pasa el borrador y `onChange`; coordinación usa `mode="read"` y le pasa únicamente el valor confirmado. Sin un modo interno reconocido no renderiza. El modo de React no acredita el rol, la empresa ni la titularidad.

La vista interna pasa `eligible` solo si la actividad ya consta como realizada y es elegible según el contrato de integración. Si es pendiente, el control queda bloqueado y no muestra ningún grado previo. La posibilidad de acreditar la realización y registrar el grado juntos depende de la transición autorizada por #278; este incremento no la anticipa.

| Interacción | Comportamiento |
| --- | --- |
| Leer sin grado | «Sin registrar»; no se infiere que la actividad fuera autónoma. |
| Dejar el grado intacto al editar | El control no emite un cambio inicial. La vista omite el grado al guardar. |
| Seleccionar «Sin registrar» para retirar un grado | `onChange(null)` actualiza el borrador; la retirada requiere confirmación de la escritura. |
| Seleccionar un grado | `onChange` comunica `autonomous`, `partial` o `total`. Describe la ayuda de esa actividad. |
| Guardar la actividad | El checklist conserva por separado el borrador y el último valor confirmado. `isSaving` bloquea el selector mientras guarda y `saveFailed` anuncia el rechazo. Un rechazo no confirma el borrador. |

Estos son valores de consumo del componente, sin nombre de campo HTTP ni endpoint. Irene aprobó individualmente la semántica y el selector nativo. Quedan pendientes la ratificación de Daniel sobre la propuesta documentada en [#283](https://github.com/ifonlob/Cuidalia/issues/283) y la confirmación de Pablo sobre la escritura.

## Matriz de aceptación

| Caso | Evidencia independiente | Integración pendiente |
| --- | --- | --- |
| Trabajador elige los tres grados, conserva o retira | Selector nativo y doble: valores exactos, omisión y `null` diferenciados. | Montar en #277. Confirmar con #283/#278 que guardar y recargar mantienen el resultado, incluso para registros anteriores sin grado. |
| Actividad pendiente, rechazo o guardado en curso | Selector bloqueado cuando procede. El fallo conserva el borrador para reintentar y la revisión mantiene el último valor confirmado. | #278 comprueba estado, elegibilidad, transición, titular vigente, empresa y versión, y acredita atomicidad y concurrencia con MongoDB aislado. |
| Coordinación consulta tras releer | Lectura sin controles de edición, a partir de una nueva lectura del doble en memoria. | Conectar la revisión interna de #279 y verificar tras recargar con una sesión real de coordinación. |
| El grado de una tarea compartible no llega a la familia | Un modo no interno no renderiza el componente. Esta prueba solo cubre la interfaz del control. | En RF-09 (#273–#275), comprobar la lista explícita de campos de la proyección F1 en el **JSON real** y comprobar por separado la **pantalla familiar** con un vínculo válido. La tarea compartible puede aparecer; su grado no. |

## Comprobaciones del incremento

Desde `client/` con Node 24.24.0:

- `npm test -- src/features/visits/ActivityAssistanceField.test.jsx`: RED observado por falta del control; GREEN **13/13**.
- `npm test`: **171/171** en 19 archivos. `npm run lint`, `npm run build` y `git diff --check`: correctos.
- Chromium e Impeccable: capturas de la página aislada a **1440×900**, **768×900** y **390×844**, sin corte horizontal observado. A 390 px, el selector editable mide 320×44 px y el texto seleccionado tiene contraste 17,83:1. Con `Tab`, flecha y `Enter` se comprobó el foco visible de 2 px, la selección y el rechazo sin cambio en la revisión. El árbol de accesibilidad mostró la etiqueta y el bloqueo de la actividad pendiente.

El arnés visual usó actividades ficticias y se retiró. No se ejecutó una recarga contra la API, MongoDB ni una sesión familiar: esos resultados quedan abiertos en #284.
