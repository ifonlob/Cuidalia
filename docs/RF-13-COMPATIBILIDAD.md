# RF-13 · Compatibilidad explicable (S5-16 / #247)

Contrato interno del núcleo de cálculo. La decisión de dominio de Irene se recoge en [DECISIONES.md](DECISIONES.md#2026-12-22--247--rf-13--cálculo-de-compatibilidad). Este incremento se verifica con datos ficticios; no monta una ruta ni conecta con la consulta de candidatos.

## Evidencia de entrada

- **Preferencias:** comparar preferencias operativas opcionales y explícitas de la persona atendida con datos explícitos del cuidador, ambos de la empresa autorizada. Contar coincidencias sobre el total de preferencias aplicables, con evidencia suficiente para evaluar todas. `matched: 0` representa cero coincidencias comprobadas; si no hay preferencias evaluables o falta evidencia, usar `null`. Los perfiles actuales no contienen estos datos: queda pendiente acordar y conectar su fuente operativa fuera de este núcleo.
- **Continuidad:** `true` si hay al menos una atención anterior efectivamente realizada por ese cuidador a la misma persona y empresa, antes de la visita a cubrir. `false` exige historial fiable y suficiente para afirmar que no la hubo; `null` representa evidencia insuficiente. Una visita `scheduled`, pasada o futura, no acredita atención realizada. La planificación prevé trabajo posterior con visitas cerradas; hoy no hay una fuente integrada para este factor.

## Entrada y salida

`rankEligibleCandidates(input)` en `server/src/services/compatibility.js` recibe una lista de objetos con exactamente estas propiedades:

| Propiedad | Tipo |
| --- | --- |
| `id` | ID de cuidador, 24 caracteres hexadecimales en minúsculas; único en la lista |
| `preferences` | `{ matched, total }`, con enteros seguros `0 ≤ matched ≤ total` y `total > 0`, o `null` |
| `continuity` | `true`, `false` o `null` |

El servicio devuelve un array nuevo, sin efectos externos. `[]` devuelve `[]`. Una entrada mal formada, un valor fuera de rango o un ID duplicado da `TypeError` antes de devolver resultados. El error no se traduce aquí a HTTP.

Cada resultado es `{ id, score, factors }`. `factors` presenta `preferences` seguido de `continuity`. Cada factor tiene `{ key, weight, status, value, points, explanation }`:

- `weight` es `50`, máximo de puntos por factor. Con `status: 'known'`, `value` pertenece a `[0, 1]`; `points` es el producto `weight × value` redondeado a dos decimales (medio centésimo hacia arriba). La explicación procede de la evidencia que se puntuó.
- Con `status: 'missing'`, `value` y `points` son `null` y la explicación indica que falta información. Cero comprobado mantiene `status: 'known'`.
- `score` suma los puntos publicados, de `0` a `100`, cuando ambos factores se conocen; si falta alguno, es `null`. No se redistribuye su peso.
- Orden: `score` descendente, resultados sin score al final. Para cualquier empate, incluido `null`, ID ascendente. Los candidatos incompletos permanecen seleccionables.

### Ejemplos manuales

| Perfil ficticio | Preferencias | Continuidad | Score |
| --- | --- | --- | --- |
| A | 1 de 2 → `50 × 1/2 = 25` | Atención previa acreditada → `50` | **75** |
| B | 2 de 2 → `50` | Sin atención previa según historial suficiente → `0` | **50** |
| C | 2 de 2 → `50` | Historial insuficiente → sin puntos conocidos | **Sin puntuación global** |
| D | 0 de 2 comprobadas → `0` | Sin atención previa comprobada → `0` | **0** |

El orden es A, B, D y C. C conserva sus 50 puntos conocidos en el desglose, pero no se presenta como si hubiera obtenido una puntuación comparable con B. Con un empate publicado de 16,67, decide el ID, incluso si las fracciones originales eran distintas.

## Frontera con #238 y #248

1. **#238** autentica, comprueba rol, empresa y visita y filtra elegibilidad. El adaptador de servidor solo obtiene evidencia y construye entradas para esos IDs. Este módulo no recibe un indicador de elegibilidad del cliente ni accede a candidatos por su cuenta.
2. **#247** produce exactamente un resultado por ID recibido. La integración pendiente deberá usar C1 y una segunda empresa: aunque a un excluido se le preparen datos que darían 100 y al elegible un score menor, el excluido no se puntúa ni aparece en la respuesta. Visita ajena e inexistente deben ser indistinguibles para coordinación, según D9.
3. **#248** asocia los resultados a los candidatos del listado sin recalcular la puntuación y conserva la selección manual de cualquier elegible. El DTO anterior es interno; el contrato HTTP se acuerda con #238 y #248. El DTO no lleva domicilios, historia clínica, documentos de visitas ni datos crudos de preferencias. La revalidación al confirmar la propuesta corresponde a RF-05.

## Evidencia del primer incremento

Node 24.24.0, Vitest 5.1.2 y MongoDB aislado en contenedor para la suite completa:

- `npm test -- tests/compatibility.test.js` desde `server/`: **RED 22 fallos** con el servicio aún sin implementar; **GREEN 22/22**.
- `MONGODB_TEST_URI=mongodb://127.0.0.1:27017 npm test` desde `server/`: **658/658**, 57 archivos.
- `npm run lint` desde `server/`: correcto.
- Comprobación adicional con Node: 1890 matrices de tres candidatos contrastadas con aritmética de referencia y orden de entrada inverso; comprobados también el entero seguro máximo y un ID no canónico con salto de línea final.

La suite verde no acredita las fuentes de datos ni el aislamiento del futuro endpoint. El criterio integrado de #247 queda pendiente de #238 y de la evidencia operativa para ambos factores.
