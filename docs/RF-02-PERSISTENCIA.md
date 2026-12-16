# RF-02 · Contrato interno de persistencia

Acuerdo entre Alejandro (BD) y Daniel (Backend) para [#103](https://github.com/ifonlob/Cuidalia/issues/103), documentado en la subtarea [#154](https://github.com/ifonlob/Cuidalia/issues/154). Describe el comportamiento que implementarán S3-03, S3-04 y S3-05, no interfaces ya disponibles. Los campos, relaciones e índices están en [MAPA_DE_DATOS.md](MAPA_DE_DATOS.md#modelos-de-rf-02); el periodo acordado, en [RF-02-CONTRATO-HTTP.md](RF-02-CONTRATO-HTTP.md) y en la decisión S3-01 de `DECISIONES.md`. Los nombres de las operaciones son orientativos, no obligan a introducir un repositorio genérico.

## Responsabilidades

| Responsable | Entregables |
| --- | --- |
| **Alejandro · persistencia** | Esquemas de `Visit` y `AssistedPerson`, índices, invariantes entre colecciones, seeds de cuadrantes, operación de consulta por empresa y periodo, proyecciones mínimas y pruebas contra MongoDB real aislado. |
| **Daniel · backend** | Validar el periodo según el contrato HTTP, autenticar y exigir rol `coordinador`, obtener `companyId` de `req.user`, traducir el resultado y los fallos de persistencia a HTTP y construir el DTO. |
| **Alejandro y Daniel** | Acordar la proyección devuelta a la interfaz y revisar que no se expongan datos de otra empresa ni campos privados de usuarios o personas atendidas. |

## Invariantes de persistencia

- Cada `Visit` guarda su propio `companyId`, además de las referencias `assistedPersonId` y `caregiverId`. Como MongoDB no impone claves ajenas, las operaciones de persistencia comprueban antes de escribir que ambas referencias existen, que la persona atendida y el cuidador pertenecen a ese mismo `companyId` y que el cuidador tiene rol `cuidador`.
- `startAt` y `endAt` son instantes `Date` en UTC y `endAt` es siempre posterior a `startAt`. El modelo rechaza cualquier intervalo incoherente o vacío.
- `status` admite en S3 únicamente `scheduled`. No se almacena `affected`: su representación se acordará en S4-01/S4-02, derivada por consulta o como campo justificado.
- `AssistedPerson` contiene solo el nombre ficticio mínimo y su `companyId`. No se guardan direcciones, contactos, familiares ni datos sanitarios.
- Los seeds trabajan solo con datos ficticios y en la base aislada de pruebas; la segunda empresa existe únicamente para comprobar el aislamiento.

## Escritura prevista para S3-03

| Operación | Entrada | Resultado esperado |
| --- | --- | --- |
| `createVisit(data)` | Datos validados del modelo y referencias ya comprobadas por esta operación. | Visita creada con `status: 'scheduled'` por defecto, o rechazo por intervalo incoherente, estado no admitido o referencia ausente, de otra empresa o con rol incorrecto. No se crea una visita parcial. |

El modelo valida obligatoriedad, tipos, `endAt > startAt` y el enum de `status`. La comprobación de existencia, empresa y rol de las referencias pertenece a la operación de persistencia, porque exige leer las otras colecciones y no puede garantizarla un validador de campo aislado. Los seeds de S3-04 escriben a través de esa misma operación, no insertando documentos que la eludan.

## Consulta prevista para S3-05

| Operación | Entrada | Resultado esperado |
| --- | --- | --- |
| `listVisitsByCompanyInPeriod(companyId, from, to)` | `companyId` procedente del coordinador autenticado, nunca del cliente, y límites `from`/`to` ya validados por Backend con `from < to`. | Visitas de esa empresa que solapan `[from, to)`, ordenadas por `startAt` ascendente, con el nombre de la persona atendida y del cuidador. Una lista vacía es un resultado válido; un fallo de MongoDB se propaga y no se disfraza de lista vacía. |

El solape sigue la decisión S3-01: se incluye una visita si `startAt < to` y `endAt > from`. Así, un turno que empezó antes de `from` y continúa dentro del periodo aparece, y uno que termina exactamente en `from` o empieza exactamente en `to` queda fuera. El índice `{ companyId: 1, startAt: 1 }` apoya el filtro por empresa, la cota `startAt < to` y el orden. En S3-05 se examinará con `explain` si hacen falta más índices; no se añaden por anticipado para consultas de sprints posteriores.

La proyección se limita a los datos del servicio y al nombre de cada referencia. Nunca se devuelve el documento de `User` completo ni campos como `email` o `passwordHash`. Si una referencia no existiera o no perteneciera a la misma empresa, su nombre no se expone; el mecanismo concreto de resolución y exclusión se fija al planificar S3-05, antes de implementar, junto con el criterio de desempate cuando dos visitas comparten `startAt`.

## Seeds previstos para S3-04

- Datos ficticios reproducibles de dos empresas: usuarios, personas atendidas y visitas de la empresa de demostración, más los mínimos de una segunda empresa para verificar el aislamiento.
- Casos límite del periodo: visita que solapa parcialmente el inicio, que termina exactamente en `from`, que empieza exactamente en `to` y un periodo sin resultados. Las fechas exactas y el mecanismo para repetir el seed sin duplicar se fijan en S3-04 con el plan de pruebas de QA (S3-13).
- Repetir el seed en un entorno aislado no duplica visitas ni sobrescribe datos existentes innecesariamente, siguiendo el mismo criterio que el seed de usuarios.

## Comprobaciones previstas

Con TDD y MongoDB real aislado, sin mocks de Mongoose:

- **Modelo (S3-03):** una visita válida se guarda con `status: 'scheduled'`; se rechazan `endAt <= startAt`, un `status` distinto de `scheduled` y campos obligatorios ausentes; la operación de escritura rechaza referencias inexistentes, de otra empresa o cuidador con rol distinto de `cuidador`, sin crear documentos parciales.
- **Consulta (S3-05):** solo aparecen visitas de la `companyId` pedida, incluidas las que solapan parcialmente el periodo y excluidas las que acaban en `from` o empiezan en `to`; el orden es por `startAt` ascendente; un periodo sin coincidencias devuelve lista vacía; los nombres ajenos o incoherentes no se exponen; y una base no disponible propaga un error distinguible de «sin resultados» para que Backend responda `503`.

## Pendiente

- La ruta, el DTO exacto, el límite máximo del periodo y el criterio de orden estable se cierran en S3-01 según `RF-02-CONTRATO-HTTP.md`; la persistencia ya fija el solape `[from, to)`, la zona de presentación y el índice principal.
- El mecanismo de resolución de nombres y el tratamiento de referencias incoherentes se concretan en el plan de S3-05.
- La representación de visitas afectadas y los índices para RF-04 se deciden en los Sprints 4 y 5, no en este contrato.
