# CUIDALIA — Planificación y seguimiento de sprints

**Equipo:** Irene Foncubierta, Daniel Espinosa, Pablo Reyes y Alejandro Espinosa.  
**Última revisión documental:** 13/12/2026.  
**Corte de evaluación:** 16/12/2026.  
**Repositorio:** [CUIDALIA](https://github.com/ifonlob/Cuidalia) · [GitHub Project](https://github.com/users/ifonlob/projects/6).  
**Referencias:** [Plan de nueve sprints — PR #151](https://github.com/ifonlob/Cuidalia/pull/151) · [Conciliación documental — PR #182](https://github.com/ifonlob/Cuidalia/pull/182).

El documento reúne la planificación general de nueve sprints y los registros de seguimiento de los tres primeros, estructurados según los ocho apartados de la plantilla del profesorado. La planificación detallada por subtareas del repositorio y las issues del Project siguen siendo las referencias operativas. Las decisiones pendientes de ratificar, las horas reales no disponibles y los datos de reuniones no confirmados se mantienen identificados como tales.

## Índice

- [1. Objetivo](#1-objetivo)
- [2. Plan general y calendario](#2-plan-general)
- [3. Organización y rotación de roles](#3-organización-del-equipo-y-rotación-de-roles)
- [4. Estimación del esfuerzo](#4-estimación-del-esfuerzo)
- [5. Alcance del MVP](#5-alcance-del-mvp)
- [6. Criterios de aceptación y usabilidad](#6-criterios-de-aceptación-del-mvp)
- [7. Gestión de cada sprint](#7-gestión-de-cada-sprint)
- [8. Definition of Ready y Definition of Done](#8-criterios-de-preparación-y-finalización-de-tareas)
- [9. Sincronización con GitHub Projects](#9-sincronización-con-github-projects)
- [10. Estado global del proyecto](#10-seguimiento-del-estado-del-proyecto)
- [11. Riesgos y cambios](#11-gestión-de-riesgos-y-cambios)
- [12. Documentación relacionada](#12-documentación-relacionada)
- [13. Seguimiento del proyecto y de los sprints 1–3](#13-seguimiento-del-proyecto-y-de-los-sprints-13)
  - [Sprint 1 — Configuración y arquitectura](#sprint-1--configuración-y-arquitectura)
  - [Sprint 2 — RF-01: Autenticación y roles](#sprint-2--rf-01-autenticación-y-roles)
  - [Sprint 3 — RF-02: Cuadrantes](#sprint-3--rf-02-cuadrantes)
  - [Comprobaciones antes de publicar](#comprobaciones-antes-de-publicar)

## 1. Objetivo

Organizar el desarrollo de CUIDALIA en nueve sprints, siguiendo una metodología Scrum adaptada a la disponibilidad del equipo y a las dependencias técnicas del proyecto. Cada sprint tiene un objetivo verificable, tareas asignadas, estimaciones, entregables y criterios de aceptación que se revisarán al cierre.

La planificación amplía la propuesta inicial de seis sprints para separar los requisitos del MVP en incrementos más pequeños, reducir las dependencias simultáneas y reservar tiempo para la integración, la validación y la entrega final.

La referencia operativa es la planificación detallada de la rama `develop`, junto con las iteraciones de GitHub Projects. Las modificaciones de alcance, fechas o responsables deberán acordarse y registrarse. La aprobación de los cambios que todavía estén pendientes deberá quedar reflejada en el seguimiento del equipo.

## 2. Plan general

| Sprint                                               | Objetivo                                                                                | Entregables previstos                                                                                                                                              | Dependencias principales                               |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------ |
| **Sprint 1 — Configuración y arquitectura**          | Establecer la base técnica MERN y el flujo de trabajo colaborativo.                     | Estructura React/Express/MongoDB, configuración de entorno, comunicación frontend-API-BD, documentación y convenciones del repositorio.                            | Ninguna.                                               |
| **Sprint 2 — Autenticación y roles (RF-01)**         | Implementar el acceso seguro y el control de permisos según el rol.                     | Autenticación, hash de contraseñas, sesiones y tokens, middleware de autorización, interfaz de acceso y pruebas de seguridad.                                      | Sprint 1.                                              |
| **Sprint 3 — Cuadrantes (RF-02)**                    | Permitir que coordinación consulte los servicios programados de su empresa por periodo. | Persistencia de visitas, endpoint protegido, tabla semanal, selector de semana, filtros, integración con API y pruebas.                                            | RF-01 y contrato HTTP de visitas.                      |
| **Sprint 4 — Servicios afectados por bajas (RF-03)** | Identificar los servicios que necesitan sustitución a partir de una baja.               | Representación de las bajas, consulta y filtrado de servicios afectados, visualización del resultado y pruebas.                                                    | RF-02 y definición de las reglas de afectación.        |
| **Sprint 5 — Candidatos disponibles (RF-04)**        | Mostrar candidatos válidos para sustituir un servicio afectado.                         | Consulta de candidatos, comprobación de disponibilidad y conflictos horarios registrados, presentación de resultados y pruebas.                                    | RF-03, datos de trabajadores y reglas de elegibilidad. |
| **Sprint 6 — Asignación de sustituciones (RF-05a)**  | Permitir a coordinación asignar un candidato válido.                                    | Operación de asignación, validación de permisos y conflictos, persistencia de la sustitución, actualización del estado y pruebas.                                  | RF-04 y reglas de transición de estado.                |
| **Sprint 7 — Aceptación de sustituciones (RF-05b)**  | Permitir al trabajador consultar y aceptar su sustitución.                              | Consulta de asignaciones propias, aceptación, actualización visible para coordinación y comprobación de permisos y estados.                                        | RF-05a y autenticación por rol.                        |
| **Sprint 8 — Integración y validación del MVP**      | Verificar el recorrido de sustitución de principio a fin.                               | Pruebas unitarias, de integración y de navegador; validación de roles, seguridad, accesibilidad y usabilidad; corrección de defectos y registro de resultados.     | RF-01 a RF-05 integrados.                              |
| **Sprint 9 — Cierre, despliegue y entrega**          | Preparar la versión final del proyecto y sus evidencias.                                | Despliegue según la configuración acordada, documentación actualizada, revisión de calidad y legislación, informe de horas y preparación de la presentación final. | Sprint 8 y resolución de incidencias críticas.         |

### 2.1. Calendario

Las fechas exactas de inicio y fin se mantienen en el [plan de nueve sprints integrado mediante la PR #151](https://github.com/ifonlob/Cuidalia/pull/151) y en las iteraciones de GitHub Projects. En el diff de #182 se confirma que S3 está en curso el 13/12/2026 y que S9 está previsto del 05/02/2027 al 11/02/2027. La fecha exacta de S1 sigue pendiente; las demás fechas deben contrastarse con el calendario completo y el Project. Este resumen no sustituye al calendario detallado.

Se tendrá en cuenta la disponibilidad real del equipo, especialmente durante las vacaciones de Navidad. Cualquier ajuste de fechas deberá quedar registrado tanto en la planificación detallada como en el tablero.

El **16 de diciembre de 2026** corresponde al corte de evaluación del trabajo colaborativo. En ese momento se revisarán la definición, planificación, backlog, seguimiento, decisiones, revisión de resultados, viabilidad y participación del equipo. No constituye una fecha de finalización ni de despliegue obligatorio del MVP.

### 2.2. Dependencias funcionales

```mermaid
flowchart TD
    S1["S1: Base técnica"] --> S2["S2: RF-01 Autenticación"]
    S2 --> S3["S3: RF-02 Cuadrantes"]
    S3 --> S4["S4: RF-03 Servicios afectados"]
    S4 --> S5["S5: RF-04 Candidatos"]
    S5 --> S6["S6: RF-05a Asignación"]
    S6 --> S7["S7: RF-05b Aceptación"]
    S7 --> S8["S8: Integración y validación"]
    S8 --> S9["S9: Cierre y entrega"]
```

El diagrama representa las dependencias principales del recorrido funcional. Dentro de cada sprint podrán desarrollarse tareas en paralelo siempre que los contratos y prerrequisitos necesarios estén disponibles. La integración, las pruebas y la documentación se trabajarán durante todo el proyecto, no únicamente en los dos últimos sprints.

## 3. Organización del equipo y rotación de roles

La distribución de responsabilidades cambia a lo largo del proyecto para que todos los integrantes trabajen en frontend, backend, base de datos y aseguramiento de calidad (QA).

| Sprint   | Irene         | Daniel        | Pablo         | Alejandro     |
| -------- | ------------- | ------------- | ------------- | ------------- |
| Sprint 1 | Backend       | Frontend      | Base de datos | QA            |
| Sprint 2 | Backend       | Frontend      | Base de datos | QA            |
| Sprint 3 | Frontend      | Backend       | QA            | Base de datos |
| Sprint 4 | Base de datos | QA            | Frontend      | Backend       |
| Sprint 5 | QA            | Base de datos | Backend       | Frontend      |
| Sprint 6 | Frontend      | Backend       | QA            | Base de datos |
| Sprint 7 | Base de datos | QA            | Frontend      | Backend       |
| Sprint 8 | QA            | Base de datos | Backend       | Frontend      |
| Sprint 9 | Backend       | Frontend      | Base de datos | QA            |

### Responsabilidades por área

- **Frontend:** implementar componentes, vistas, interacción, consumo de API, accesibilidad y estados de interfaz.
- **Backend:** definir e implementar contratos HTTP, lógica de negocio, validaciones, autenticación, autorización y tratamiento de errores.
- **Base de datos:** mantener modelos, relaciones, restricciones, consultas, índices y datos ficticios de prueba.
- **QA:** diseñar escenarios de prueba, verificar los criterios de aceptación, documentar resultados y registrar incidencias.

La rotación no impide que los integrantes colaboren en otras áreas o revisen cambios de sus compañeros. El responsable concreto de cada subtarea será el asignado a su issue. Las asignaciones de S1–S3 se corresponden con la documentación del corte; las de S4–S9 se conservan de la planificación general previa y deben contrastarse con el plan integrado y la capacidad real al comenzar cada ciclo.

## 4. Estimación del esfuerzo

La planificación detallada contempla **127 subtareas y 367 horas-persona estimadas**, distribuidas de la siguiente forma:

| Integrante | Horas estimadas |
| ---------- | --------------: |
| Irene      |            93 h |
| Daniel     |            91 h |
| Pablo      |            91 h |
| Alejandro  |            92 h |
| **Total**  |       **367 h** |

La distribución individual y el número total de subtareas proceden del resumen de planificación anterior; deben contrastarse con el backlog detallado. Las cifras representan estimaciones de planificación, no horas reales ya trabajadas. Las de S1–S2 son retrospectivas. Las horas efectivas se registrarán en Toggl Track y se compararán con las estimaciones al finalizar cada sprint.

### 4.1. Esfuerzo por sprint

| Sprint    | Horas-persona estimadas |
| --------- | ----------------------: |
| S1        |                      24 |
| S2        |                      48 |
| S3        |                      43 |
| S4        |                      30 |
| S5        |                      46 |
| S6        |                      49 |
| S7        |                      59 |
| S8        |                      46 |
| S9        |                      22 |
| **Total** |                 **367** |

Fuente: [presupuesto y planificación conciliados en la PR #182](https://github.com/ifonlob/Cuidalia/pull/182).

La PR #182 actualiza el presupuesto a 367 horas-persona y una tarifa académica de referencia de 35 €/h: 12.845,00 € de valoración del trabajo y 14.129,50 € incluyendo un 10 % de contingencia. El desembolso previsto de la demo local es de 0 € si se usan los recursos disponibles; no es un dato de gasto real acreditado. Queda por comprobar la integración de dicha PR. Cualquier desviación se documentará sin alterar retrospectivamente las horas registradas.

## 5. Alcance del MVP

El MVP se concentra en el recorrido de sustitución de servicios de ayuda a domicilio y comprende los siguientes requisitos de prioridad `Must`:

| Requisito                                               | Descripción                                                                                                   | Sprint principal |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ---------------- |
| [RF-01](https://github.com/ifonlob/Cuidalia/issues/102) | Inicio de sesión y acceso según el rol.                                                                       | 2                |
| [RF-02](https://github.com/ifonlob/Cuidalia/issues/103) | Consulta de turnos programados.                                                                               | 3                |
| RF-03                                                   | Filtrado de servicios afectados por una baja.                                                                 | 4                |
| RF-04                                                   | Visualización de candidatos y exclusión de trabajadores no disponibles o con conflictos horarios registrados. | 5                |
| RF-05                                                   | Asignación de un candidato válido, aceptación por el trabajador y actualización del estado.                   | 6 y 7            |

El trabajador solo necesita consultar y aceptar la sustitución en la primera versión. El familiar no tiene un recorrido funcional obligatorio en este MVP.

### Fuera del alcance del MVP

- Fichaje y checklist de tareas.
- Portal y resumen familiar.
- Notificaciones push, chat y SOS.
- Geolocalización y mapas.
- Detección de patrones y compatibilidad ponderada.
- Generación automática de cuadrantes.

Estas funcionalidades podrán valorarse como ampliaciones futuras una vez validado el núcleo del producto.

## 6. Criterios de aceptación del MVP

El recorrido principal se considerará completado cuando se verifiquen los siguientes puntos:

1. Un usuario puede iniciar sesión y acceder únicamente a las opciones permitidas para su rol.
2. Coordinación puede consultar sus cuadrantes y localizar un servicio afectado por una baja.
3. El sistema excluye a trabajadores no disponibles o con conflictos horarios registrados.
4. Coordinación puede asignar un candidato válido al servicio afectado.
5. El trabajador puede consultar y aceptar su sustitución.
6. El estado actualizado queda visible para coordinación y los datos permanecen correctamente persistidos.
7. Los accesos y modificaciones no autorizados se rechazan en el servidor.

### 6.1. Validación de usabilidad

| Indicador                              | Objetivo previsto                                                               | Método de evaluación                                                                              |
| -------------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Tiempo de identificación y asignación  | Máximo de 3 minutos en al menos 4 de 5 escenarios.                              | Cinco escenarios cronometrados con datos ficticios.                                               |
| Clics de coordinación                  | Máximo de 7 clics y 3 minutos en al menos los mismos 4 de 5 escenarios (OE-01). | Registrar los clics desde el login listo hasta la confirmación de asignación.                     |
| Acciones principales de coordinación   | Máximo de 6 acciones principales, según #108.                                   | Registrar los pasos funcionales por separado de los clics; ratificar el protocolo antes de medir. |
| Tiempo de aceptación por el trabajador | Menos de 1 minuto en al menos 4 de 5 pruebas.                                   | Cinco escenarios cronometrados con datos ficticios.                                               |

Los objetivos son criterios pendientes de validación, no resultados obtenidos. La PR #182 propone un protocolo común para medir clics, acciones y tiempos por separado; debe ratificarse en [#108](https://github.com/ifonlob/Cuidalia/issues/108) antes de la medición de S8. Los incumplimientos se convertirán en issues de mejora y se repetirán las pruebas afectadas tras corregirlos.

Referencia: [Objetivos y alcance](https://github.com/ifonlob/Cuidalia/blob/develop/docs/propuesta/03-objetivos-y-alcance.md).

## 7. Gestión de cada sprint

### Antes del inicio — Sprint Planning

- Revisar el objetivo y las dependencias del sprint.
- Seleccionar historias y subtareas del Product Backlog según su prioridad y la capacidad del equipo.
- Revisar los criterios de aceptación y los contratos técnicos.
- Acordar estimaciones mediante consenso o Planning Poker.
- Asignar responsables, revisores y categorías.
- Dejar margen para imprevistos y registrar los cambios respecto al plan anterior.

### Durante el sprint — Seguimiento

- Actualizar el estado de las issues en GitHub Projects.
- Registrar el tiempo real en Toggl Track, asociado a la issue correspondiente.
- Comunicar los bloqueos y dependencias a los integrantes afectados.
- Documentar decisiones relevantes y cambios de alcance o planificación.
- Desarrollar cada tarea en su rama e integrar mediante Pull Requests revisadas hacia `develop`.
- Ejecutar las comprobaciones pertinentes y registrar las evidencias y limitaciones en las PR.

### Al finalizar — Sprint Review

- Comparar el objetivo previsto con los entregables obtenidos.
- Revisar los criterios de aceptación y demostrar lo que esté disponible.
- Distinguir lo implementado, lo integrado y lo verificado.
- Registrar las tareas pendientes, incidencias y pruebas que falten.
- Revisar las horas estimadas frente a las reales.
- Actualizar el backlog y preparar el siguiente sprint.

### Al finalizar — Sprint Retrospective

- Identificar qué ha funcionado y qué ha dificultado el trabajo.
- Definir acciones de mejora concretas, responsables y momento de revisión.
- Comprobar el resultado de las acciones acordadas anteriormente.
- Registrar las conclusiones de las reuniones efectivamente celebradas en las [actas de reuniones](https://github.com/ifonlob/Cuidalia/wiki/Actas-de-reuniones).

## 8. Criterios de preparación y finalización de tareas

### Definition of Ready (DoR)

Una tarea estará preparada para comenzar cuando disponga de:

- Descripción clara, objetivo y criterios de aceptación verificables.
- Responsable, prioridad, estimación y sprint asignado.
- Dependencias identificadas y contratos disponibles cuando sean necesarios.
- Alcance suficientemente delimitado.

### Definition of Done (DoD)

Una tarea podrá considerarse finalizada cuando:

- Se hayan satisfecho sus criterios de aceptación.
- Se hayan ejecutado las comprobaciones pertinentes con resultado registrado.
- La Pull Request esté vinculada a la issue, revisada e integrada en la rama correspondiente cuando proceda.
- Se haya actualizado la documentación afectada.
- Las limitaciones o trabajos excluidos estén identificados y, si corresponde, vinculados a otras issues.
- El estado del tablero refleje la aceptación real del trabajo.

La ejecución automática de pruebas mediante CI/CD sigue siendo una mejora pendiente en el estado revisado el 13/12/2026. Mientras no esté disponible, deben registrarse las comprobaciones locales realizadas y no presentarlas como ejecuciones de CI. Cualquier excepción al criterio de finalización debe quedar explicitada.

## 9. Sincronización con GitHub Projects

El tablero de GitHub Projects será la fuente operativa de las tareas. Cada issue planificada deberá disponer de título, descripción, responsable, prioridad, estimación de horas, categoría, sprint, estado y criterios de aceptación. Las dependencias relevantes se enlazarán a las issues correspondientes.

Las fechas del calendario detallado deberán coincidir con las iteraciones de GitHub Projects. Cuando se integre una PR, se comprobará si la issue satisface todos sus criterios antes de cerrar o actualizar su estado.

Las funcionalidades implementadas en una rama o PR todavía abierta no se contabilizarán como integradas en `develop`.

## 10. Seguimiento del estado del proyecto

**Referencia del seguimiento: 13/12/2026.** Esta síntesis recoge el estado documentado y no sustituye al tablero ni constituye una nueva ejecución de pruebas.

| Sprint   | Situación documentada                                                                                                                                                          | Próximo paso                                                                                                  |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| Sprint 1 | Base técnica y organización inicial disponibles.                                                                                                                               | Mantener el entorno y la documentación actualizados.                                                          |
| Sprint 2 | RF-01 figura cerrada; autenticación y sesiones implementadas, con comprobaciones de interfaz y navegación todavía pendientes.                                                  | Aclarar los criterios pendientes y su seguimiento en las issues correspondientes.                             |
| Sprint 3 | RF-02 en desarrollo e integración. Backend, persistencia y componentes integrados; la conexión de la interfaz con la API está en la PR #181 abierta en la fecha de referencia. | Revisar la PR, conciliar estados, comprobar el recorrido integrado y completar las verificaciones pendientes. |
| Sprint 4 | Planificado.                                                                                                                                                                   | Confirmar dependencias y reglas de RF-03.                                                                     |
| Sprint 5 | Planificado.                                                                                                                                                                   | Preparar reglas de elegibilidad y casos de prueba de RF-04.                                                   |
| Sprint 6 | Planificado.                                                                                                                                                                   | Definir y verificar las transiciones de asignación.                                                           |
| Sprint 7 | Planificado.                                                                                                                                                                   | Preparar el recorrido de aceptación del trabajador.                                                           |
| Sprint 8 | Planificado.                                                                                                                                                                   | Consolidar pruebas y escenarios de validación del MVP.                                                        |
| Sprint 9 | Planificado.                                                                                                                                                                   | Preparar despliegue, documentación y cierre.                                                                  |

### Prioridades para el corte de evaluación del 16 de diciembre

- Actualizar el seguimiento de las issues con PR integradas y aclarar las verificaciones pendientes de RF-01 y RF-02.
- Distinguir los avances incorporados a `develop` de los pendientes de integración, como la [PR #181](https://github.com/ifonlob/Cuidalia/pull/181).
- Confirmar el calendario con el Project y la integración del presupuesto conciliado en #182.
- Mantener el registro de decisiones, impedimentos, resultados y aportaciones individuales.

## 11. Gestión de riesgos y cambios

| Riesgo                                          | Medida prevista                                                                                       |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Bloqueo entre frontend, backend y datos.        | Definir contratos, enlazar dependencias y trabajar con datos ficticios cuando sea posible.            |
| Disponibilidad reducida durante las vacaciones. | Ajustar la capacidad de los sprints y priorizar los requisitos `Must`.                                |
| Desviaciones de las estimaciones.               | Comparar esfuerzo previsto y real y revisar el trabajo pendiente.                                     |
| Errores de permisos o aislamiento de datos.     | Aplicar validaciones en servidor y pruebas de acceso no autorizado.                                   |
| Retrasos en la integración.                     | Mantener PR acotadas, revisión cruzada y evidencias de las pruebas.                                   |
| Problemas de calidad o accesibilidad.           | Verificar los criterios de aceptación desde cada sprint y reservar una validación global en Sprint 8. |

Ante un cambio significativo se registrará la fecha, motivo, impacto, responsable y decisión del equipo. Se actualizarán el backlog, las dependencias y las fechas afectadas sin perder el historial anterior.

## 12. Documentación relacionada

- [Plan detallado de nueve sprints — PR #151](https://github.com/ifonlob/Cuidalia/pull/151) y [actualización para el corte — PR #182](https://github.com/ifonlob/Cuidalia/pull/182).
- [GitHub Project](https://github.com/users/ifonlob/projects/6).
- [Propuesta consolidada](https://github.com/ifonlob/Cuidalia/blob/develop/docs/propuesta/PROPUESTA.md) · [Recursos y permisos](https://github.com/ifonlob/Cuidalia/blob/develop/docs/propuesta/04-recursos.md) · [Contrato del equipo](https://github.com/ifonlob/Cuidalia/blob/develop/docs/CONTRATO.md).
- [Repositorio de desarrollo](https://github.com/ifonlob/Cuidalia/tree/develop).
- [Product Backlog e issues](https://github.com/ifonlob/Cuidalia/issues).
- [Pull Requests](https://github.com/ifonlob/Cuidalia/pulls).
- [Actas de reuniones](https://github.com/ifonlob/Cuidalia/wiki/Actas-de-reuniones).
- [Registro de decisiones](https://github.com/ifonlob/Cuidalia/blob/develop/docs/DECISIONES.md).
- [Viabilidad técnica](https://github.com/ifonlob/Cuidalia/blob/develop/docs/propuesta/02-viabilidad-tecnica.md).
- [Objetivos y alcance](https://github.com/ifonlob/Cuidalia/blob/develop/docs/propuesta/03-objetivos-y-alcance.md).
- [Presupuesto](https://github.com/ifonlob/Cuidalia/blob/develop/docs/presupuesto.md).
- [Revisión legislativa](https://github.com/ifonlob/Cuidalia/blob/develop/docs/legislacion.md).

---

## 13. Seguimiento del proyecto y de los sprints 1–3

Esta sección aplica la plantilla de seguimiento a los tres primeros sprints. Los registros de S1 y S2 se reconstruyen a partir de las evidencias del proyecto disponibles para el corte; S3 recoge el seguimiento en curso. No se asignan fechas de reuniones, asistencia, acuerdos personales ni horas reales sin confirmación. Cada integrante debe completar o ratificar su aportación en el apartado 8 de cada ciclo. Las acciones propuestas se distinguen de los acuerdos ya documentados.

**Referencia técnica:** `develop` en [590ff4c](https://github.com/ifonlob/Cuidalia/tree/590ff4cdf76e62a0ba8d4bd04d8f1b9194cd9d5c); [PR #181](https://github.com/ifonlob/Cuidalia/pull/181) todavía abierta en esa referencia. La [PR #182](https://github.com/ifonlob/Cuidalia/pull/182) recoge la conciliación documental analizada para el corte; su integración posterior no se ha verificado. El calendario, las estimaciones y los criterios detallados se mantienen en el [plan de nueve sprints (PR #151)](https://github.com/ifonlob/Cuidalia/pull/151). Las fechas concretas de las iteraciones deben contrastarse con el Project; no se han recuperado todas en el diff disponible. Los sprints 1 y 2 utilizan estimaciones retrospectivas, no horas trabajadas acreditadas.

### Sprint 1 — Configuración y arquitectura

**Estado:** base técnica disponible según la documentación del proyecto; automatización CI pendiente. Registro retrospectivo, no acta de asistencia.

#### 1. Identificación y estado de partida

- **Equipo:** CUIDALIA Studio (Irene, Daniel, Pablo y Alejandro).
- **Fecha de reunión:** pendiente de confirmar con el equipo; reconstrucción documental del 13/12/2026.
- **Sprint / ciclo:** Sprint 1 — Configuración y arquitectura. Esfuerzo estimado retrospectivamente: **24 horas-persona**.
- **Integrantes presentes:** pendiente de confirmar.
- **Integrantes ausentes y cómo se compartirán los acuerdos:** asistencia pendiente de confirmar; compartir el registro mediante el enlace del README y el canal de coordinación del equipo (Discord).
- **Repositorio:** [ifonlob/Cuidalia](https://github.com/ifonlob/Cuidalia).
- **GitHub Project:** [Tablero de CUIDALIA](https://github.com/users/ifonlob/projects/6).
- **Propuesta informal (enlace y estado):** [documentación de propuesta](https://github.com/ifonlob/Cuidalia/tree/develop/docs/propuesta). No se ha identificado una versión informal separada ni acreditado su estado de entrega/revisión en este ciclo.
- **Propuesta formal (enlace y estado):** [propuesta consolidada](https://github.com/ifonlob/Cuidalia/blob/develop/docs/propuesta/PROPUESTA.md). Disponible como documentación del proyecto; confirmar si en la fecha del sprint era borrador, entregada o revisada.
- **¿Repo y Project accesibles para el equipo?:** el repositorio y el Project se usan para organizar el trabajo; el acceso individual de los cuatro integrantes en este ciclo no se ha comprobado. Incidencia pendiente de contrastar solo si alguien no puede acceder.

#### 2. Objetivo y alcance vigentes

- **Problema y persona usuaria:** coordinación de empresas de ayuda a domicilio necesita localizar servicios afectados por bajas y organizar sustituciones sin perder el control de los horarios y estados; el cuidador debe poder consultar y aceptar su propuesta.
- **Objetivo del producto:** facilitar la identificación, asignación y confirmación de sustituciones mediante una aplicación web.
- **MVP / resultado mínimo previsto:** recorrido de RF-01 a RF-05: autenticación, consulta de cuadrantes, identificación de servicios afectados, candidatos válidos, asignación y aceptación.
- **Incluye en este momento:** estructura MERN (React/Vite, Node/Express, MongoDB), comunicación de prueba cliente–API–base de datos, documentación del entorno y organización del trabajo. El resultado del sprint es una base para desarrollar las funcionalidades, no una sustitución funcional.
- **Queda fuera por ahora:** implementación completa de RF-01 a RF-05 en este sprint. En el MVP quedan fuera el portal familiar, fichaje, mapas, chat, notificaciones push, SOS, checklist, patrones, compatibilidad ponderada y generación automática de cuadrantes.
- **Supuestos o preguntas por validar:** entorno de ejecución común, procedimiento reproducible de arranque, separación de bases de prueba y criterios de integración; disponibilidad de CI.
- **¿Ha cambiado la propuesta o el alcance desde la reunión anterior?:** no aplica a un primer registro; no se reconstruye un acuerdo de cambio previo sin evidencia. La descripción actual del MVP se puede consultar en [viabilidad técnica](https://github.com/ifonlob/Cuidalia/blob/develop/docs/propuesta/02-viabilidad-tecnica.md) y [objetivos y alcance](https://github.com/ifonlob/Cuidalia/blob/develop/docs/propuesta/03-objetivos-y-alcance.md).

#### 3. Revisión desde la última reunión

| Trabajo previsto (issue/enlace)                             | Estado real                    | Qué se ha realizado                                                                        | Evidencia comprobable (enlace)                                                                                                                                                                                              | Criterio o resultado verificado                                                                                        |
| ----------------------------------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Base del frontend                                           | Disponible en el repositorio   | Estructura inicial del cliente y punto de entrada React.                                   | [Cliente en develop](https://github.com/ifonlob/Cuidalia/tree/590ff4cdf76e62a0ba8d4bd04d8f1b9194cd9d5c/client)                                                                                                              | Existe una base de cliente; no acredita el recorrido final por rol.                                                    |
| Base del backend                                            | Disponible en el repositorio   | Estructura de la API Express y comprobación de salud.                                      | [Servidor en develop](https://github.com/ifonlob/Cuidalia/tree/590ff4cdf76e62a0ba8d4bd04d8f1b9194cd9d5c/server) · [README](https://github.com/ifonlob/Cuidalia/blob/590ff4cdf76e62a0ba8d4bd04d8f1b9194cd9d5c/README.md)     | La documentación permite reproducir las comprobaciones de salud; no se acredita aquí una ejecución histórica concreta. |
| Conexión cliente–API–MongoDB                                | Base de integración disponible | Cata inicial y configuración para pruebas locales con base separada.                       | [README y procedimiento de ejecución](https://github.com/ifonlob/Cuidalia/blob/590ff4cdf76e62a0ba8d4bd04d8f1b9194cd9d5c/README.md)                                                                                          | Se dispone de un procedimiento de comprobación; queda por enlazar el resultado original de S1 si está registrado.      |
| Organización del repositorio y colaboración                 | Documentada                    | Separación de ramas, flujo de issues y PR y normas del equipo.                             | [AGENTS.md](https://github.com/ifonlob/Cuidalia/blob/develop/AGENTS.md) · [Contrato](https://github.com/ifonlob/Cuidalia/blob/develop/docs/CONTRATO.md) · [Historial](https://github.com/ifonlob/Cuidalia/commits/develop/) | Las normas y el historial son consultables. No se han comprobado las protecciones reales de ramas para este registro.  |
| [#101 — CI](https://github.com/ifonlob/Cuidalia/issues/101) | Pendiente al corte             | Las comprobaciones disponibles son locales; no hay workflows acreditados en la referencia. | [#101](https://github.com/ifonlob/Cuidalia/issues/101) · [PR #182](https://github.com/ifonlob/Cuidalia/pull/182)                                                                                                            | Automatización no acreditada; no se presenta el lint o los tests locales como CI.                                      |

- **Resultado demostrable del ciclo:** estructura técnica inicial y comprobación de comunicación entre las capas mediante el procedimiento del README. Es un resultado de infraestructura, no una funcionalidad completa del MVP. Los resultados exactos y la fecha de la demo inicial deben enlazarse si el equipo conserva esa evidencia.
- **Trabajo que no se terminó y motivo:** la automatización CI sigue pendiente al 13/12/2026; no consta en el material consultado la causa exacta de su aplazamiento en S1. RF-01 a RF-05 corresponden a ciclos posteriores.
- **¿Qué aprendimos o qué cambió nuestra comprensión?:** como conclusión retrospectiva, separar las capas y acordar cómo ejecutarlas permite abordar los requisitos funcionales con menos incertidumbre. La necesidad de distinguir pruebas locales de CI queda reflejada en la documentación posterior.

#### 4. Incidencias, riesgos y decisiones

| Incidencia, riesgo o cambio              | Efecto en el objetivo, alcance o calendario                   | Decisión / alternativa elegida y motivo                                                                                         | Responsable del siguiente paso                               | Fecha de comprobación                                      | Enlace                                                                                                                                                  |
| ---------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dependencia entre cliente, API y MongoDB | Un fallo de entorno puede impedir las pruebas de integración. | Mantener una estructura MERN común y procedimientos de arranque y prueba documentados.                                          | Referentes iniciales FE, BE y BD; QA verifica.               | En el arranque de S2; fecha histórica por confirmar.       | [README](https://github.com/ifonlob/Cuidalia/blob/develop/README.md)                                                                                    |
| CI pendiente                             | No se dispone de una comprobación automática por PR.          | Registrar resultados locales hasta implantar la automatización; decisión conciliada al corte, no atribuida a una reunión de S1. | Alejandro como QA inicial; referente vigente según rotación. | 16/12/2026: comprobar seguimiento, no exigir implantación. | [#101](https://github.com/ifonlob/Cuidalia/issues/101) · [#182](https://github.com/ifonlob/Cuidalia/pull/182)                                           |
| Uso de datos personales en pruebas       | Riesgo de privacidad en un producto de ayuda a domicilio.     | Usar exclusivamente datos ficticios en desarrollo, pruebas y demo, según la norma documentada.                                  | Equipo completo.                                             | En cada revisión de datos.                                 | [Contrato](https://github.com/ifonlob/Cuidalia/blob/develop/docs/CONTRATO.md) · [AGENTS.md](https://github.com/ifonlob/Cuidalia/blob/develop/AGENTS.md) |

#### 5. Retrospectiva breve

- **Mantener:** la separación frontend/backend/datos, el procedimiento común de ejecución y el seguimiento por issues y PR.
- **Cambiar:** evitar que una comprobación local o una tarea con trabajo pendiente se interpreten como aceptación completa; conservar enlaces a resultados concretos.
- **Probar en el próximo ciclo:** definir primero los contratos de autenticación y persistencia y documentar las pruebas ejecutadas. Responsables iniciales propuestos: Irene y Pablo, con Daniel y Alejandro como revisores de las áreas afectadas. Comprobar que frontend, backend, datos y QA pueden trabajar con el mismo contrato. Estas acciones son propuestas de mejora retrospectiva, no acuerdos de reunión confirmados.

#### 6. Plan del siguiente sprint o ciclo

- **Fechas previstas:** desde (fecha de inicio de S2 según Project, pendiente de verificar) hasta (fecha de fin de S2 según Project, pendiente de verificar).
- **Objetivo del sprint:** permitir que coordinación y cuidador inicien sesión y que el servidor controle el acceso según identidad y rol; preparar la verificación del recorrido de autenticación.
- **Qué queda fuera de este sprint:** consulta funcional de cuadrantes, bajas, candidatos, asignación y aceptación, así como las ampliaciones excluidas del MVP.

| Orden | Issue / resultado                                                                                                           | Por qué contribuye al objetivo                                       | Dependencias                      | Responsable(s) inicial(es)                              | Estimación / tamaño                                   | Cómo se comprobará                                                        |
| ----: | --------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | --------------------------------- | ------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------- |
|     1 | [#102 — RF-01](https://github.com/ifonlob/Cuidalia/issues/102): contrato de autenticación y persistencia                    | Define el comportamiento común de login, sesión, permisos y errores. | Base MERN y modelos iniciales.    | Irene (BE), Pablo (BD), revisión de Daniel y Alejandro. | Parte de las 48 h-persona del S2.                     | Contratos revisados, pruebas de errores y comportamiento de sesión.       |
|     2 | Persistencia de usuarios y sesiones ([PR #139](https://github.com/ifonlob/Cuidalia/pull/139), evidencia posterior)          | Permite identificar usuarios y gestionar sesiones revocables.        | Contrato de persistencia.         | Pablo.                                                  | Parte de S2; estimación individual en plan detallado. | Pruebas de modelos, índices y operaciones de sesiones.                    |
|     3 | API de autenticación y control de acceso                                                                                    | Protege recursos y aplica las reglas de identidad y rol.             | Contratos y datos.                | Irene (BE).                                             | Parte de S2.                                          | Login, renovación, revocación y accesos no autorizados.                   |
|     4 | Ciclo de sesión del cliente e interfaz FE-1                                                                                 | Hace utilizable el acceso para ambos perfiles.                       | Contrato HTTP y API.              | Daniel (FE).                                            | Parte de S2.                                          | Login desde entrada normal, navegación por rol y recarga.                 |
|     5 | [#146 — QA-1](https://github.com/ifonlob/Cuidalia/issues/146) y [#101 — CI](https://github.com/ifonlob/Cuidalia/issues/101) | Comprueba seguridad, aislamiento, revocación y regresiones.          | API, cliente y entorno de prueba. | Alejandro (QA), apoyo de BE/BD/FE.                      | Parte de S2.                                          | Pruebas automatizadas, navegador y evidencia de CI cuando esté operativa. |

- **¿El trabajo seleccionado es abordable con el tiempo y recursos disponibles?:** revisar. El plan estima 48 h-persona para S2, pero la capacidad histórica y las horas reales no se han contrastado. Priorizar contratos, API y pruebas; explicitar dependencias de interfaz y entorno HTTPS.
- **¿Qué debemos aclarar o dividir antes de empezar?:** contrato HTTP, política de sesiones, roles, persistencia, casos de error y condiciones de validación en navegador.
- **Próxima revisión:** cierre de S2 según la iteración del Project (fecha no verificada); se espera evidencia del flujo de login, renovación, revocación y acceso por rol, distinguiendo lo pendiente.

#### 7. Acuerdos y actualización del tablero

Estado verificable a partir de la documentación disponible; confirmar las actuaciones históricas del equipo antes de dar los pendientes por cumplidos.

- [x] Issues seleccionadas vinculadas al objetivo: RF-01 y QA-1 identificadas en el backlog posterior.
- [ ] Prioridades y dependencias actualizadas en el Project: comprobar.
- [x] Responsables iniciales y colaboración visibles en la documentación del reparto S1–S2.
- [ ] Estados del Project coinciden con la situación real: no verificado.
- [ ] Bloqueos anotados con siguiente paso en las issues históricas: revisar #101.
- [ ] Documentación enlazada y actualizada, sin copias contradictorias: confirmar integración de #182 y sincronización de wiki.
- [ ] Fecha de revisión comunicada a quienes no estuvieron: pendiente de confirmar asistencia y comunicación.

**Acuerdos que debe recordar el equipo:** conservar el reparto inicial de roles, trabajar por ramas y PR, documentar pruebas reproducibles y utilizar datos ficticios. Confirmar los acuerdos adoptados efectivamente en S1; las normas vigentes están recogidas en el [contrato](https://github.com/ifonlob/Cuidalia/blob/develop/docs/CONTRATO.md).

#### 8. Aportación individual

La documentación disponible identifica el reparto inicial, pero el diff de #182 no desglosa las aportaciones individuales de S1 con sus commits o PR originales. Cada estudiante debe añadir su propia descripción y un enlace directo a su trabajo; el rol no acredita por sí solo la ejecución.

| Estudiante         | Aportación propia concreta                                                                                   | Evidencia / enlace                                                                                                                 | Decisión o problema que puede explicar                                                        | Siguiente paso                                                              |
| ------------------ | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Irene Foncubierta  | Pendiente de completar personalmente: trabajo de infraestructura o backend efectivamente realizado en S1.    | [Servidor e historial](https://github.com/ifonlob/Cuidalia/tree/develop/server); añadir commit/PR propio.                          | Explicar la configuración del servidor y su comunicación con las otras capas, si corresponde. | Enlazar la evidencia propia y confirmar el traspaso a RF-01.                |
| Daniel Espinosa    | Pendiente de completar personalmente: trabajo de cliente o frontend efectivamente realizado en S1.           | [Cliente](https://github.com/ifonlob/Cuidalia/tree/develop/client); añadir commit/PR propio.                                       | Explicar la estructura inicial del cliente y consumo de la API, si corresponde.               | Enlazar la evidencia propia y preparar el acceso.                           |
| Pablo Reyes        | Pendiente de completar personalmente: trabajo de configuración o datos efectivamente realizado en S1.        | [Historial del repositorio](https://github.com/ifonlob/Cuidalia/commits/develop/); añadir commit/PR propio.                        | Explicar el entorno de datos y su separación para pruebas, si corresponde.                    | Enlazar la evidencia propia y preparar persistencia de usuarios y sesiones. |
| Alejandro Espinosa | Pendiente de completar personalmente: comprobaciones de infraestructura o QA efectivamente realizadas en S1. | [#101](https://github.com/ifonlob/Cuidalia/issues/101) como seguimiento de CI, no como prueba de autoría; añadir evidencia propia. | Explicar qué comprobaciones se hicieron y cuáles quedaron pendientes.                         | Enlazar resultados originales y preparar QA de RF-01.                       |

---

### Sprint 2 — RF-01: Autenticación y roles

**Estado:** implementación de API, sesiones y ciclo de sesión del cliente integrada; RF-01 y QA-1 figuran cerradas administrativamente, pero la puerta de salida completa no está acreditada.

#### 1. Identificación y estado de partida

- **Equipo:** CUIDALIA Studio (Irene, Daniel, Pablo y Alejandro).
- **Fecha de reunión:** pendiente de confirmar; reconstrucción documental del 13/12/2026.
- **Sprint / ciclo:** Sprint 2 — RF-01, autenticación, roles y CI. Esfuerzo estimado retrospectivamente: **48 horas-persona**.
- **Integrantes presentes:** pendiente de confirmar.
- **Integrantes ausentes y cómo se compartirán los acuerdos:** pendiente de confirmar; compartir por enlace desde el README y Discord.
- **Repositorio:** [CUIDALIA](https://github.com/ifonlob/Cuidalia).
- **GitHub Project:** [Tablero](https://github.com/users/ifonlob/projects/6).
- **Propuesta informal (enlace y estado):** [documentación de propuesta](https://github.com/ifonlob/Cuidalia/tree/develop/docs/propuesta); versión informal y estado histórico pendientes de confirmar.
- **Propuesta formal (enlace y estado):** [propuesta consolidada](https://github.com/ifonlob/Cuidalia/blob/develop/docs/propuesta/PROPUESTA.md); alcance documentado; estado histórico de entrega/revisión pendiente de confirmar.
- **¿Repo y Project accesibles para el equipo?:** hay actividad de issues y PR y uso del repositorio; permisos individuales del Project pendientes de comprobación.

#### 2. Objetivo y alcance vigentes

- **Problema y persona usuaria:** coordinación y cuidadores necesitan acceder únicamente a los recursos que les corresponden antes de gestionar servicios y sustituciones.
- **Objetivo del producto:** facilitar el recorrido de sustitución con control de acceso y aislamiento de información por empresa y rol.
- **MVP / resultado mínimo previsto:** RF-01 a RF-05, con acceso autenticado como dependencia transversal.
- **Incluye en este momento:** RF-01: autenticación, hash de contraseñas, sesiones persistentes, autorización, ciclo de sesión del cliente, interfaz de acceso y verificación de permisos y revocación.
- **Queda fuera por ahora:** funcionalidades de consulta de cuadrantes y sustitución (RF-02 a RF-05) y las ampliaciones del MVP: portal familiar, fichaje, mapas, chat, push, SOS, checklist y automatizaciones avanzadas.
- **Supuestos o preguntas por validar:** UI de login y navegación por rol disponibles desde la entrada normal; entorno HTTPS con proxy para las pruebas de navegador; CI operativa; datos de prueba aislados.
- **¿Ha cambiado la propuesta o el alcance desde la reunión anterior?:** no se identifica un cambio funcional acreditado del MVP. En la conciliación del corte se distingue el cierre administrativo de #102 y #146 de la aceptación completa y se conserva el seguimiento de la interfaz, el proxy y CI. Véase [PR #182](https://github.com/ifonlob/Cuidalia/pull/182).

#### 3. Revisión desde la última reunión

| Trabajo previsto (issue/enlace)                                                | Estado real                                  | Qué se ha realizado                                                                                     | Evidencia comprobable (enlace)                                                                                                                                                                                                                        | Criterio o resultado verificado                                                                                                                |
| ------------------------------------------------------------------------------ | -------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| [#102 — RF-01](https://github.com/ifonlob/Cuidalia/issues/102): contrato y API | Integrados; aceptación completa pendiente    | Definición del contrato, autenticación, gestión de sesiones y control de acceso en servidor.            | [Contrato HTTP](https://github.com/ifonlob/Cuidalia/blob/develop/docs/RF-01-CONTRATO-HTTP.md) · [Decisiones](https://github.com/ifonlob/Cuidalia/blob/develop/docs/DECISIONES.md)                                                                     | Comportamiento de API y gestión de sesiones documentados; el cierre de #102 no acredita el login visible.                                      |
| Persistencia de usuarios y sesiones                                            | Integrada                                    | Modelos, índices y operaciones de persistencia de cuentas y sesiones.                                   | [PR #139](https://github.com/ifonlob/Cuidalia/pull/139) · [Contrato de persistencia](https://github.com/ifonlob/Cuidalia/blob/develop/docs/RF-01-PERSISTENCIA.md)                                                                                     | Evidencia de implementación de persistencia; revisar sus criterios concretos en la PR.                                                         |
| Ciclo de sesión del cliente                                                    | Integrado parcialmente respecto al recorrido | `AuthProvider` y ciclo de sesión del cliente; la entrada principal todavía muestra la portada de salud. | [main.jsx](https://github.com/ifonlob/Cuidalia/blob/590ff4cdf76e62a0ba8d4bd04d8f1b9194cd9d5c/client/src/main.jsx) · [App.jsx](https://github.com/ifonlob/Cuidalia/blob/590ff4cdf76e62a0ba8d4bd04d8f1b9194cd9d5c/client/src/App.jsx)                   | No se acredita login y navegación por rol desde la entrada normal.                                                                             |
| [#146 — QA-1](https://github.com/ifonlob/Cuidalia/issues/146): Parte 1         | Integrada; issue cerrada administrativamente | QA automatizado de aislamiento, revocación y concurrencia.                                              | [PR #147](https://github.com/ifonlob/Cuidalia/pull/147) · [commit ebe1047](https://github.com/ifonlob/Cuidalia/commit/ebe10475941472c853ccc48bc59b0372f807b28b) · [Informe QA-1](https://github.com/ifonlob/Cuidalia/blob/develop/docs/RF-01-QA-1.md) | Resultado publicado de esa rama: 470 pruebas de servidor en 45 archivos, 57 de cliente en 8 archivos y lint limpio. No es una ejecución nueva. |
| QA-1: Parte 2, navegador real                                                  | Pendiente                                    | Lista de verificación preparada; depende de FE-1 y proxy HTTPS.                                         | [Informe QA-1](https://github.com/ifonlob/Cuidalia/blob/develop/docs/RF-01-QA-1.md)                                                                                                                                                                   | Recorrido de navegador con ambos roles y proxy HTTPS todavía no acreditado.                                                                    |
| [#101 — CI](https://github.com/ifonlob/Cuidalia/issues/101)                    | Pendiente                                    | Pruebas ejecutadas localmente, sin workflows acreditados.                                               | [#101](https://github.com/ifonlob/Cuidalia/issues/101) · [#182](https://github.com/ifonlob/Cuidalia/pull/182)                                                                                                                                         | No se atribuyen los resultados a CI.                                                                                                           |

- **Resultado demostrable del ciclo:** API de autenticación y autorización, gestión de sesiones persistentes y comprobaciones automatizadas. La evidencia de QA-1 corresponde a `ebe1047`; no equivale a una demostración completa de acceso y navegación por rol.
- **Trabajo que no se terminó y motivo:** FE-1, navegación global por rol, Parte 2 de QA-1 y CI. Las verificaciones de navegador dependen del montaje de la interfaz y del entorno HTTPS autorizado. El cierre administrativo de #102/#146 no elimina esos pendientes.
- **¿Qué aprendimos o qué cambió nuestra comprensión?:** una funcionalidad puede tener su API y pruebas automatizadas disponibles sin que el recorrido completo esté aceptado. Es necesario registrar cada tipo de comprobación por separado y enlazar los pendientes a tareas de seguimiento.

#### 4. Incidencias, riesgos y decisiones

| Incidencia, riesgo o cambio                                  | Efecto en el objetivo, alcance o calendario                               | Decisión / alternativa elegida y motivo                                                                                  | Responsable del siguiente paso                                          | Fecha de comprobación                                               | Enlace                                                                                                                                                                                      |
| ------------------------------------------------------------ | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Gestión de sesiones y permisos                               | Condiciona la seguridad y las consultas posteriores.                      | Mantener el contrato de autenticación y persistencia, con revocación y control de acceso en servidor.                    | Irene (BE inicial) y Pablo (BD inicial), traspaso a responsables de S3. | En las pruebas de RF-01 y al integrar RF-02.                        | [Contrato HTTP](https://github.com/ifonlob/Cuidalia/blob/develop/docs/RF-01-CONTRATO-HTTP.md) · [Persistencia](https://github.com/ifonlob/Cuidalia/blob/develop/docs/RF-01-PERSISTENCIA.md) |
| FE-1 y navegación por rol pendientes                         | Impide aceptar el recorrido de RF-01 desde la entrada normal.             | Mantener pendiente el criterio completo; enlazar su seguimiento y coordinar el montaje.                                  | Daniel, referente FE de RF-01, con Irene, FE de S3.                     | 16/12/2026: comprobar seguimiento; ejecución según disponibilidad.  | [#102](https://github.com/ifonlob/Cuidalia/issues/102) · [Informe QA-1](https://github.com/ifonlob/Cuidalia/blob/develop/docs/RF-01-QA-1.md)                                                |
| QA-1 Parte 2 depende de UI y HTTPS                           | No se acredita el navegador real ni el comportamiento de proxy.           | Conservar la lista de verificación y ejecutarla cuando se disponga del entorno autorizado.                               | Alejandro, autor de QA-1, con apoyo del QA vigente.                     | Cuando FE-1 y HTTPS estén disponibles; comprobar registro al corte. | [#146](https://github.com/ifonlob/Cuidalia/issues/146) · [PR #147](https://github.com/ifonlob/Cuidalia/pull/147)                                                                            |
| CI pendiente                                                 | No se automatizan las comprobaciones de cada PR.                          | Mantener la evidencia local y el seguimiento de #101; no declarar CI verde.                                              | QA e integración según el reparto vigente.                              | 16/12/2026: comprobar estado.                                       | [#101](https://github.com/ifonlob/Cuidalia/issues/101)                                                                                                                                      |
| Cambio de planificación y rotación documentado después de S2 | Se redistribuye la responsabilidad técnica de los siguientes incrementos. | Plan de nueve sprints integrado el 11/12/2026; separar RF-02, RF-03, RF-04 y RF-05a/b y validar capacidad en cada ciclo. | Equipo completo.                                                        | Inicio y revisiones de S3; contraste al corte.                      | [PR #151](https://github.com/ifonlob/Cuidalia/pull/151) · [PR #182](https://github.com/ifonlob/Cuidalia/pull/182)                                                                           |

#### 5. Retrospectiva breve

- **Mantener:** contratos técnicos explícitos, separación de responsabilidades, pruebas de seguridad y registro de resultados con la versión del código.
- **Cambiar:** no equiparar el cierre de una issue con la aceptación del recorrido completo cuando falten criterios, interfaz o pruebas de navegador.
- **Probar en el próximo ciclo:** revisar los criterios de aceptación y dependencias antes de cerrar las issues, con matriz de pruebas de RF-02. Pablo (QA de S3) y responsables de cada subtarea pueden comprobar que cada criterio tiene evidencia, o un pendiente explícito con siguiente paso. Propuesta de mejora para validar con el equipo.

#### 6. Plan del siguiente sprint o ciclo

- **Fechas previstas:** inicio y fin de S3 según [calendario del plan](https://github.com/ifonlob/Cuidalia/pull/151) y Project, pendientes de contrastar. Consta que S3 está en curso el 11 y el 13/12/2026.
- **Objetivo del sprint:** consultar los servicios programados de la empresa por periodo con datos reales de la API.
- **Qué queda fuera de este sprint:** CRUD de turnos, gestión de bajas (RF-03), candidatos (RF-04), asignación/aceptación (RF-05), calendario avanzado y ampliaciones del MVP.

| Orden | Issue / resultado                                                                                                                                                                                                                                                         | Por qué contribuye al objetivo                                              | Dependencias                                                     | Responsable(s) inicial(es)                     | Estimación / tamaño              | Cómo se comprobará                                                            |
| ----: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------- | ---------------------------------------------- | -------------------------------- | ----------------------------------------------------------------------------- |
|     1 | [#152 — Contrato HTTP](https://github.com/ifonlob/Cuidalia/issues/152)                                                                                                                                                                                                    | Define intervalo, DTO, orden, permisos y errores comunes a todas las capas. | S2-01, contrato de RF-01.                                        | Daniel (BE); Irene, Alejandro y Pablo revisan. | **2 h** (S3-01).                 | Contrato de GET /api/visits revisado por FE, BD y QA.                         |
|     2 | [#154](https://github.com/ifonlob/Cuidalia/issues/154), [#155](https://github.com/ifonlob/Cuidalia/issues/155), [#156](https://github.com/ifonlob/Cuidalia/issues/156), [#157](https://github.com/ifonlob/Cuidalia/issues/157): persistencia, consultas y datos ficticios | Permite recuperar servicios de la empresa por intervalo.                    | Contrato y modelos de datos.                                     | Alejandro (BD).                                | Parte de las 43 h-persona de S3. | Consultas por empresa, solapamiento temporal y datos aislados.                |
|     3 | [#158](https://github.com/ifonlob/Cuidalia/issues/158), [#159](https://github.com/ifonlob/Cuidalia/issues/159), [#160](https://github.com/ifonlob/Cuidalia/issues/160): filtros, endpoint protegido y pruebas                                                             | Expone servicios válidos sin acceder a datos de otra empresa.               | Contrato, datos y autenticación de servidor.                     | Daniel (BE).                                   | Parte de S3.                     | Validaciones, 200/401/403/400/503 según caso, aislamiento y regresiones.      |
|     4 | [#161](https://github.com/ifonlob/Cuidalia/issues/161), [#162](https://github.com/ifonlob/Cuidalia/issues/162), [#163](https://github.com/ifonlob/Cuidalia/issues/163): vista, servicio HTTP y filtros                                                                    | Permite elegir la semana y consultar la información desde la interfaz.      | Contrato y datos de ejemplo; puede avanzar en paralelo con BE.   | Irene (FE).                                    | Parte de S3.                     | Tabla semanal, filtros, comportamiento de interfaz y cliente HTTP.            |
|     5 | [#164 — Integración](https://github.com/ifonlob/Cuidalia/issues/164)                                                                                                                                                                                                      | Sustituye datos de ejemplo por resultados de la API.                        | Endpoint, servicio HTTP y componentes.                           | Irene (FE), revisión de Daniel.                | Parte de S3.                     | Carga, vacío, error, reintento, cambio de semana y datos reales.              |
|     6 | [#165](https://github.com/ifonlob/Cuidalia/issues/165)–[#168](https://github.com/ifonlob/Cuidalia/issues/168): QA y aceptación                                                                                                                                            | Acredita los criterios de RF-02 de forma independiente.                     | Contrato, matriz de datos, API, interfaz integrada y navegación. | Pablo (QA), apoyo de Alejandro.                | Parte de S3.                     | Matriz, QA de API, recorrido UI y registro de resultado, bloqueos y traspaso. |

- **¿El trabajo seleccionado es abordable con el tiempo y recursos disponibles?:** revisar. El plan prevé 43 h-persona y 16 subtareas. Se puede avanzar en contratos, API y componentes aunque falte la navegación global; la puerta de salida de RF-02 depende de resolver el acceso desde la aplicación y del QA independiente.
- **¿Qué debemos aclarar o dividir antes de empezar?:** definir intervalo, zona horaria, DTO, permisos y orden del endpoint; identificar los pendientes heredados de RF-01 y separar integración de aceptación. La decisión posterior fija semana de Madrid y fin exclusivo; véase [DECISIONES.md](https://github.com/ifonlob/Cuidalia/blob/develop/docs/DECISIONES.md).
- **Próxima revisión:** 16/12/2026 como corte documental; cierre del sprint según Project. Mostrar contrato, persistencia, endpoint, interfaz, resultados de pruebas y pendientes.

#### 7. Acuerdos y actualización del tablero

- [x] Issues seleccionadas vinculadas al objetivo: #103 y subtareas de RF-02 identificadas.
- [ ] Prioridades y dependencias actualizadas en el Project: contrastar campos e iteraciones.
- [x] Responsables iniciales y colaboración visibles en el plan de rotación y la evidencia documental.
- [ ] Estados del Project coinciden con la situación real: revisar cierres administrativos #102 y #146 y pendientes derivados.
- [x] Bloqueos anotados con siguiente paso en la propuesta de conciliación de #182; pendiente confirmar enlaces en las issues.
- [ ] Documentación enlazada y actualizada, sin mantener copias contradictorias: confirmar integración de #182 y actualización de wiki.
- [ ] Fecha de revisión comunicada a quienes no estuvieron: pendiente de confirmar.

**Acuerdos que debe recordar el equipo:** mantener las restricciones de RF-01 en los endpoints posteriores; no declarar aceptada la autenticación completa hasta disponer de las evidencias del recorrido por rol; utilizar la rotación prevista desde S3 y conservar el QA independiente. Confirmar el traslado de los pendientes en las issues, conforme a [#151](https://github.com/ifonlob/Cuidalia/pull/151) y la conciliación de [#182](https://github.com/ifonlob/Cuidalia/pull/182).

#### 8. Aportación individual

Descripción inicial basada en evidencias del proyecto; cada integrante debe confirmar la autoría concreta, añadir su propia explicación y completar los enlaces individuales que falten.

| Estudiante         | Aportación propia concreta                                                                                                                      | Evidencia / enlace                                                                                                                                                                                         | Decisión o problema que puede explicar                                     | Siguiente paso                                                              |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Irene Foncubierta  | Referente inicial de backend de RF-01. Pendiente de que Irene identifique su implementación concreta y PR propia de autenticación/autorización. | [Contrato HTTP RF-01](https://github.com/ifonlob/Cuidalia/blob/develop/docs/RF-01-CONTRATO-HTTP.md) · [Decisiones](https://github.com/ifonlob/Cuidalia/blob/develop/docs/DECISIONES.md); añadir PR propia. | Explicar las reglas de acceso y gestión de sesiones que haya implementado. | Realizar traspaso de BE a Daniel y asumir FE de S3.                         |
| Daniel Espinosa    | Referente inicial de frontend de RF-01; el ciclo de sesión está integrado. Pendiente confirmar su aportación específica con PR propia.          | [Cliente](https://github.com/ifonlob/Cuidalia/tree/develop/client) · [Informe QA-1](https://github.com/ifonlob/Cuidalia/blob/develop/docs/RF-01-QA-1.md); añadir PR propia.                                | Explicar el ciclo de sesión y la dependencia pendiente del login visible.  | Coordinar FE-1 con Irene y asumir BE de S3.                                 |
| Pablo Reyes        | Modelos, índices y operaciones de usuarios y sesiones.                                                                                          | [PR #139](https://github.com/ifonlob/Cuidalia/pull/139).                                                                                                                                                   | Explicar el contrato de persistencia y el tratamiento de sesiones.         | Traspasar los datos a Alejandro y asumir QA de S3.                          |
| Alejandro Espinosa | QA automatizado de autenticación: aislamiento, revocación y concurrencia.                                                                       | [PR #147](https://github.com/ifonlob/Cuidalia/pull/147) · [Informe QA-1](https://github.com/ifonlob/Cuidalia/blob/develop/docs/RF-01-QA-1.md).                                                             | Explicar alcance de Parte 1 y dependencia de interfaz/HTTPS para Parte 2.  | Traspasar QA a Pablo, asumir BD de S3 y retomar Parte 2 cuando sea posible. |

---

### Sprint 3 — RF-02: Cuadrantes

**Estado:** en curso al 13/12/2026. Persistencia, API protegida, tabla, selector y cliente HTTP integrados; integración real de la pantalla en PR #181 abierta en la referencia. Aceptación independiente de RF-02 pendiente.

#### 1. Identificación y estado de partida

- **Equipo:** CUIDALIA Studio (Irene, Daniel, Pablo y Alejandro).
- **Fecha de reunión:** pendiente de confirmar; seguimiento documental del 13/12/2026 para el corte del 16/12/2026.
- **Sprint / ciclo:** Sprint 3 — RF-02, Cuadrantes. **43 horas-persona estimadas y 16 subtareas**.
- **Integrantes presentes:** pendiente de confirmar.
- **Integrantes ausentes y cómo se compartirán los acuerdos:** pendiente de confirmar; publicar el seguimiento enlazado desde README y comunicar decisiones y bloqueos por Discord.
- **Repositorio:** [CUIDALIA](https://github.com/ifonlob/Cuidalia), referencia integrada [590ff4c](https://github.com/ifonlob/Cuidalia/tree/590ff4cdf76e62a0ba8d4bd04d8f1b9194cd9d5c); PR [#181](https://github.com/ifonlob/Cuidalia/pull/181) y [#182](https://github.com/ifonlob/Cuidalia/pull/182) consultadas como evidencia de cambios pendientes de verificar en la rama integrada.
- **GitHub Project:** [Tablero de CUIDALIA](https://github.com/users/ifonlob/projects/6).
- **Propuesta informal (enlace y estado):** [documentación de propuesta](https://github.com/ifonlob/Cuidalia/tree/develop/docs/propuesta); confirmar versión informal y estado de entrega.
- **Propuesta formal (enlace y estado):** [PROPUESTA.md](https://github.com/ifonlob/Cuidalia/blob/develop/docs/propuesta/PROPUESTA.md); documentación consolidada con revisión propuesta en #182. No se ha acreditado la entrega o revisión formal por el profesorado en el material disponible.
- **¿Repo y Project accesibles para el equipo?:** hay trabajo integrado y PR de los cuatro integrantes, y el documento de #182 referencia las asignaciones del tablero. Confirmar el acceso individual y el acceso de lectura para el profesorado; no se ha inspeccionado directamente la configuración del Project.

#### 2. Objetivo y alcance vigentes

- **Problema y persona usuaria:** la persona coordinadora necesita conocer los servicios programados de su empresa y consultarlos por periodo para poder identificar posteriormente los afectados por una baja.
- **Objetivo del producto:** facilitar la gestión de bajas y sustituciones con una consulta clara de turnos, selección de candidatos válidos, asignación y aceptación.
- **MVP / resultado mínimo previsto:** RF-01 a RF-05. S3 aporta RF-02, la consulta de servicios programados.
- **Incluye en este momento:** consulta de solo lectura por periodo, persistencia y datos ficticios de visitas, API protegida `GET /api/visits`, tabla semanal, selector de semana, cliente HTTP, estados de carga/vacío/error/reintento y verificaciones de permisos y aislamiento. Semana en `Europe/Madrid`, desde lunes a las 00:00 hasta el lunes siguiente a las 00:00 (fin exclusivo); API con instantes UTC y visitas que solapan el intervalo.
- **Queda fuera por ahora:** CRUD de turnos, gestión de bajas (RF-03), candidatos (RF-04), asignación y aceptación (RF-05), calendario avanzado, portal familiar, fichaje, mapas, chat, notificaciones y otras ampliaciones.
- **Supuestos o preguntas por validar:** completar navegación global, QA independiente, aceptación de subtareas y traspaso; representar afectación e indisponibilidad para RF-03 y siguientes ciclos; confirmar capacidad navideña y disponibilidad de entorno HTTPS.
- **¿Ha cambiado la propuesta o el alcance desde la reunión anterior?:** sí, cambia la planificación de seis a nueve sprints y se aplica la rotación (Irene FE, Daniel BE, Pablo QA, Alejandro BD), sin ampliar el alcance funcional del MVP. También se concretan el intervalo temporal de consulta y el DTO con `caregiver.id`. Referencias: [PR #151](https://github.com/ifonlob/Cuidalia/pull/151), [registro de decisiones](https://github.com/ifonlob/Cuidalia/blob/develop/docs/DECISIONES.md) y [PR #182](https://github.com/ifonlob/Cuidalia/pull/182).

#### 3. Revisión desde la última reunión

| Trabajo previsto (issue/enlace)                                                                                                                                                                                                                                | Estado real                                                            | Qué se ha realizado                                                                               | Evidencia comprobable (enlace)                                                                                                                                                                                            | Criterio o resultado verificado                                                                                                                                                  |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [#154](https://github.com/ifonlob/Cuidalia/issues/154), [#155](https://github.com/ifonlob/Cuidalia/issues/155), [#156](https://github.com/ifonlob/Cuidalia/issues/156), [#157](https://github.com/ifonlob/Cuidalia/issues/157) — persistencia y datos          | Integrados; issues cerradas                                            | Modelo/consultas de visitas, datos ficticios y filtrado por empresa y periodo.                    | PR [#169](https://github.com/ifonlob/Cuidalia/pull/169), [#170](https://github.com/ifonlob/Cuidalia/pull/170), [#171](https://github.com/ifonlob/Cuidalia/pull/171), [#172](https://github.com/ifonlob/Cuidalia/pull/172) | Persistencia y consultas incorporadas; Alejandro apoya la preparación de datos de QA.                                                                                            |
| [#152 — Contrato HTTP](https://github.com/ifonlob/Cuidalia/issues/152)                                                                                                                                                                                         | Integrado y revisado por FE; issue abierta                             | Ruta, intervalo, DTO, orden, permisos y errores definidos.                                        | [PR #173](https://github.com/ifonlob/Cuidalia/pull/173) · [Contrato RF-02](https://github.com/ifonlob/Cuidalia/blob/develop/docs/RF-02-CONTRATO-HTTP.md)                                                                  | Daniel debe recoger la revisión de BD y QA antes del cierre.                                                                                                                     |
| [#158 — Filtros de API](https://github.com/ifonlob/Cuidalia/issues/158)                                                                                                                                                                                        | Integrados y aprobados; issue abierta                                  | Validación de formato, orden y límite; errores de autenticación/rol antes de validación.          | [PR #174](https://github.com/ifonlob/Cuidalia/pull/174) · [PR #176](https://github.com/ifonlob/Cuidalia/pull/176)                                                                                                         | Evidencia disponible para revisar y cerrar la subtarea.                                                                                                                          |
| [#159 — Endpoint protegido y DTO](https://github.com/ifonlob/Cuidalia/issues/159)                                                                                                                                                                              | Integrado; aceptación pendiente                                        | `GET /api/visits`, aislamiento por empresa y proyección del DTO; incorporación de `caregiver.id`. | [PR #175](https://github.com/ifonlob/Cuidalia/pull/175) · [PR #180](https://github.com/ifonlob/Cuidalia/pull/180)                                                                                                         | Cobertura de 200 con lista/vacío, 401, 403 y 503; GitHub descartó la aprobación de #175 al cambiar la base antes del merge.                                                      |
| [#160 — Pruebas de backend](https://github.com/ifonlob/Cuidalia/issues/160)                                                                                                                                                                                    | Integradas; aceptación pendiente                                       | Pruebas de fechas, orden, vacío, rol, aislamiento, proyecciones y MongoDB caído.                  | [PR #176](https://github.com/ifonlob/Cuidalia/pull/176) · [commit 07d5449](https://github.com/ifonlob/Cuidalia/commit/07d5449706000ef8530bcc818aa7bb56e9a06af3)                                                           | 526 pruebas de servidor en 50 archivos y lint limpio en esa rama; 503 comprobado al cerrar MongoDB. GitHub descartó la aprobación al cambiar la base antes del merge.            |
| [#161](https://github.com/ifonlob/Cuidalia/issues/161), [#162](https://github.com/ifonlob/Cuidalia/issues/162), [#163](https://github.com/ifonlob/Cuidalia/issues/163) — tabla, servicio HTTP y filtros                                                        | Integrados; issues cerradas                                            | Vista de Cuadrantes, tabla, selector semanal y servicio HTTP.                                     | [PR #177](https://github.com/ifonlob/Cuidalia/pull/177) · [PR #178](https://github.com/ifonlob/Cuidalia/pull/178) · [PR #179](https://github.com/ifonlob/Cuidalia/pull/179)                                               | Componentes integrados; la pantalla de la base `develop` aún usa datos de ejemplo.                                                                                               |
| [#164 — Integración real](https://github.com/ifonlob/Cuidalia/issues/164)                                                                                                                                                                                      | Implementada y comprobada en rama; pendiente de revisión e integración | Conexión de la pantalla con API y estados de carga, vacío, error y reintento.                     | [PR #181](https://github.com/ifonlob/Cuidalia/pull/181) · [commit 189327a](https://github.com/ifonlob/Cuidalia/commit/189327a87713fdc9855d4ae29edb9202c8df5267)                                                           | 137 pruebas de cliente en 15 archivos; lint y build correctos; aislamiento, cambio de semana, error y reintento en navegador con montaje aislado. No acredita navegación global. |
| [#165](https://github.com/ifonlob/Cuidalia/issues/165), [#166](https://github.com/ifonlob/Cuidalia/issues/166), [#167](https://github.com/ifonlob/Cuidalia/issues/167), [#168](https://github.com/ifonlob/Cuidalia/issues/168) — QA independiente y aceptación | Pendiente de completar y documentar                                    | Plan de matriz, QA de API, verificación UI y traspaso.                                            | Issues enlazadas y [seguimiento documental de #182](https://github.com/ifonlob/Cuidalia/pull/182)                                                                                                                         | Falta evidencia del QA independiente completo para aceptar [#103](https://github.com/ifonlob/Cuidalia/issues/103).                                                               |

- **Resultado demostrable del ciclo:** base integrada de Cuadrantes con persistencia, endpoint protegido, tabla y selector semanal. En la rama #181 existe evidencia de conexión real mediante montaje aislado, todavía distinta de la versión integrada.
- **Trabajo que no se terminó y motivo:** revisar/integrar #181, completar navegación global y QA independiente, recoger revisión BD/QA de #152, conciliar #158 y asentar aceptación de #159/#160. El login desde la entrada normal y las verificaciones HTTPS de RF-01 siguen pendientes; CI continúa en #101.
- **¿Qué aprendimos o qué cambió nuestra comprensión?:** el nombre de un cuidador no es una identidad estable; por eso el contrato añade `caregiver.id`. Los intervalos de consulta requieren una zona horaria y límites explícitos. Las pruebas aisladas de una PR no acreditan el recorrido integrado desde la entrada normal. La trazabilidad de una PR y una issue debe distinguir integración de aceptación.

##### Evidencias de regresión y límites

| Versión y entorno                                                                                                                                   | Resultado publicado                                                                                                         | Qué no acredita                                                                                               |
| --------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| [07d5449](https://github.com/ifonlob/Cuidalia/commit/07d5449706000ef8530bcc818aa7bb56e9a06af3), rama #176, Vitest/Supertest y MongoDB local aislado | 526 pruebas de servidor (50 archivos), lint limpio y comprobación de 503 por fallo de MongoDB.                              | QA independiente de #166 ni versiones posteriores.                                                            |
| [590ff4c](https://github.com/ifonlob/Cuidalia/tree/590ff4cdf76e62a0ba8d4bd04d8f1b9194cd9d5c), entorno local, Node.js 24 y bases aisladas            | 526 pruebas de servidor y 119 de cliente; lint de ambos y build de cliente correctos, según el seguimiento de #182.         | Código de #181, recorrido completo en navegador o QA independiente.                                           |
| [189327a](https://github.com/ifonlob/Cuidalia/commit/189327a87713fdc9855d4ae29edb9202c8df5267), rama #181, Chrome, Express y MongoDB aislado        | 137 pruebas de cliente (15 archivos), lint y build correctos; aislamiento, cambio de semana, error y reintento comprobados. | No acredita navegación global, renovación por caducidad en ese navegador ni suite de servidor ejecutada allí. |

Los resultados se recogen de las PR y del seguimiento incluido en #182; este documento no supone una nueva ejecución de pruebas. El recorrido completo de sustitución y usabilidad pertenece a S8 y todavía no tiene resultados registrados.

#### 4. Incidencias, riesgos y decisiones

| Incidencia, riesgo o cambio                                  | Efecto en el objetivo, alcance o calendario                                                          | Decisión / alternativa elegida y motivo                                                                                                                                               | Responsable del siguiente paso                                           | Fecha de comprobación                                                 | Enlace                                                                                                                                                                                                                            |
| ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Periodo y zona horaria de Cuadrantes                         | Posibles inconsistencias en límites de semana y visitas que atraviesan el intervalo.                 | Semana vigente en `Europe/Madrid`, fin exclusivo y consulta mediante instantes UTC; recuperar visitas que solapen el intervalo.                                                       | Daniel (BE), Irene (FE), Alejandro (BD), Pablo (QA) verifica.            | Cierre de QA de S3; contraste al corte.                               | [#152](https://github.com/ifonlob/Cuidalia/issues/152) · [Decisiones](https://github.com/ifonlob/Cuidalia/blob/develop/docs/DECISIONES.md)                                                                                        |
| Agrupación por nombre del cuidador                           | No identifica de forma estable a personas distintas con el mismo nombre.                             | Irene propone `caregiver.id`; Daniel acepta añadirlo solo para referencias válidas de cuidador de la misma empresa. Se conserva `null` en los demás casos y no se expone `companyId`. | Daniel mantiene contrato; Irene lo consume; Pablo verifica.              | Revisión de #164 y QA independiente de S3.                            | [PR #180](https://github.com/ifonlob/Cuidalia/pull/180) · [#164](https://github.com/ifonlob/Cuidalia/issues/164) · [Decisiones](https://github.com/ifonlob/Cuidalia/blob/develop/docs/DECISIONES.md)                              |
| Issues abiertas con PR integradas y aprobaciones descartadas | El estado del backlog puede no reflejar la aceptación real.                                          | Revisar criterio por criterio; no cerrar automáticamente. #152 necesita revisión BD/QA, #158 tiene evidencia disponible y #159/#160 necesitan asentar aceptación.                     | Daniel y revisores de las áreas afectadas; Pablo (QA).                   | 16/12/2026: revisar seguimiento y estado.                             | [#152](https://github.com/ifonlob/Cuidalia/issues/152) · [#158](https://github.com/ifonlob/Cuidalia/issues/158) · [#159](https://github.com/ifonlob/Cuidalia/issues/159) · [#160](https://github.com/ifonlob/Cuidalia/issues/160) |
| Pantalla integrada en #181, no en la base `develop`          | La versión integrada todavía no consulta datos reales desde la vista; no puede aceptarse todo RF-02. | Mantener #164 en revisión hasta aprobar/integrar; distinguir evidencias de rama y de base.                                                                                            | Irene, con revisión de Daniel y QA independiente de Pablo.               | Según revisión de #181; comprobar estado al 16/12/2026.               | [#164](https://github.com/ifonlob/Cuidalia/issues/164) · [#181](https://github.com/ifonlob/Cuidalia/pull/181)                                                                                                                     |
| Login y navegación global pendientes de RF-01                | Impide verificar Cuadrantes desde la entrada normal.                                                 | Avanzar con API y componentes independientes; conservar la dependencia para la puerta de salida.                                                                                      | Daniel (referente FE-1 de RF-01) e Irene (FE actual); Pablo QA de RF-02. | Cuando esté disponible la navegación; comprobar seguimiento al corte. | [#102](https://github.com/ifonlob/Cuidalia/issues/102) · [#167](https://github.com/ifonlob/Cuidalia/issues/167) · [Informe QA-1](https://github.com/ifonlob/Cuidalia/blob/develop/docs/RF-01-QA-1.md)                             |
| Cambio de seis a nueve sprints                               | La estimación económica anterior de 480 h queda desalineada.                                         | #182 propone utilizar 367 h-persona y 35 €/h como valoración académica uniforme; separar horas reales y desembolso.                                                                   | Equipo completo; revisar en cada cierre.                                 | 16/12/2026: confirmar revisión e integración documental.              | [#151](https://github.com/ifonlob/Cuidalia/pull/151) · [#182](https://github.com/ifonlob/Cuidalia/pull/182) · [Presupuesto](https://github.com/ifonlob/Cuidalia/blob/develop/docs/presupuesto.md)                                 |
| Disponibilidad durante Navidad                               | Capacidad de S4 posiblemente menor que la estimada.                                                  | Confirmar compromiso real antes de iniciar S4; no presuponer trabajo en festivos.                                                                                                     | Equipo completo.                                                         | Sprint Planning de S4, fecha por confirmar.                           | [Plan de nueve sprints](https://github.com/ifonlob/Cuidalia/pull/151)                                                                                                                                                             |
| Criterios de usabilidad: 7 clics y 6 acciones                | Pueden producir medidas distintas si no se define su significado.                                    | #182 propone registrar por separado clics, acciones y tiempo en cinco escenarios, con protocolo y ratificación previa.                                                                | QA de la validación y equipo completo.                                   | Antes de ejecutar la medición de S8.                                  | [#108](https://github.com/ifonlob/Cuidalia/issues/108) · [#182](https://github.com/ifonlob/Cuidalia/pull/182)                                                                                                                     |
| CI no implantada                                             | Las comprobaciones no se ejecutan automáticamente por PR.                                            | Registrar versiones, entorno y comandos locales; mantener CI pendiente de #101.                                                                                                       | QA e integración.                                                        | 16/12/2026: comprobar estado, sin exigir despliegue.                  | [#101](https://github.com/ifonlob/Cuidalia/issues/101)                                                                                                                                                                            |

#### 5. Retrospectiva breve

Al estar S3 en curso, las siguientes conclusiones son una revisión intermedia del trabajo registrado; se ratificarán en la retrospectiva de cierre.

- **Mantener:** la definición previa del contrato, el desarrollo paralelo con datos ficticios, la rotación de roles, la revisión entre frontend y backend y las evidencias vinculadas a commits concretos.
- **Cambiar:** reducir la diferencia entre estados de issues y PR; no considerar una funcionalidad aceptada solo por haber integrado su implementación; evitar mantener documentación con repartos o métricas incompatibles.
- **Probar en el próximo ciclo:** revisión cruzada de contrato antes de implementar componentes dependientes, registro de bloqueos en issues y verificación explícita de criterios antes del cierre. Propuesta: que QA del ciclo siguiente compruebe el número de issues cerradas sin evidencia de aceptación (objetivo: 0) y que cada bloqueo significativo tenga responsable y siguiente paso (objetivo: 100 %). Validar responsables y criterios con el equipo al cerrar S3.

#### 6. Plan del siguiente sprint o ciclo

- **Fechas previstas:** inicio y fin de S4 según [plan de nueve sprints](https://github.com/ifonlob/Cuidalia/pull/151) y Project; fechas exactas pendientes de contraste. El periodo abarca las vacaciones navideñas según la documentación.
- **Objetivo del sprint:** RF-03, permitir a coordinación localizar los servicios afectados por una baja a partir de las visitas programadas y una representación acordada de la afectación.
- **Qué queda fuera de este sprint:** selección y comprobación completa de candidatos (RF-04), asignación/aceptación (RF-05), generación automática de cuadrantes y funcionalidades excluidas del MVP.

La siguiente selección se expresa por resultados previstos y dependencias. Los números de issue de RF-03, las estimaciones por subtarea y las asignaciones nominales definitivas deben contrastarse con el plan integrado y el Project antes de comprometerlas. El presupuesto de S4 es de **30 horas-persona estimadas**.

| Orden | Issue / resultado                                                                                                 | Por qué contribuye al objetivo                                                             | Dependencias                                                                             | Responsable(s) inicial(es)                          | Estimación / tamaño                                              | Cómo se comprobará                                                                |
| ----: | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- | --------------------------------------------------- | ---------------------------------------------------------------- | --------------------------------------------------------------------------------- |
|     1 | Traspaso de [#103 — RF-02](https://github.com/ifonlob/Cuidalia/issues/103) y resolución/seguimiento de pendientes | Asegura que RF-03 parte de una consulta de visitas aceptada o con limitaciones explícitas. | #164, #165–#168, navegación y pendientes de RF-01.                                       | Referentes de S3 y responsables de las áreas en S4. | Pendientes de S3; revisar capacidad sin imputar horas dos veces. | Evidencia de aceptación de RF-02 o bloqueos identificados y planificados.         |
|     2 | RF-03: definir reglas de afectación por baja y contrato de datos/API                                              | Establece cómo identificar qué servicios se ven afectados.                                 | RF-02, modelo de visitas y decisión sobre representación de afectación/indisponibilidad. | BE y BD de S4, con revisión FE/QA.                  | Parte de las 30 h-persona; consultar subtareas del plan.         | Contrato y ejemplos de casos límite revisados antes de implementar.               |
|     3 | RF-03: persistencia y consulta de servicios afectados                                                             | Permite recuperar únicamente los servicios correspondientes al criterio de afectación.     | Contrato aprobado y datos ficticios representativos.                                     | BD y BE de S4.                                      | Parte de S4.                                                     | Pruebas con servicios afectados y no afectados, límites temporales y aislamiento. |
|     4 | RF-03: filtrado y visualización en Cuadrantes                                                                     | Permite que coordinación identifique el servicio afectado.                                 | Contrato HTTP, componentes de RF-02 y API de RF-03.                                      | FE de S4 con apoyo de BE.                           | Parte de S4.                                                     | Mostrar resultados correctos, vacío y errores mediante casos ficticios.           |
|     5 | RF-03: QA y aceptación                                                                                            | Confirma el objetivo y prepara RF-04.                                                      | Datos, API e interfaz verificables.                                                      | QA de S4, con apoyo de todas las áreas.             | Parte de S4.                                                     | Matriz de aceptación, pruebas reproducibles, registro de resultados y pendientes. |

- **¿El trabajo seleccionado es abordable con el tiempo y recursos disponibles?:** revisar. La previsión es 30 h-persona y el sprint abarca vacaciones navideñas. Confirmar capacidad por integrante y resolver dependencias; no asumir disponibilidad diaria ni trabajo en festivos.
- **¿Qué debemos aclarar o dividir antes de empezar?:** representación de afectación e indisponibilidad, criterio de solapamiento con una baja, contrato HTTP, comportamiento de la interfaz, datos de prueba y responsables nominales según rotación. Acordar qué pendientes heredados pueden bloquear el objetivo de RF-03.
- **Próxima revisión:** **16/12/2026, corte de evaluación**, para mostrar seguimiento de RF-01/RF-02, las PR y resultados disponibles, y la planificación de RF-03. La siguiente reunión de cierre/planning y sus fechas deben confirmarse en el Project; no se exige terminar ni desplegar el MVP en el corte.

#### 7. Acuerdos y actualización del tablero

- [x] Issues seleccionadas vinculadas al objetivo: #103 y 16 subtareas identificadas en el seguimiento de S3.
- [ ] Prioridades y dependencias actualizadas: contrastar Project y compromiso de S4; no se ha verificado el tablero directamente.
- [x] Responsables iniciales y colaboración visibles: Irene FE, Daniel BE, Pablo QA y Alejandro BD; aportaciones enlazadas en #182.
- [ ] Estados del Project coinciden con la situación real: revisar #152, #158, #159, #160 y #164; conservar QA pendiente.
- [x] Bloqueos anotados con siguiente paso en el seguimiento documental de #182; verificar su traslado a las issues afectadas.
- [ ] Documentación enlazada y actualizada, sin mantener copias contradictorias: revisar/integrar #182, actualizar wiki y enlazar estos registros desde README.
- [ ] Fecha de revisión comunicada a quienes no estuvieron: confirmar asistencia y comunicación.

**Acuerdos que debe recordar el equipo:** el periodo de consulta usa semana de Madrid con fin exclusivo; `caregiver.id` solo se devuelve para referencias válidas de la misma empresa; se usan datos ficticios y aislamiento por empresa. Toda PR requiere revisión de otra persona, sin autoaprobación. Las comprobaciones locales no se presentan como CI. La aceptación de RF-02 depende de la integración y QA independiente, no únicamente de las pruebas de #181. La rotación de la revisión designada de las PR de otras personas, el protocolo de usabilidad y el traspaso definitivo de pendientes deben ratificarse donde corresponda. Referencia: [PR #182](https://github.com/ifonlob/Cuidalia/pull/182).

#### 8. Aportación individual

Las aportaciones siguientes se han extraído del seguimiento y las PR enlazadas. Cada estudiante debe confirmar su descripción y explicar personalmente su decisión, prueba o problema.

| Estudiante              | Aportación propia concreta                                                                                                                                                                            | Evidencia / enlace                                                                                                                                                                                                                                                                        | Decisión o problema que puede explicar                                                                                     | Siguiente paso                                                                                                                              |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Irene Foncubierta (FE)  | Tabla y selector de Cuadrantes, filtros e integración de la vista con API. Propuso `caregiver.id` para agrupar por identidad y comprobó la conexión mediante montaje aislado.                         | [#177](https://github.com/ifonlob/Cuidalia/pull/177) · [#178](https://github.com/ifonlob/Cuidalia/pull/178) · [#179](https://github.com/ifonlob/Cuidalia/pull/179) · [#181](https://github.com/ifonlob/Cuidalia/pull/181) · [#164](https://github.com/ifonlob/Cuidalia/issues/164).       | Identidad estable de cuidadores, estados de carga/vacío/error y reintento, cambio de semana y límites del montaje aislado. | Atender revisión de #181, coordinar integración y navegación global con Daniel y facilitar QA independiente a Pablo.                        |
| Daniel Espinosa (BE)    | Contrato HTTP, validación de filtros, endpoint protegido y pruebas de visitas; adaptación del DTO a `caregiver.id`.                                                                                   | [#173](https://github.com/ifonlob/Cuidalia/pull/173) · [#174](https://github.com/ifonlob/Cuidalia/pull/174) · [#175](https://github.com/ifonlob/Cuidalia/pull/175) · [#176](https://github.com/ifonlob/Cuidalia/pull/176) · [#180](https://github.com/ifonlob/Cuidalia/pull/180).         | Contrato temporal, aislamiento por empresa, precedencia de errores, proyecciones y comportamiento con MongoDB caído.       | Recoger revisión BD/QA de #152, revisar aceptación de #158/#159/#160 y coordinar revisión de #181.                                          |
| Pablo Reyes (QA)        | Responsabilidad actual de matriz, QA de API, QA de interfaz y aceptación de RF-02. La ejecución independiente completa está pendiente; añadir evidencias propias de las tareas que ya haya realizado. | [#165](https://github.com/ifonlob/Cuidalia/issues/165) · [#166](https://github.com/ifonlob/Cuidalia/issues/166) · [#167](https://github.com/ifonlob/Cuidalia/issues/167) · [#168](https://github.com/ifonlob/Cuidalia/issues/168) (asignaciones, no acreditan por sí solas su ejecución). | Diferencia entre pruebas del autor y QA independiente; criterios de aislamiento, periodo y aceptación de #103.             | Cerrar matriz con BD, revisar contrato, ejecutar QA de API y UI cuando estén disponibles las dependencias, registrar resultados y traspaso. |
| Alejandro Espinosa (BD) | Diseño, consultas y datos ficticios de visitas; apoyo a la preparación de la matriz de QA.                                                                                                            | [#170](https://github.com/ifonlob/Cuidalia/pull/170) · [#171](https://github.com/ifonlob/Cuidalia/pull/171) · [#172](https://github.com/ifonlob/Cuidalia/pull/172).                                                                                                                       | Persistencia de visitas, consultas por empresa y solapamiento temporal; preparación de datos representativos y aislados.   | Apoyar la matriz de Pablo, revisar contrato en el área de datos y retomar QA-1 de RF-01 cuando exista UI y entorno HTTPS.                   |

---

### Comprobaciones antes de publicar

Confirmar fechas reales de reuniones y asistencia, estado de entrega de las propuestas, acceso al Project, estados actuales de PR e issues y fechas de las iteraciones. Cada integrante debe completar o ratificar su aportación y enlazar evidencias propias, especialmente en S1 y en las aportaciones de S2 que no están individualizadas en el diff. Incorporar únicamente las horas reales disponibles en el registro del equipo. No presentar esta actualización como una reunión celebrada ni como una aceptación completa del MVP sin las evidencias correspondientes.

El corte del 16/12/2026 evalúa el proceso de trabajo colaborativo. No exige que el proyecto esté terminado ni desplegado. Este documento reúne el resumen de planificación y el seguimiento; complementa el calendario y backlog detallados de nueve sprints del repositorio, no los sustituye.
