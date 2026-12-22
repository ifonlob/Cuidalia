# RF-15 · Conversación interna (S6-20 / #269)

Primer incremento independiente, aprobado individualmente por Irene. El hilo operativo de una visita permanece separado de las solicitudes familiares de #304 y #305. La interfaz se ha comprobado con mensajes ficticios; no está conectada a rutas ni a almacenamiento.

## Consumo del componente

`VisitConversation` (`client/src/features/visits/VisitConversation.jsx`) recibe:

- `status`: `loading`, `ready` o `error`. Solo `ready` muestra mensajes. Si falla la actualización, la interfaz oculta la lista anterior e invita a reintentar.
- `messages`: lista ya ordenada por la vista que lo monta. Cada elemento trae `id` estable, `author` como texto, `date` como instante ISO válido y `text` como texto plano. La interfaz conserva el orden recibido, muestra la fecha en `Europe/Madrid` y respeta los saltos de línea. No convierte etiquetas en HTML.
- `onRefresh`: acción manual de la vista. Esa vista inicia la carga, entrega la nueva lista y comunica el error. El botón conserva el foco durante la carga y no vuelve a solicitarla mientras está en curso.

Esto describe las propiedades de React, no campos HTTP. La futura vista debe reemplazar o descartar los resultados al cambiar visita o sesión y al recibir una denegación. El componente no comprueba autorización. El envío y los controles de paginación esperan al contrato de servidor.

## Propuesta para ratificación antes del backend

Irene aprobó individualmente que el nuevo titular lea desde el inicio de su asignación vigente y que el anterior pierda acceso, conservando su autoría histórica. También aprobó la propuesta de texto, autoría, orden, paginación y colección separada. No consta ratificación del equipo ni confirmación de Alejandro sobre el dato persistido que delimita la asignación y la coordinación con #259. No se ha modificado `DECISIONES.md`.

| Grupo | Propuesta y decisión pendiente |
| --- | --- |
| Participantes y reasignación | Coordinación de la empresa y trabajador titular **vigente** de la visita, con comprobación en cada lectura y escritura; sin acceso familiar. Al reasignar, el anterior pierde acceso y conserva su autoría histórica. Por minimización, proponer que el nuevo trabajador lea desde el inicio de su asignación vigente; la alternativa es el historial completo cuando el equipo justifique la continuidad operativa. Confirmar con Alejandro el dato persistido que delimita una asignación y cómo evitar aceptar una escritura concurrente del titular saliente. |
| Autoría y límites | Autor y empresa derivados de la sesión verificada y de la visita; fecha del servidor. Proponer un cuerpo estricto de solo texto: tras recortar extremos, de 1 a 2.000 puntos de código Unicode, conservando saltos de línea internos. Rechazar tipos, campos extra y autor, empresa o fecha enviados por el cliente. Confirmar el límite y el dato mínimo de autor visible en el hilo. |
| Persistencia, orden y página | Comparar incrustar frente a referenciar: el historial puede crecer y se lee por páginas independientes, por lo que se propone una colección de mensajes vinculados a la visita. La consulta de coordinación filtra por empresa y visita; el índice candidato es `(empresa, visita, fecha, id)`. Proponer las 25 entradas más recientes de inicio, máximo 50 por página, cursor por fecha e ID y presentación ascendente dentro de cada página. Si se restringe por asignación, justificar el índice de esa consulta una vez acordada la frontera. |

D9/D11 se mantienen: rol prohibido `403`; visita ajena e inexistente indistinguibles para un rol permitido (`404`); cualquier conflicto de dominio solo después de comprobar pertenencia. Tras ratificar, el modelo, la validación y el servicio pueden verificarse con visitas y asignaciones aisladas sin montar #250; la reasignación completa exige el flujo real de #253/#259.

Irene concretó dos comprobaciones para la integración. Para acreditar persistencia, enviar por la operación real, confirmar la escritura y recuperar el mensaje en una petición autenticada nueva, independiente del estado de React. Para acreditar la reasignación, comprobar que, si #259 la hace efectiva primero, el envío concurrente del titular anterior no se confirma ni deja un mensaje guardado. Una comprobación de titularidad anterior a la inserción no basta: la autorización debe seguir vigente al hacerse efectiva la escritura. El servidor obtiene autor, empresa y fecha de fuentes propias y toma la frontera del historial del nuevo titular de la asignación persistida. Alejandro aún debe confirmar con #259 tanto ese dato como el mecanismo que coordina ambas operaciones.

## Matriz de aceptación

| Caso | Evidencia actual | Pendiente |
| --- | --- | --- |
| Historial, actualización manual y texto literal | Pruebas React con entradas y acción inyectadas; Chromium con página temporal. | Montaje y lectura con las dos sesiones reales a través de #250. |
| Fallo y reintento | Estado anunciado, carga bloqueada sin perder foco y lista anterior retirada. Un doble permite reintentar y recuperar la lista. | Revalidar denegaciones, cambio de sesión y acceso a visitas ajenas contra servidor. |
| Los mensajes sobreviven a recarga y conservan autor y orden | El componente muestra el autor y el orden suministrados. | Escritura y lectura real en MongoDB aislado; límites, autoría manipulada, empate de fecha, cursor sin duplicados y recarga real. |
| Reasignación y aislamiento | Sin comprobación de permisos en React. | Dos empresas, otro cuidador, recurso ajeno/inexistente y antiguo y nuevo titular; conectar con #253 y #259. |
| El hilo no aparece en el portal familiar | La interfaz independiente no se monta en el portal. | Contraprueba con sesión familiar y vínculo válido en JSON de la API y en la pantalla; comprobar también denegación directa al hilo. RF-09 aporta el portal y #305 verifica la separación. |

## Verificación

Desde `client/` con Node 24.24.0: `npm test -- src/features/visits/VisitConversation.test.jsx` RED (6 fallos por falta del componente) y GREEN (6/6); `npm test` 164/164; `npm run lint`, `npm run build` y `git diff --check` correctos.

Chromium e Impeccable: capturas de la página aislada con una cadena larga sin espacios ajustada al panel y etiquetas HTML visibles como texto. A 390 px, el botón mide 181×44 px y su texto tiene contraste 9,9:1.

Se repitió el recorrido en Chromium 160 con el mismo doble, abriendo la página de nuevo para cada tamaño y comprobando `innerWidth` e `innerHeight`. Se enviaron pulsaciones de teclado al navegador:

| Ventana medida | `Tab` | Primer `Enter` | Segundo `Enter` sobre «Reintentar» |
| --- | --- | --- | --- |
| 1440×900 | Foco visible de 2 px en «Actualizar conversación». | «Cargando mensajes…», después alerta de error y lista oculta. | «Cargando mensajes…», después dos mensajes recuperados y foco conservado. |
| 768×900 | Foco visible de 2 px en «Actualizar conversación». | «Cargando mensajes…», después alerta de error y lista oculta. | «Cargando mensajes…», después dos mensajes recuperados y foco conservado. |
| 390×844 | Foco visible de 2 px en «Actualizar conversación». | «Cargando mensajes…», después alerta de error y lista oculta. | «Cargando mensajes…», después dos mensajes recuperados y foco conservado. |

En las tres ventanas el botón quedó inactivo durante la carga sin perder el foco. La recuperación no dejó alerta, mantuvo el HTML como texto literal y no produjo desbordamiento horizontal. La página temporal se retiró. La comprobación no acredita persistencia ni autorización de RF-15.
