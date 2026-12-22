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

### Ejemplo de consumo para #248

Este es el resultado interno de C. El nombre y los demás datos visibles provienen del listado autorizado, asociado por `id`; el ejemplo no define una respuesta HTTP.

```json
{
  "id": "000000000000000000000003",
  "score": null,
  "factors": [
    {
      "key": "preferences", "weight": 50, "status": "known", "value": 1, "points": 50,
      "explanation": "Coincide con 2 de 2 preferencias registradas."
    },
    {
      "key": "continuity", "weight": 50, "status": "missing", "value": null, "points": null,
      "explanation": "No hay información suficiente sobre atenciones anteriores."
    }
  ]
}
```

En C se muestra «Sin puntuación global», las preferencias aportan `50 de 50` y continuidad figura como «Sin datos». En B, continuidad muestra `0 de 50` con la explicación de historial comprobado. El comparador conserva el orden recibido, presenta la explicación de cada factor y deja seleccionable cualquier candidato del listado autorizado, incluidos B y C. Los pesos informan del máximo de cada factor; la interfaz no suma, reordena ni deshabilita en función de la puntuación.

## Frontera con #238 y #248

1. **#238** autentica, comprueba rol, empresa y visita y filtra elegibilidad. El adaptador de servidor solo obtiene evidencia y construye entradas para esos IDs. Este módulo no recibe un indicador de elegibilidad del cliente ni accede a candidatos por su cuenta.
2. **#247** produce exactamente un resultado por ID recibido. La integración pendiente deberá usar C1 y una segunda empresa: aunque a un excluido se le preparen datos que darían 100 y al elegible un score menor, el excluido no se puntúa ni aparece en la respuesta. Visita ajena e inexistente deben ser indistinguibles para coordinación, según D9.
3. **#248** asocia los resultados a los candidatos del listado sin recalcular la puntuación y conserva la selección manual de cualquier elegible. El DTO anterior es interno; el contrato HTTP se acuerda con #238 y #248. El DTO no lleva domicilios, historia clínica, documentos de visitas ni datos crudos de preferencias. La revalidación al confirmar la propuesta corresponde a RF-05.

### Dependencias para verificar el recorrido real

| Dependencia | Evidencia actual y condición para verificar |
| --- | --- |
| Preferencias explícitas | `User` y `AssistedPerson` no contienen evidencia de preferencias evaluables; el [mapa de datos](MAPA_DE_DATOS.md#fuera-del-modelo-mvp) las aplaza en el MVP. El borrador del directorio [#222](https://github.com/ifonlob/Cuidalia/issues/222) solo contempla editar nombre; la ficha [#229](https://github.com/ifonlob/Cuidalia/issues/229) no define preferencias. El equipo debe acordar el origen, significado y cobertura de esos datos antes de crear un adaptador operativo. |
| Continuidad realizada | `Visit.status` solo admite `scheduled` en `develop`. [#280](https://github.com/ifonlob/Cuidalia/issues/280) (Alejandro) prevé finalización persistida, y [#287](https://github.com/ifonlob/Cuidalia/issues/287) (Pablo) prevé leer la última visita cerrada de una persona para otro RF. Son referencias futuras, no fuentes operativas de #247. La evidencia para #247 debe identificar al cuidador que realizó la atención, respetar persona, empresa e instante y distinguir falta de cobertura de historial comprobado sin atenciones. |
| Elegibilidad e interfaz | [#235](https://github.com/ifonlob/Cuidalia/issues/235) (Daniel) aporta agenda; [#238](https://github.com/ifonlob/Cuidalia/issues/238) (Pablo) entrega solo elegibles para la visita y empresa autorizadas. [#241](https://github.com/ifonlob/Cuidalia/issues/241) y [#248](https://github.com/ifonlob/Cuidalia/issues/248) (Alejandro) aportan listado y selección. En `develop` `e1c5ea0` no se observaron esos módulos. Verificar de nuevo el C1 ampliado con rutas reales y MongoDB aislado antes de acreditar aislamiento o exclusión. |

### Trazabilidad de la elección

El contrato de [RF-05a / #106](https://github.com/ifonlob/Cuidalia/issues/106) vincula la solicitud a la visita, al coordinador solicitante y al cuidador elegido. La planificación (§§7 y 7.3) añade actor y fecha a las transiciones; [#236](https://github.com/ifonlob/Cuidalia/issues/236) (Daniel) y [#239](https://github.com/ifonlob/Cuidalia/issues/239) (Pablo) prevén revalidación y reserva con versión. [#242](https://github.com/ifonlob/Cuidalia/issues/242) y [#243](https://github.com/ifonlob/Cuidalia/issues/243) (Alejandro) conectan la confirmación y el recorrido en pantalla.

Esa propuesta persistida es la evidencia prevista de **quién eligió a quién para qué visita y cuándo**. Para comprobarla, elegir en #248 un candidato elegible distinto del mejor puntuado, confirmar y verificar tras recarga que la propuesta corresponde a esa elección. Si sobreviene un conflicto, RF-05 debe rechazar sin guardar una propuesta incompatible. La evidencia prevista basta para trazar el acto de elegir; reconstruir la clasificación histórica o la razón subjetiva exigiría otro criterio. No hace falta persistir puntuaciones para esta comprobación. En el SHA revisado no se pudo ejecutar: faltan el comparador y la operación de propuesta.

## Evidencia del primer incremento

Node 24.24.0, Vitest 5.1.2 y MongoDB aislado en contenedor para la suite completa:

- `npm test -- tests/compatibility.test.js` desde `server/`: **RED 22 fallos** con el servicio aún sin implementar; **GREEN 22/22**.
- `MONGODB_TEST_URI=mongodb://127.0.0.1:27017 npm test` desde `server/`: **658/658**, 57 archivos.
- `npm run lint` desde `server/`: correcto.
- Comprobación adicional con Node: 1890 matrices de tres candidatos contrastadas con aritmética de referencia y orden de entrada inverso; comprobados también el entero seguro máximo y un ID no canónico con salto de línea final.

La suite verde no acredita las fuentes de datos ni el aislamiento del futuro endpoint. El criterio integrado de #247 queda pendiente de #238 y de la evidencia operativa para ambos factores.

## Evidencia del incremento independiente

- **Unitarias:** `compatibility.test.js` conserva las 22 pruebas iniciales y añade tres regresiones reproducibles: 1890 matrices con una referencia de redondeo por cociente y resto y entrada invertida, enteros seguros máximos e ID con salto final.
- **Composición con doble:** `compatibility-handoff.test.js` contiene cuatro casos con salidas C1 ampliadas precomputadas y el cálculo de producción. En A, el elegible obtiene 25; los candidatos ocupados, de baja, con franja insuficiente, de otra empresa, sin requisito o inactivos obtendrían 100 si se les pasara al núcleo. La composición no pide evidencia de ninguno de ellos. El doble distingue empresas, visita ajena/inexistente y lista autorizada vacía; no implementa autenticación ni las reglas de agenda de #238.
- **Ejecución:** `npm test -- tests/compatibility.test.js tests/compatibility-handoff.test.js` desde `server/`: **RED 4** por faltar la composición del arnés de prueba (las 25 unitarias pasaron); **GREEN 29/29**. `MONGODB_TEST_URI=mongodb://127.0.0.1:27017 npm test` contra MongoDB aislado: **665/665**, 58 archivos. `npm run lint` y `git diff --check`: correctos.
- **Integración real pendiente:** no se verificó un endpoint de #238, ni filtrado por empresa contra sus consultas reales, ni selección y propuesta en #248/RF-05. Las comprobaciones con doble no cambian ese estado.
