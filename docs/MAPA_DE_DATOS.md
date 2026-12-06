# CUIDALIA - mapa conceptual de datos del MVP

## Entidades necesarias para el MVP

- **User**: cuenta con `name`, `email` normalizado y único globalmente, `passwordHash`, `role` (`coordinador` o `cuidador`), `companyId`, `isActive` y fechas. El teléfono y el perfil ampliado se aplazan hasta que una funcionalidad los necesite.
- **AuthSession**: sesión revocable de un `User`, identificada por el `sid` del JWT de acceso. Registra la vigencia absoluta, la revocación, el vínculo con el token CSRF y la trazabilidad de las huellas SHA-256 del refresh vigente y de los consumidos. No almacena los refresh en claro. La renovación y la revocación compiten sobre el mismo estado de sesión; el diseño físico del historial queda pendiente, sujeto a las garantías de [D1 y su aclaración](DECISIONES.md#pérdida-de-respuesta-y-concurrencia-d1-d3-d5-y-d10).
- **AssistedPerson**: persona atendida a la que corresponde un servicio. Puede tener muchas visitas. Para el MVP solo se guarda la información ficticia estrictamente necesaria para identificar el servicio.
- **Visit**: servicio programado. Pertenece a una persona atendida y se asigna a un cuidador. Es la entidad consultada por el cuadrante y la comprobación de solapamientos horarios.
- **SubstitutionRequest**: solicitud de sustitución asociada a una visita. La solicita un coordinador, propone un cuidador y registra la aceptación de ese cuidador. Mantiene el estado y la trazabilidad del proceso.

## Relaciones y decisión preliminar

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

El backend obtiene identidad, rol y `companyId` del usuario autenticado y establece el ámbito de las lecturas y escrituras de visitas, personas atendidas y solicitudes; no acepta un ámbito decidido por el cliente. Cada issue de dominio concretará cómo se obtiene ese ámbito en sus consultas y relaciones. Para operaciones por ID, un recurso ajeno y uno inexistente devuelven el mismo `404`; solo se comprueba un conflicto de estado (`409`) sobre recursos autorizados. Véase [D9 y D11](DECISIONES.md).

## Fuera del modelo MVP

No crear todavía `Notification`, fichajes, tareas, medicación, patologías, chat, familiares autorizados, geolocalización ni preferencias de compatibilidad.
