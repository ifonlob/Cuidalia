# Presupuesto económico y control de costes · CUIDALIA

Estimación para el corte del 16/12/2026, basada en el [calendario vigente de nueve sprints](PLANIFICACION_SPRINTS.md#2-calendario-general). La estimación anterior de **6 sprints y 480 horas** queda sustituida; el documento anterior se conserva en el historial de Git. Las horas de S1 y S2 son estimaciones retrospectivas. El resto corresponde al esfuerzo previsto, sujeto a capacidad y a las decisiones de cada sprint.

## 1. Valoración del trabajo

Para valorar las **367 horas-persona** se usa una tarifa de referencia uniforme de **35 €/h**, tomada como escenario central de las tarifas académicas de la versión anterior (20, 35 y 60 €/h). El plan distribuye horas por rol y tarea, pero no por nivel profesional. Por eso se aplica la misma tarifa a todo el esfuerzo, sin asignar niveles salariales a los compañeros ni trasladar los porcentajes de la planificación antigua. Las tarifas son supuestos internos al corte, sin verificación de mercado ni compromiso de pago.

| Sprint | Incremento | Horas-persona estimadas | Valor del trabajo |
|---|---|---:|---:|
| 1 | Infraestructura y arquitectura | 24 | 840,00 € |
| 2 | RF-01: autenticación, roles y CI | 48 | 1.680,00 € |
| 3 | RF-02: consulta de Cuadrantes | 43 | 1.505,00 € |
| 4 | RF-03: localizar servicios afectados | 30 | 1.050,00 € |
| 5 | RF-04: candidatos válidos | 46 | 1.610,00 € |
| 6 | RF-05a: asignar sustitución | 49 | 1.715,00 € |
| 7 | RF-05b: aceptación de sustituciones | 59 | 2.065,00 € |
| 8 | Validación integrada, seguridad y usabilidad | 46 | 1.610,00 € |
| 9 | Estabilización, documentación y entrega | 22 | 770,00 € |
| **Total** | | **367** | **12.845,00 €** |

- **Sensibilidad a la tarifa:** las mismas horas valdrían 7.340,00 € a 20 €/h o 22.020,00 € a 60 €/h, antes de contingencia.
- **Contingencia teórica:** se conserva el 10 % de la estimación anterior, aplicado al valor del trabajo: 1.284,50 €. La **valoración de referencia con contingencia es 14.129,50 €**. La reserva no es gasto ni añade horas al calendario.
- **Desembolso previsto para la demo local:** 0 € en compras o contrataciones nuevas, suponiendo que se usan los equipos y recursos ya disponibles. Los costes domésticos o del centro no se han imputado. No se dispone de un registro acreditado de desembolsos reales para este corte.

## 2. Horas y gastos reales

El [registro del plan](PLANIFICACION_SPRINTS.md#7-seguimiento-semanal-y-registro-de-horas) recoge sprint, issue, integrante, rol, horas y evidencia. En la revisión del sprint, trasladar los tiempos reales que estén registrados, sin convertir horas previstas o retrospectivas en tiempos trabajados. Un dato no disponible se marca como pendiente, no como cero.

Cuando existan datos, calcular la desviación temporal como **horas reales − horas previstas** y explicar su causa. Para comparar la valoración del esfuerzo, aplicar la misma tarifa de referencia a estimación y ejecución. Registrar por separado cualquier gasto efectivo con fecha, concepto, responsable e importe justificado. Si se mueve una tarea, cambia la capacidad disponible o se contrata un servicio, actualizar el plan y recalcular la partida afectada.

## 3. Servicios y desembolso

La demo se puede preparar con Vite, Express y MongoDB local. Vercel, Render y Atlas son candidatos si se autoriza el despliegue. A 13/12/2026, se recogen las fuentes oficiales que se deberán comprobar al elegir proveedor y plan; no se imputa una contratación ni se usan tarifas comerciales para justificar esta estimación.

| Recurso | Supuesto para el MVP | Fuente oficial o evidencia |
|---|---|---|
| Repositorio y tablero | Uso del repositorio y tablero existentes; sin compra nueva prevista. Revisar acceso de lectura para la evaluación. | [Tablero de Cuidalia](https://github.com/users/ifonlob/projects/6) · [Planes de GitHub](https://docs.github.com/en/get-started/learning-about-github/githubs-plans) |
| Frontend alojado | Si se plantea Vercel, confirmar elegibilidad de Hobby para la demo (uso personal/no comercial), permisos y proxy de mismo origen. | [Vercel Hobby](https://vercel.com/docs/plans/hobby) |
| Backend alojado | Si se plantea Render Free, comprobar suspensión, reactivación y límites antes de la demo. | [Render Free](https://render.com/docs/free) |
| Base de datos alojada | Si se plantea Atlas M0, comprobar límites y acceso restringido; usar una base separada con datos ficticios. | [Límites de Atlas Free](https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/) |
| Control de tiempo | Registrar horas en el sistema que use el equipo. Si se usa Toggl Track, comprobar que el plan cubre a los cuatro integrantes antes de una contratación. | [Planes de Toggl Track](https://toggl.com/track/pricing/) |

El dominio personalizado, los servicios de mapas y una instalación comercial no forman parte del escenario base. Si se aprueba una compra o un plan distinto, registrar proveedor, plan, fuente consultada y fecha, divisa, impuestos, periodicidad y autorización antes de incorporarlo al presupuesto. Las responsabilidades de acceso y uso están en [Recursos y permisos](propuesta/04-recursos.md#recursos-y-permisos-para-el-corte).
