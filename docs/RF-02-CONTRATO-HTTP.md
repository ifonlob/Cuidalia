# RF-02 · Contrato HTTP de consulta de Cuadrantes

## Alcance y convenciones

Una persona coordinadora consulta los turnos programados de su empresa para un periodo. Es una lectura: no permite crear, editar ni eliminar turnos, gestionar bajas o usar un calendario avanzado.

Se reutiliza el [contrato HTTP de RF-01](RF-01-CONTRATO-HTTP.md): cliente Axios con base `/api` en el mismo origen, bearer para rutas protegidas, JSON con propiedades en `camelCase`, identificadores como strings, sin envoltorio `success` y errores con código en inglés y mensaje en español.

## Petición y periodo acordado

- Método `GET`, sin cuerpo. **Ruta propuesta, no aprobada:** `/api/visits` (`/visits` al usar el cliente con base `/api`).
- Parámetros de consulta `from` y `to`, ambos obligatorios: instantes ISO 8601 en UTC (`Z`). El servidor valida que cada parámetro sea un único valor, corresponda a una fecha y hora reales y que `from < to`. El máximo permitido queda pendiente.
- El periodo es `[from, to)`: inicio incluido y fin excluido. Un turno se incluye si `startAt < to` y `endAt > from`. Se incluye aunque solo una parte del turno caiga dentro del periodo; el horario mostrado sigue siendo el del turno completo.
- Por defecto, el frontend consulta la semana actual en `Europe/Madrid`, desde el lunes a las 00:00 hasta el lunes siguiente a las 00:00. Calcula ambos límites como fechas de calendario en Madrid y luego los convierte a UTC, sin sumar una duración fija de 168 horas. La API recibe y compara instantes; los instantes se guardan en UTC y el frontend muestra los horarios en Madrid, con independencia de la zona del navegador.

| Semana en Madrid                                   | `from`                 | `to` (exclusivo)       | Duración |
| -------------------------------------------------- | ---------------------- | ---------------------- | -------: |
| 7–13 diciembre de 2026                             | `2026-12-06T23:00:00Z` | `2026-12-13T23:00:00Z` |    168 h |
| 23–29 marzo de 2026 (inicio del horario de verano) | `2026-03-22T23:00:00Z` | `2026-03-29T22:00:00Z` |    167 h |

## Autenticación y ámbito

1. Validar `Authorization: Bearer <access-token>` con RF-01, con la misma precedencia y códigos de error.
2. Exigir el rol `coordinador` en el servidor. La protección de la pantalla en React no sustituye este control.
3. Validar el periodo. Si no es válido, no ejecutar la consulta de turnos.
4. Consultar solo turnos y referencias de la empresa de `req.user.companyId`. El cliente no aporta el ámbito. La respuesta no expone documentos Mongoose ni datos privados de las personas relacionadas.

Cuadrantes no gestiona cookies, credenciales ni renovaciones por su cuenta. Ante `401 ACCESS_TOKEN_EXPIRED`, el cliente de RF-01 puede renovar y reintentar una sola vez. Un `403` o un fallo de infraestructura no inicia una renovación ni un cierre de sesión automático.

## Respuestas de ejemplo (provisionales)

`200` devuelve una lista, que puede estar vacía. La vista necesita el identificador del turno, su inicio y fin, la persona atendida, el cuidador y el estado operativo. El siguiente JSON ilustra una posible forma: los nombres de campos, la estructura y el valor `scheduled` **no están cerrados**. Los datos son ficticios.

```json
{
  "visits": [
    {
      "id": "507f1f77bcf86cd799439021",
      "startAt": "2026-12-06T22:00:00Z",
      "endAt": "2026-12-07T00:00:00Z",
      "assistedPerson": { "name": "Ana Ejemplo" },
      "caregiver": { "name": "Luis Ejemplo" },
      "status": "scheduled"
    }
  ]
}
```

Ejemplo equivalente sin visitas (`200`):

```json
{ "visits": [] }
```

Ejemplo con `to` anterior a `from` (`400`):

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Revisa el periodo seleccionado.",
    "details": [
      { "field": "to", "message": "El fin debe ser posterior al inicio." }
    ]
  }
}
```

| HTTP  | Código o resultado                                    | Tratamiento en la interfaz                                                                                                      |
| ----- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `200` | Lista con visitas o vacía                             | Mostrar el resultado o el estado vacío; no tratar una lista vacía como error.                                                   |
| `400` | `VALIDATION_ERROR`                                    | Mostrar el error del periodo; usar `details` si se devuelve.                                                                    |
| `401` | Código bearer de RF-01, p. ej. `ACCESS_TOKEN_MISSING` | Delegar el tratamiento de la sesión a RF-01.                                                                                    |
| `403` | `INSUFFICIENT_ROLE`                                   | Comunicar que el rol no tiene permiso, sin renovar ni cerrar la sesión.                                                         |
| `503` | `SERVICE_UNAVAILABLE`                                 | Si MongoDB está temporalmente indisponible, mostrar un error recuperable y permitir reintentar. No interpretarlo como un `401`. |
| `500` | `INTERNAL_ERROR`                                      | Comunicar un fallo inesperado sin exponer detalles internos.                                                                    |

## Comprobaciones de aceptación previstas

| Caso                                                                               | Resultado esperado                                                                                                                        |
| ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Turno del domingo 6 de diciembre a las 23:00 al lunes 7 a la 01:00, hora de Madrid | Aparece en la semana del 7 al 13; es el turno del ejemplo JSON.                                                                           |
| Turno que termina exactamente en `from`, o empieza exactamente en `to`             | No aparece. Un turno que empieza en `from` y tiene duración positiva sí aparece.                                                          |
| Semana del cambio a horario de verano                                              | El cliente envía los límites UTC de la tabla, correspondientes a dos medianoches locales separadas por 167 horas.                         |
| Periodo válido sin coincidencias                                                   | `200` con lista vacía; la vista distingue vacío de carga y error.                                                                         |
| Periodo mal formado, con fecha imposible o con `from >= to`                        | `400 VALIDATION_ERROR` con sesión y rol válidos. Sin bearer, `401`; con sesión de cuidador, `403`, aun si el periodo también es inválido. |
| Visitas y referencias de dos empresas ficticias                                    | Solo se exponen datos de la empresa autenticada.                                                                                          |
| MongoDB no disponible                                                              | `503` controlado; la vista permite reintentar sin tratarlo como un cierre de sesión.                                                      |
| Dos periodos consultados seguidos, con respuesta antigua tardía                    | La respuesta del primer periodo no sobrescribe la del más reciente.                                                                       |

## Pendiente antes de cerrar S3-01

- Confirmar la ruta, el formato exacto del JSON (incluida la lista vacía), la proyección, los estados admitidos y el criterio de orden estable.
- Acordar el límite máximo del periodo y cómo se mide para no rechazar por error semanas con cambio de hora.
- Revisar los ejemplos con frontend, backend, BD y QA. Usarlos como datos compartidos para S3-09 y S3-10 cuando estén pactados; S3-12 requiere verificar la API real de S3-07.
