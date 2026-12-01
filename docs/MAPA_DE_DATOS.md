# CUIDALIA - mapa conceptual de datos para Sprint 1

## Entidades necesarias para el MVP

- **User**: cuenta y rol. En el MVP, `coordinador` o `cuidador`. Un cuidador puede tener muchos servicios asignados un coordinador puede gestionar los servicios de la empresa de demostración.
- **AssistedPerson**: persona atendida a la que corresponde un servicio. Puede tener muchas visitas. Para el MVP solo se guarda la información ficticia estrictamente necesaria para identificar el servicio.
- **Visit**: servicio programado. Pertenece a una persona atendida y se asigna a un cuidador. Es la entidad consultada por el cuadrante y la comprobación de solapamientos horarios.
- **SubstitutionRequest**: solicitud de sustitución asociada a una visita. La solicita un coordinador, propone un cuidador y registra la aceptación de ese cuidador. Mantiene el estado y la trazabilidad del proceso.

## Relaciones y decisión preliminar

| Relación                                         | Cardinalidad                                   | Decisión                                                               | Consulta que la justifica                                                                      |
| ------------------------------------------------ | ---------------------------------------------- | ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| User (cuidador) -> Visit                         | 1:N                                            | Referencia desde Visit a User                                          | Buscar los servicios de un cuidador y comprobar solapamientos por intervalo temporal.          |
| AssistedPerson -> Visit                          | 1:N                                            | Referencia desde Visit a AssistedPerson                                | Consultar cuadrantes/visitas de una persona atendida sin duplicar la ficha en cada visita.     |
| Visit -> SubstitutionRequest                     | 1:N histórico como máximo una abierta a la vez | Referencia desde SubstitutionRequest a Visit                           | Consultar la solicitud vigente y conservar el histórico sin arrays crecientes dentro de Visit. |
| User (coordinador) -> SubstitutionRequest        | 1:N                                            | Referencia desde SubstitutionRequest al solicitante                    | Auditar qué coordinador inició el proceso.                                                     |
| User (cuidador propuesto) -> SubstitutionRequest | 1:N                                            | Referencia desde SubstitutionRequest al candidato                      | Mostrar al trabajador solo sus propuestas pendientes.                                          |
| User (cuidador) -> User profile                  | 1:1                                            | Perfil incrustado si sus datos son acotados y se leen junto al usuario | Cargar cuenta y datos básicos del trabajador en una lectura.                                   |

## Aislamiento y propiedad de los datos

- **Coordinador:** puede consultar los servicios y solicitudes de la empresa ficticia asignada. No debe acceder a otra empresa si el modelo incorpora más de una.
- **Cuidador:** puede consultar sus propios servicios y las sustituciones dirigidas a su cuenta no puede listar todos los usuarios ni consultar servicios de otros cuidadores.
- **Persona atendida:** no necesita cuenta de acceso en el MVP. Su ficha contiene únicamente datos ficticios mínimos.
- **Familiar:** fuera del MVP no habilitar rol, endpoints ni acceso a datos en esta versión.

La documentación de CUIDALIA todavía debe decidir si el MVP representa una única empresa de demostración o varias. Si se decide soportar varias, acordar cómo se representa la empresa y comprobar su pertenencia en todas las consultas. No basta con filtrar solo en la interfaz.

## Fuera del modelo MVP

No crear todavía `Notification`, fichajes, tareas, medicación, patologías, chat, familiares autorizados, geolocalización ni preferencias de compatibilidad.
