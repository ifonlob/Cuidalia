# CUIDALIA — Planificación de los 9 sprints
> Referencia operativa de nueve sprints · Plan revisado e integrado el 11/12/2026 ([PR #151](https://github.com/ifonlob/Cuidalia/pull/151)) · Seguimiento contrastado para el corte del 16/12/2026.

## 1. Propósito y alcance
El objetivo es entregar un MVP web que permita a coordinación identificar servicios afectados por una baja, consultar cuidadores disponibles, proponer una sustitución y comprobar que el cuidador la ha aceptado. Cada sprint aporta un incremento vertical demostrable. El equipo trabaja con React/Vite, Node/Express, Mongoose/MongoDB y las herramientas de pruebas ya presentes en el repositorio.

**Cómo interpretar este documento.** S1–S2 conservan el reparto inicial y sus horas son estimaciones retrospectivas. El reparto de S3 está reflejado en las asignaciones del [tablero](https://github.com/users/ifonlob/projects/6). S4–S9 mantienen el calendario y la rotación previstos; el compromiso de tareas y capacidad se confirma al comenzar cada sprint. La fecha exacta de S1 sigue por confirmar. Las referencias `Sx-yy` identifican tareas del plan; el estado y la evidencia se consultan en sus issues. El [presupuesto](presupuesto.md) usa las mismas 367 horas-persona.

### Flujo del MVP
```mermaid
flowchart LR
 A[Login y permisos] --> B[Cuadrantes]
 B --> C[Filtrar afectados]
 C --> D[Candidatos validos]
 D --> E[Propuesta pendiente]
 E --> F[Aceptacion del cuidador]
 F --> G[Estado actualizado]
```

Fuera de alcance: portal familiar, fichaje, geolocalización, chat, notificaciones, asignación automática, ranking ponderado, IA, CRUD general de turnos y gestión administrativa de bajas. No se trabaja con datos de personas reales. Se distingue una empresa ficticia de demo de una segunda empresa usada exclusivamente para comprobar aislamiento.

## 2. Calendario general
| Sprint | Periodo | Incremento | Issue principal | Horas-persona |
|---|---|---|---|---:|
| 1 | Anterior al 2/12/2026 (fecha exacta por confirmar) | Infraestructura y arquitectura | Base técnica; retrospectiva del trabajo inicial | 24 |
| 2 | 2–8/12/2026 | RF-01: autenticación, roles y CI | [#101](https://github.com/ifonlob/Cuidalia/issues/101) (3 SP) y [#102](https://github.com/ifonlob/Cuidalia/issues/102) (5 SP) | 48 |
| 3 | 9–15/12/2026 | RF-02: consulta de Cuadrantes | [#103](https://github.com/ifonlob/Cuidalia/issues/103) (5 SP) | 43 |
| 4 | 16/12/2026–7/1/2027 | RF-03: localizar servicios afectados | [#104](https://github.com/ifonlob/Cuidalia/issues/104) (3 SP) | 30 |
| 5 | 8–14/1/2027 | RF-04: candidatos válidos | [#105](https://github.com/ifonlob/Cuidalia/issues/105) (5 SP) | 46 |
| 6 | 15–21/1/2027 | RF-05a: asignar sustitución | [#106](https://github.com/ifonlob/Cuidalia/issues/106) (5 SP) | 49 |
| 7 | 22–28/1/2027 | RF-05b: aceptación de sustituciones | [#107](https://github.com/ifonlob/Cuidalia/issues/107) (5 SP) | 59 |
| 8 | 29/1–4/2/2027 | Validación integrada, seguridad y usabilidad | [#108](https://github.com/ifonlob/Cuidalia/issues/108) (5 SP) | 46 |
| 9 | 5–11/2/2027 | Estabilización, documentación y entrega | [#109](https://github.com/ifonlob/Cuidalia/issues/109) (2 SP) y [#110](https://github.com/ifonlob/Cuidalia/issues/110) (3 SP) | 22 |
| **Total** | | | | **367** |

Sprint 4 abarca vacaciones navideñas; no se presume disponibilidad diaria ni trabajo en festivos. Sprint 7 concentra más esfuerzo por la transición de estados entre dos roles. Sprint 9 es de estabilización. El calendario está sujeto a capacidad real. El [seguimiento de Sprint 3](#seguimiento-de-rf-02-para-el-corte) recoge el estado al preparar el corte.

## 3. Rotación y equilibrio de horas
**FE:** interfaz y cliente HTTP. **BE:** contratos HTTP, reglas de negocio, middleware y API. **BD:** contratos de persistencia, modelos, consultas, integridad, seeds y pruebas de datos. **QA:** planificación de pruebas, integración, seguridad independiente, CI y despliegue autorizado. Cada persona responde por su área, pero todas prueban y revisan sus propios cambios.

| Sprint | Irene | Daniel | Pablo | Alejandro | Total |
|---|---|---|---|---|---:|
| 1 | BE · 6 h | FE · 6 h | BD · 6 h | QA · 6 h | 24 |
| 2 | BE · 16 h | FE · 12 h | BD · 8 h | QA · 12 h | 48 |
| 3 | FE · 11 h | BE · 11 h | QA · 12 h | BD · 9 h | 43 |
| 4 | BD · 7 h | QA · 8 h | FE · 7 h | BE · 8 h | 30 |
| 5 | QA · 11 h | BD · 12 h | BE · 13 h | FE · 10 h | 46 |
| 6 | FE · 12 h | BE · 12 h | QA · 11 h | BD · 14 h | 49 |
| 7 | BD · 15 h | QA · 14 h | FE · 15 h | BE · 15 h | 59 |
| 8 | QA · 12 h | BD · 11 h | BE · 10 h | FE · 13 h | 46 |
| 9 | BE · 3 h | FE · 5 h | BD · 9 h | QA · 5 h | 22 |

Sprints 1 y 2 conservan el reparto histórico; cambiarlos retrospectivamente sería incorrecto. Desde Sprint 3, todos cambian de rol en cada sprint. Los ciclos 2–5 y 6–9 cubren las cuatro especialidades. El rol inicial aparece tres veces por persona y los demás dos; se compensa mediante la carga real de tareas (no por el número de sprints).

### Horas acumuladas estimadas (incluye reconstrucción de S1 y S2)
| Integrante | FE | BE | BD | QA | Total | Diferencia máx. entre roles |
|---|---:|---:|---:|---:|---:|---:|
| Irene | 23 | 25 | 22 | 23 | **93** | 3 h |
| Daniel | 23 | 23 | 23 | 22 | **91** | 1 h |
| Pablo | 22 | 23 | 23 | 23 | **91** | 1 h |
| Alejandro | 23 | 23 | 23 | 23 | **92** | 0 h |
| **Total por rol** | 91 | 94 | 91 | 91 | **367** | — |

El presupuesto medio es 22.94 h por persona y rol. Las celdas oscilan entre 22 y 25 h; la diferencia máxima entre totales individuales es 2 h. Este equilibrio es **estimado**, no una medición de lo realmente trabajado. Las horas cubren análisis, implementación, revisión y pruebas de la subtarea; no incluyen esperas de CI ni ejecución autónoma desatendida de IA.

### Cómo mantener el equilibrio real
- Al comenzar S3, recuperar las horas reales de S1/S2, sin sustituirlas por estas estimaciones si existen registros.
- En cada Sprint Review registrar por integrante: sprint, issue, rol técnico real, horas estimadas, horas reales y evidencia. Si una persona colabora en otro rol, registrar esa actividad en dicho rol, sin contar las mismas horas dos veces.
- Recalcular el acumulado por persona y rol; objetivo orientativo: diferencia ≤4 h dentro de cada persona y ≤5 h entre totales de integrantes. Si no se alcanza, reasignar tareas reales o revisiones técnicas del siguiente sprint al rol deficitario, manteniendo un responsable y un revisor independiente. No inventar trabajo para cuadrar números.
- Confirmar capacidad disponible al inicio del sprint y reservar, si es posible, un margen de 2 h por integrante para imprevistos (no incluido en la tabla). No reducir seguridad, pruebas ni documentación para encajar en una cifra. Si se usa el margen, contabilizarlo por rol real.
- Antes de S7 revisar si son viables 14–15 h por integrante; si no, escalar al equipo y replanificar sin declarar terminado un requisito incompleto. En S9, el presupuesto para correcciones BE/FE es pequeño: cualquier bloqueante que lo supere obliga a aumentar capacidad o revisar el calendario y recalcular la rotación.

## 4. Reglas operativas comunes
### 4.1 Antes de empezar una subtarea (Definition of Ready)
- Leer `AGENTS.md`, la issue principal, `docs/DECISIONES.md`, `docs/MAPA_DE_DATOS.md`, los contratos vigentes y el código real de `develop`. Si hay contradicciones, resolverlas con el equipo antes de implementar.
- Confirmar responsable, objetivo, dependencias, alcance, criterio de aceptación y revisión. Una dependencia puede trabajarse con mocks tras acordar su contrato, pero no se integra ni se da por terminada hasta validar la dependencia real.
- Aplicar `metodo-dawfs` y las skills técnicas que existan y correspondan a la tarea (p. ej. seguridad, diseño MongoDB, React, TDD y depuración). El integrante decide y aprueba los trozos de trabajo; el agente no sustituye la revisión ni la defensa del código.

### 4.2 Flujo de GitHub
1. Buscar la issue existente antes de crear una nueva. Añadir subtarea al padre #101–#110 correspondiente, o actualizar las ya abiertas; vincular dependencias, sprint, horas y responsable si los campos del Project lo permiten.
2. Crear rama desde `develop` actualizado, con la nomenclatura de [`AGENTS.md`](../AGENTS.md), por ejemplo `feature/159-visits-endpoint`. Los cambios de `main` y `develop` se integran por PR.
3. Implementar en incrementos aprobados con pruebas; abrir PR hacia `develop` enlazada a la issue. No mezclar tareas sin autorización. Mantener el contrato de interfaces estable.
4. Revisión cruzada: BE revisa interfaz de persistencia de BD; BD revisa cambios de datos de BE; FE y BE revisan contrato de comunicación; QA verifica casos de aceptación. Para una PR de QA, revisa otro integrante competente. Las PR de Irene requieren aprobación de otro integrante conforme al [contrato del equipo](CONTRATO.md#flujo-de-pull-requests-pr).
5. Integrar dependencias primero. No modificar workflows, protección de ramas, configuración sensible ni infraestructura sin autorización. Cerrar la issue cuando se hayan integrado sus cambios y verificado sus criterios, no solo al abrir la PR.

### 4.3 Definition of Done general
- [ ] Criterios de aceptación de la issue comprobados con resultados reales.
- [ ] Pruebas unitarias e integración pertinentes, regresiones y lint correctos; build del cliente cuando proceda.
- [ ] API protegida en servidor; autenticación, rol, empresa y propiedad comprobados en ese orden antes de conflictos de estado cuando aplique.
- [ ] Contratos, decisiones y documentación actualizados; sin secretos ni datos reales.
- [ ] Revisión humana y PR integrada en `develop` conforme a las normas.
- [ ] CI verde cuando esté operativa. Al corte, [#101](https://github.com/ifonlob/Cuidalia/issues/101) sigue abierta y no hay workflows: registrar los comandos locales, el entorno y la revisión como evidencia disponible y dejar constancia de que la comprobación automática sigue pendiente.
- [ ] Evidencia reproducible en issue y demo; defectos bloqueantes abiertos impiden dar por terminado el incremento.

### 4.4 Seguridad y datos transversales
Reutilizar RF-01 sin introducir un segundo sistema de autenticación. `companyId` se deriva de la identidad autenticada; no del cliente. Aplicar proyecciones mínimas y comprobar pertenencia de relaciones, no solo del documento raíz. Mantener el contrato de errores de RF-01 y no confundir un fallo de MongoDB con una sesión inválida. Usar `404` equivalente para recursos por ID inexistentes y fuera de ámbito; los conflictos `409` se verifican después de autorizar el recurso. Los intervalos, estados, rutas y DTO no acordados son decisiones a aprobar, no especificaciones ya existentes.

## 5. Backlog detallado por sprint
Cada subtarea incluye ID, horas, dependencias, instrucciones concretas y evidencia de aceptación. Las dependencias sin prefijo se han expandido al ID completo. Los puntos de historia se conservan en las issues principales; no equivalen a horas. Todas las tareas forman parte del objetivo mínimo o de su verificación, salvo correcciones condicionales de S8/S9 que se ejecutan según defectos reales.

---

## Sprint 1 — Infraestructura y arquitectura

**Periodo:** Anterior al 2/12/2026 (fecha exacta por confirmar)  
**Issue principal:** Base técnica; retrospectiva del trabajo inicial  
**Sprint Goal:** Tener una base MERN reproducible y un recorrido mínimo navegador → API → MongoDB.  
**Esfuerzo:** 24 h-persona · 12 subtareas.

**Alcance y decisiones:** No añadir funcionalidades de negocio. Reconstrucción orientativa del trabajo previo, no un registro de horas ni de issues cerradas.

### Orden de ejecución recomendado
01, 04, 07 y 10 primero, en paralelo. 02/05/08 después; 03/06/09 integran las capas. 11 → 12 verifican el resultado.

### Resumen de subtareas y dependencias
| ID | Subtarea | Responsable | Rol | Horas | Depende de |
|---|---|---|---|---:|---|
| S1-01 | Estructura de Express | Irene | BE | 2 | — |
| S1-02 | Conexión y health | Irene | BE | 2 | S1-01, S1-07 |
| S1-03 | Pruebas y documentación del servidor | Irene | BE | 2 | S1-02 |
| S1-04 | Base de React | Daniel | FE | 2 | — |
| S1-05 | Comunicación con API | Daniel | FE | 2 | S1-04, S1-01 |
| S1-06 | Estados y pruebas de la portada | Daniel | FE | 2 | S1-05, S1-02 |
| S1-07 | Entorno de MongoDB | Pablo | BD | 2 | — |
| S1-08 | Mapa de datos inicial | Pablo | BD | 2 | S1-07 |
| S1-09 | Validación de persistencia | Pablo | BD | 2 | S1-08, S1-02 |
| S1-10 | Convenciones de repositorio | Alejandro | QA | 2 | — |
| S1-11 | Cata integrada | Alejandro | QA | 2 | S1-03, S1-06, S1-09, S1-10 |
| S1-12 | Entrega de base técnica | Alejandro | QA | 2 | S1-10, S1-11 |

### Irene — Backend (6 h)

#### S1-01 — Estructura de Express
**Estimación:** 2 h · **Dependencias:** ninguna interna.

**Qué hacer:** Preparar el servidor, organizar rutas y configuración de entorno; separar el arranque de la lógica que se prueba.

**Se da por terminada cuando:** El servidor arranca con configuración válida.

#### S1-02 — Conexión y health
**Estimación:** 2 h · **Dependencias:** S1-01, S1-07.

**Qué hacer:** Conectar con MongoDB y exponer la comprobación de salud; distinguir base disponible y caída.

**Se da por terminada cuando:** La ruta refleja el estado de la base sin revelar secretos.

#### S1-03 — Pruebas y documentación del servidor
**Estimación:** 2 h · **Dependencias:** S1-02.

**Qué hacer:** Añadir pruebas básicas de rutas y fallos y explicar los comandos de ejecución.

**Se da por terminada cuando:** Tests y lint reproducibles.


### Daniel — Frontend (6 h)

#### S1-04 — Base de React
**Estimación:** 2 h · **Dependencias:** ninguna interna.

**Qué hacer:** Preparar Vite, React, estructura de componentes y estilos iniciales, siguiendo el diseño acordado.

**Se da por terminada cuando:** El cliente arranca y compila.

#### S1-05 — Comunicación con API
**Estimación:** 2 h · **Dependencias:** S1-04, S1-01.

**Qué hacer:** Configurar el proxy de desarrollo y consumir health mediante una petición real.

**Se da por terminada cuando:** El navegador recibe datos del servidor.

#### S1-06 — Estados y pruebas de la portada
**Estimación:** 2 h · **Dependencias:** S1-05, S1-02.

**Qué hacer:** Mostrar carga, éxito y error; probar el comportamiento mediante Testing Library.

**Se da por terminada cuando:** La interfaz no queda en blanco ante fallos.


### Pablo — Base de datos (6 h)

#### S1-07 — Entorno de MongoDB
**Estimación:** 2 h · **Dependencias:** ninguna interna.

**Qué hacer:** Definir conexión local y base de pruebas separada; documentar cómo comprobar la conexión.

**Se da por terminada cuando:** Desarrollo y pruebas no comparten datos reales.

#### S1-08 — Mapa de datos inicial
**Estimación:** 2 h · **Dependencias:** S1-07.

**Qué hacer:** Identificar User, AssistedPerson, Visit y SubstitutionRequest, sus relaciones y el ámbito de empresa.

**Se da por terminada cuando:** Mapa inicial revisado por backend.

#### S1-09 — Validación de persistencia
**Estimación:** 2 h · **Dependencias:** S1-08, S1-02.

**Qué hacer:** Comprobar una operación de prueba con MongoDB y preparar datos ficticios mínimos.

**Se da por terminada cuando:** Lectura/escritura reproducibles en entorno aislado.


### Alejandro — QA, integración y despliegue (6 h)

#### S1-10 — Convenciones de repositorio
**Estimación:** 2 h · **Dependencias:** ninguna interna.

**Qué hacer:** Acordar ramas, PR, plantillas, revisiones y Definition of Done con el equipo.

**Se da por terminada cuando:** Normas documentadas y aprobadas.

#### S1-11 — Cata integrada
**Estimación:** 2 h · **Dependencias:** S1-03, S1-06, S1-09, S1-10.

**Qué hacer:** Ejecutar instalación, lint, tests y recorrido real; registrar fallos y resultados.

**Se da por terminada cuando:** Evidencia del recorrido mínimo y de los fallos.

#### S1-12 — Entrega de base técnica
**Estimación:** 2 h · **Dependencias:** S1-10, S1-11.

**Qué hacer:** Revisar README y configuración, verificar ausencia de secretos y preparar revisión.

**Se da por terminada cuando:** Otra persona puede reproducir la cata.

### Sprint Review y puerta de salida
Arrancar cliente y servidor, demostrar la respuesta de health con MongoDB disponible y mostrar el fallo controlado cuando se detiene.

- [ ] Completar S1-12 y verificar las dependencias reales.
- [ ] Aplicar Definition of Done general y registrar horas reales y defectos.
- [ ] Realizar traspaso técnico al siguiente responsable de cada rol: contratos, código integrado, pruebas, decisiones y problemas pendientes.


---

## Sprint 2 — RF-01: autenticación, roles y CI

**Periodo:** 2–8/12/2026  
**Issue principal:** [#101](https://github.com/ifonlob/Cuidalia/issues/101) (3 SP) y [#102](https://github.com/ifonlob/Cuidalia/issues/102) (5 SP)  
**Sprint Goal:** Permitir acceso seguro según rol, con sesiones revocables y comprobaciones automáticas.  
**Esfuerzo:** 48 h-persona · 15 subtareas.

**Alcance y decisiones:** Respetar los contratos RF-01 vigentes. Sin registro público, MFA, recuperación por correo ni portal familiar. El tablero público muestra #102 como Done en la consulta del 11/12; comprobar integración y pruebas antes de considerarlo cerrado. Las subtareas de este apartado son una reconstrucción, no sustituyen las issues reales.

### Orden de ejecución recomendado
01 y 12 primero; 02–03 y 07 pueden avanzar con contratos aprobados. 04–06 dependen de persistencia y contrato. 08–10 integran el cliente; 13–15 verifican. La prueba temprana de proxy empieza desde el inicio.

### Resumen de subtareas y dependencias
| ID | Subtarea | Responsable | Rol | Horas | Depende de |
|---|---|---|---|---:|---|
| S2-01 | Contratos de autenticación | Irene | BE | 3 | S1-12 |
| S2-02 | Modelos y contratos de persistencia | Pablo | BD | 2 | S2-01 |
| S2-03 | Persistencia segura de sesiones | Pablo | BD | 4 | S2-02 |
| S2-04 | Login y JWT | Irene | BE | 4 | S2-01, S2-02 |
| S2-05 | Middleware y refresh | Irene | BE | 4 | S2-03, S2-04 |
| S2-06 | Logout, límites y errores | Irene | BE | 5 | S2-03, S2-05 |
| S2-07 | Login y navegación por rol | Daniel | FE | 3 | S2-01 |
| S2-08 | Cliente HTTP autenticado | Daniel | FE | 3 | S2-01, S2-07 |
| S2-09 | Recarga y coordinación de pestañas | Daniel | FE | 3 | S2-08, S2-05 |
| S2-10 | Logout y pruebas UI | Daniel | FE | 3 | S2-06, S2-09 |
| S2-11 | Seeds y pruebas de usuarios | Pablo | BD | 2 | S2-02 |
| S2-12 | CI para PR | Alejandro | QA | 3 | S1-12 |
| S2-13 | Verificación temprana de proxy | Alejandro | QA | 3 | S2-01 |
| S2-14 | Pruebas independientes de seguridad | Alejandro | QA | 4 | S2-03, S2-06, S2-10, S2-11 |
| S2-15 | Cierre RF-01 | Alejandro | QA | 2 | S2-12, S2-13, S2-14 |

### Irene — Backend (16 h)

#### S2-01 — Contratos de autenticación
**Estimación:** 3 h · **Dependencias:** S1-12.

**Qué hacer:** Acordar payloads, errores, precedencia, sesiones, CSRF, tokens y coordinación entre pestañas; reutilizar docs existentes.

**Se da por terminada cuando:** Contratos revisados por FE y BD.

#### S2-04 — Login y JWT
**Estimación:** 4 h · **Dependencias:** S2-01, S2-02.

**Qué hacer:** Validar credenciales con hash; emitir credenciales solo tras crear sesión; configurar y verificar JWT con claims obligatorios.

**Se da por terminada cuando:** Login válido y rechazo uniforme de credenciales inválidas.

#### S2-05 — Middleware y refresh
**Estimación:** 4 h · **Dependencias:** S2-03, S2-04.

**Qué hacer:** Implementar autenticación, rol, /me, recuperación CSRF y refresh rotatorio según contrato; manejar caducidad y fallos de base.

**Se da por terminada cuando:** Sesión y token inválidos no autorizan; renovación respeta límite absoluto.

#### S2-06 — Logout, límites y errores
**Estimación:** 5 h · **Dependencias:** S2-03, S2-05.

**Qué hacer:** Revocar sesión con controles de origen, CSRF y sessionId; aplicar rate limits y cubrir concurrencia, errores y reutilización.

**Se da por terminada cuando:** Logout y refresh no dejan credenciales utilizables indebidamente; tests pasan.


### Daniel — Frontend (12 h)

#### S2-07 — Login y navegación por rol
**Estimación:** 3 h · **Dependencias:** S2-01.

**Qué hacer:** Construir formulario accesible, mensajes y rutas de coordinación/cuidador; no confiar en ocultar botones como autorización.

**Se da por terminada cuando:** Interfaz distingue roles y errores de login.

#### S2-08 — Cliente HTTP autenticado
**Estimación:** 3 h · **Dependencias:** S2-01, S2-07.

**Qué hacer:** Mantener access y CSRF en memoria; reutilizar el contrato de refresh con un único reintento solo cuando procede.

**Se da por terminada cuando:** No persiste credenciales ni entra en bucles de renovación.

#### S2-09 — Recarga y coordinación de pestañas
**Estimación:** 3 h · **Dependencias:** S2-08, S2-05.

**Qué hacer:** Recuperar sesión, aplicar Web Locks y BroadcastChannel conforme al contrato, sin compartir credenciales.

**Se da por terminada cuando:** Recarga y pestañas no provocan renovaciones concurrentes inseguras.

#### S2-10 — Logout y pruebas UI
**Estimación:** 3 h · **Dependencias:** S2-06, S2-09.

**Qué hacer:** Gestionar cierre, sessionId atrasado, errores y cambio de cuenta; verificar el comportamiento de rutas.

**Se da por terminada cuando:** La interfaz refleja la sesión vigente y no revive sesiones cerradas.


### Pablo — Base de datos (8 h)

#### S2-02 — Modelos y contratos de persistencia
**Estimación:** 2 h · **Dependencias:** S2-01.

**Qué hacer:** Definir User y AuthSession, normalización, índices, hash excluido y operaciones de acceso a sesión.

**Se da por terminada cuando:** Esquemas alineados con el mapa y contrato.

#### S2-03 — Persistencia segura de sesiones
**Estimación:** 4 h · **Dependencias:** S2-02.

**Qué hacer:** Implementar búsquedas por huella y rotación/revocación atómicas, historial y límites; probar con MongoDB aislado.

**Se da por terminada cuando:** No hay reutilización silenciosa ni rotaciones por encima del límite.

#### S2-11 — Seeds y pruebas de usuarios
**Estimación:** 2 h · **Dependencias:** S2-02.

**Qué hacer:** Preparar cuentas ficticias de dos empresas y comprobar unicidad, exclusión del hash y aislamiento de datos de prueba.

**Se da por terminada cuando:** Fixtures reproducibles y sin datos personales reales.


### Alejandro — QA, integración y despliegue (12 h)

#### S2-12 — CI para PR
**Estimación:** 3 h · **Dependencias:** S1-12.

**Qué hacer:** Acordar checks y configurar trabajos separados client/server con Node 24, npm ci, scripts existentes, MongoDB de prueba y permisos mínimos.

**Se da por terminada cuando:** Un fallo real bloquea el check; cambios autorizados.

#### S2-13 — Verificación temprana de proxy
**Estimación:** 3 h · **Dependencias:** S2-01.

**Qué hacer:** Comprobar mismo origen HTTPS y reenvío de cabeceras/cookie; completar la prueba en navegador cuando existan endpoints.

**Se da por terminada cuando:** Evidencia de cookie, recarga, rotación y eliminación sin registrar valores.

#### S2-14 — Pruebas independientes de seguridad
**Estimación:** 4 h · **Dependencias:** S2-03, S2-06, S2-10, S2-11.

**Qué hacer:** Cubrir revocación, expiración, límites, CSRF, dos pestañas, errores 401/403/409/429/503 y concurrencia.

**Se da por terminada cuando:** Resultados reales y defectos registrados con reproducción.

#### S2-15 — Cierre RF-01
**Estimación:** 2 h · **Dependencias:** S2-12, S2-13, S2-14.

**Qué hacer:** Verificar PR integradas y ejecución de tests; trasladar cualquier defecto pendiente con dueño y criterio de cierre.

**Se da por terminada cuando:** Gate de RF-01 confirmado o bloqueo explícito.

### Sprint Review y puerta de salida
Login de coordinación y cuidador, recarga, renovación, acceso rechazado por rol y logout; CI y proxy HTTPS comprobados con evidencia real.

**Estado al corte:** [#102](https://github.com/ifonlob/Cuidalia/issues/102) y [#146](https://github.com/ifonlob/Cuidalia/issues/146) figuran cerradas. La puerta de salida completa sigue sin acreditar: se integraron el backend, el ciclo de sesión del cliente y el QA automatizado, y quedan FE-1, la navegación por rol, el proxy HTTPS y CI. Véase [el seguimiento de RF-01](RF-01-QA-1.md#pendiente-y-límites).

- [ ] Completar S2-15 y verificar las dependencias reales.
- [ ] Aplicar Definition of Done general y registrar horas reales y defectos.
- [ ] Realizar traspaso técnico al siguiente responsable de cada rol: contratos, código integrado, pruebas, decisiones y problemas pendientes.


---

## Sprint 3 — RF-02: consulta de Cuadrantes

**Periodo:** 9–15/12/2026  
**Issue principal:** [#103](https://github.com/ifonlob/Cuidalia/issues/103) (5 SP)  
**Sprint Goal:** Consultar servicios programados de la empresa por periodo con datos reales de la API.  
**Esfuerzo:** 43 h-persona · 16 subtareas.

**Alcance y decisiones:** Solo lectura: sin CRUD de turnos, gestión de bajas ni calendario avanzado. La [semana vigente en `Europe/Madrid`](DECISIONES.md#2026-12-11--103--s3-01--periodo-de-consulta-de-cuadrantes) empieza el lunes a las 00:00 y acaba el lunes siguiente a las 00:00 (fin exclusivo). La API recibe instantes UTC y devuelve visitas que solapan el intervalo. Usar `User`, `AssistedPerson` y `Visit`.

### Orden de ejecución recomendado
01 primero, con 13 en paralelo al aprobarlo. 02 → 03 → 05; 04 después de 03. 06 y 09/10 pueden avanzar con el contrato; 11 tras 09/10. 07 → 08 y 12; 14/15 → 16.

### Resumen de subtareas y dependencias
| ID | Subtarea | Responsable | Rol | Horas | Depende de |
|---|---|---|---|---:|---|
| S3-01 | Contrato HTTP | Daniel | BE | 2 | S2-01 |
| S3-02 | Contrato de persistencia | Alejandro | BD | 2 | S3-01 |
| S3-03 | Modelo de visitas | Alejandro | BD | 3 | S3-02 |
| S3-04 | Seed de cuadrantes | Alejandro | BD | 2 | S3-03 |
| S3-05 | Consulta de visitas | Alejandro | BD | 2 | S3-03 |
| S3-06 | Validar filtros | Daniel | BE | 2 | S3-01 |
| S3-07 | Endpoint protegido | Daniel | BE | 4 | S3-05, S3-06, S2-15 |
| S3-08 | Pruebas del backend | Daniel | BE | 3 | S3-07 |
| S3-09 | Componentes visuales | Irene | FE | 3 | S3-01 |
| S3-10 | Servicio HTTP | Irene | FE | 2 | S3-01 |
| S3-11 | Filtros interactivos | Irene | FE | 3 | S3-09, S3-10 |
| S3-12 | Integrar datos y estados | Irene | FE | 3 | S3-07, S3-11 |
| S3-13 | Plan de pruebas | Pablo | QA | 2 | S3-01 |
| S3-14 | QA de API y permisos | Pablo | QA | 4 | S3-04, S3-08, S3-13 |
| S3-15 | QA UI y recorrido completo | Pablo | QA | 4 | S3-12, S3-13 |
| S3-16 | Cierre RF-02 | Pablo | QA | 2 | S3-14, S3-15 |

### Irene — Frontend (11 h)

#### S3-09 — Componentes visuales
**Estimación:** 3 h · **Dependencias:** S3-01.

**Qué hacer:** Adaptar el diseño de Cuadrantes a React: cabecera, filtros, tabla/lista y fila con fecha, horario, persona, cuidador y estado.

**Se da por terminada cuando:** Componentes accesibles con datos simulados del contrato.

#### S3-10 — Servicio HTTP
**Estimación:** 2 h · **Dependencias:** S3-01.

**Qué hacer:** Crear llamada reutilizable con parámetros y cliente autenticado existente.

**Se da por terminada cuando:** No introduce almacenamiento ni autenticación duplicados.

#### S3-11 — Filtros interactivos
**Estimación:** 3 h · **Dependencias:** S3-09, S3-10.

**Qué hacer:** Gestionar periodo, validación visual, aplicar y restablecer; mantener el estado de filtros coherente.

**Se da por terminada cuando:** Cambiar el periodo genera la consulta esperada.

#### S3-12 — Integrar datos y estados
**Estimación:** 3 h · **Dependencias:** S3-07, S3-11.

**Qué hacer:** Conectar la API real, mostrar carga, error y vacío, permitir reintento y evitar respuestas antiguas.

**Se da por terminada cuando:** Cuadrantes muestra datos reales y no resultados obsoletos.


### Daniel — Backend (11 h)

#### S3-01 — Contrato HTTP
**Estimación:** 2 h · **Dependencias:** S2-01.

**Qué hacer:** Verificar el [contrato integrado de `GET /api/visits`](RF-02-CONTRATO-HTTP.md), incluidos los límites UTC, el DTO, el orden, los permisos y los errores; dejar evidencia de la revisión por FE, BD y QA.

**Se da por terminada cuando:** Contrato revisado por FE, BD y QA.

#### S3-06 — Validar filtros
**Estimación:** 2 h · **Dependencias:** S3-01.

**Qué hacer:** Validar formato, fechas reales, orden, límites y zona horaria según contrato.

**Se da por terminada cuando:** Intervalo inválido devuelve 400 tras autenticar y autorizar.

#### S3-07 — Endpoint protegido
**Estimación:** 4 h · **Dependencias:** S3-05, S3-06, S2-15.

**Qué hacer:** Reutilizar middleware de RF-01, exigir coordinación, obtener companyId de req.user y devolver DTO de consulta.

**Se da por terminada cuando:** 200 con lista o vacío; 401/403 y fallos controlados según contrato.

#### S3-08 — Pruebas del backend
**Estimación:** 3 h · **Dependencias:** S3-07.

**Qué hacer:** Probar fechas, orden, vacío, rol, aislamiento, proyecciones y MongoDB caído.

**Se da por terminada cuando:** Suite pasa y errores conservan precedencia.


### Pablo — QA, integración y despliegue (12 h)

#### S3-13 — Plan de pruebas
**Estimación:** 2 h · **Dependencias:** S3-01.

**Qué hacer:** Preparar casos y acordar fixtures con BD; definir periodo y criterios de aceptación.

**Se da por terminada cuando:** Matriz cubre casos válidos, inválidos y aislamiento.

#### S3-14 — QA de API y permisos
**Estimación:** 4 h · **Dependencias:** S3-04, S3-08, S3-13.

**Qué hacer:** Probar coordinación, roles ajenos, sesión, otra empresa, referencias, límites y caída de MongoDB.

**Se da por terminada cuando:** Evidencia independiente de la API real.

#### S3-15 — QA UI y recorrido completo
**Estimación:** 4 h · **Dependencias:** S3-12, S3-13.

**Qué hacer:** Comprobar navegación, filtros, estados, teclado, tamaño de pantalla y recuperación de sesión.

**Se da por terminada cuando:** Recorrido reproducible con API y MongoDB reales.

#### S3-16 — Cierre RF-02
**Estimación:** 2 h · **Dependencias:** S3-14, S3-15.

**Qué hacer:** Revisar CI, evidencias, PR y defectos; actualizar el tablero.

**Se da por terminada cuando:** Gate aprobado o bloqueo registrado.


### Alejandro — Base de datos (9 h)

#### S3-02 — Contrato de persistencia
**Estimación:** 2 h · **Dependencias:** S3-01.

**Qué hacer:** Revisar modelos existentes; acordar referencias, empresa, estado operativo, fechas e índices con BE.

**Se da por terminada cuando:** Modelo y decisiones coherentes, sin duplicar entidades.

#### S3-03 — Modelo de visitas
**Estimación:** 3 h · **Dependencias:** S3-02.

**Qué hacer:** Completar esquemas necesarios y validaciones de fecha, referencias e índices; reutilizar los modelos existentes.

**Se da por terminada cuando:** Se guardan visitas válidas y se rechazan intervalos incoherentes.

#### S3-04 — Seed de cuadrantes
**Estimación:** 2 h · **Dependencias:** S3-03.

**Qué hacer:** Preparar visitas de dos empresas, cuidadores y personas asistidas ficticias; incluir límites y periodos sin resultados.

**Se da por terminada cuando:** Datos reproducibles en entorno aislado.

#### S3-05 — Consulta de visitas
**Estimación:** 2 h · **Dependencias:** S3-03.

**Qué hacer:** Consultar por empresa y periodo con orden estable y proyección mínima; validar pertenencia de relaciones.

**Se da por terminada cuando:** No se filtran visitas ni referencias de otra empresa.

### Sprint Review y puerta de salida
Coordinación inicia sesión, consulta y filtra turnos ficticios de su empresa y observa carga, vacío y error. La segunda empresa nunca aparece.

- [ ] Completar S3-16 y verificar las dependencias reales.
- [ ] Aplicar Definition of Done general y registrar horas reales y defectos.
- [ ] Realizar traspaso técnico al siguiente responsable de cada rol: contratos, código integrado, pruebas, decisiones y problemas pendientes.

### Seguimiento de RF-02 para el corte

Estado contrastado en `develop` (`590ff4c`) y GitHub el 13/12/2026. La [historia #103](https://github.com/ifonlob/Cuidalia/issues/103) sigue abierta. Los enlaces permiten comprobar qué parte de sus criterios cubre cada subtarea.

| Parte de la historia | Issues y PR | Estado y siguiente paso |
|---|---|---|
| Persistencia, datos ficticios y consulta por empresa y periodo | [#154](https://github.com/ifonlob/Cuidalia/issues/154), [#155](https://github.com/ifonlob/Cuidalia/issues/155), [#156](https://github.com/ifonlob/Cuidalia/issues/156), [#157](https://github.com/ifonlob/Cuidalia/issues/157) · PR [#169](https://github.com/ifonlob/Cuidalia/pull/169), [#170](https://github.com/ifonlob/Cuidalia/pull/170), [#171](https://github.com/ifonlob/Cuidalia/pull/171), [#172](https://github.com/ifonlob/Cuidalia/pull/172) | Integradas y sus issues cerradas. Alejandro apoya la preparación de datos de QA. |
| Contrato HTTP | [#152](https://github.com/ifonlob/Cuidalia/issues/152) · [#173](https://github.com/ifonlob/Cuidalia/pull/173) | Integrado y revisado por FE. Daniel debe recoger la revisión de BD y QA antes del cierre. |
| Filtros de la API | [#158](https://github.com/ifonlob/Cuidalia/issues/158) · [#174](https://github.com/ifonlob/Cuidalia/pull/174) | Integrada y aprobada. Las pruebas publicadas cubren formato, orden y límite; la [suite HTTP](https://github.com/ifonlob/Cuidalia/pull/176) acredita `401`/`403` antes de `400`. Issue abierta; evidencia disponible para su cierre. |
| Endpoint protegido y DTO | [#159](https://github.com/ifonlob/Cuidalia/issues/159) · [#175](https://github.com/ifonlob/Cuidalia/pull/175), [#180](https://github.com/ifonlob/Cuidalia/pull/180) | Integrados; `200` con lista o vacío y `companyId` de la sesión, con `401`, `403` y `503` cubiertos. GitHub descartó la aprobación de #175 al cambiar la base antes del merge; falta asentar la aceptación de la subtarea. |
| Pruebas del backend | [#160](https://github.com/ifonlob/Cuidalia/issues/160) · [#176](https://github.com/ifonlob/Cuidalia/pull/176) | Integradas; cubren fechas, orden, vacío, rol, aislamiento, proyecciones y MongoDB caído. GitHub descartó la aprobación al cambiar la base antes del merge; falta asentar la aceptación. |
| Tabla, selector semanal y servicio HTTP | [#161](https://github.com/ifonlob/Cuidalia/issues/161), [#162](https://github.com/ifonlob/Cuidalia/issues/162), [#163](https://github.com/ifonlob/Cuidalia/issues/163) · [#177](https://github.com/ifonlob/Cuidalia/pull/177), [#178](https://github.com/ifonlob/Cuidalia/pull/178), [#179](https://github.com/ifonlob/Cuidalia/pull/179) | Integrados y sus issues cerradas. La pantalla en `develop` usa datos de ejemplo. |
| API real y estados de pantalla | [#164](https://github.com/ifonlob/Cuidalia/issues/164) · [#181](https://github.com/ifonlob/Cuidalia/pull/181) | Implementados y comprobados en montaje aislado (carga, vacío, error y reintento). Pendientes de revisión e integración; el acceso por login y navegación global requiere su propio seguimiento. |
| QA independiente y aceptación | [#165](https://github.com/ifonlob/Cuidalia/issues/165), [#166](https://github.com/ifonlob/Cuidalia/issues/166), [#167](https://github.com/ifonlob/Cuidalia/issues/167), [#168](https://github.com/ifonlob/Cuidalia/issues/168) | Pablo: cerrar la matriz con BD y vincular la revisión del contrato (#165); ejecutar y registrar QA de API tras cubrir la matriz y revisar las pruebas (#166); verificar la UI con API real desde la entrada de la app tras la integración y navegación (#167). #168 registra el resultado, los bloqueos y el traspaso antes de aceptar #103. |

| Comprobación | Versión y entorno | Resultado registrado | Limitación o siguiente paso |
|---|---|---|---|
| API y permisos de Cuadrantes | Rama de [#176](https://github.com/ifonlob/Cuidalia/pull/176), commit [`07d5449`](https://github.com/ifonlob/Cuidalia/commit/07d5449706000ef8530bcc818aa7bb56e9a06af3), Vitest/Supertest y MongoDB local aislado | 526 pruebas de servidor en 50 archivos; lint limpio; `503` al cerrar MongoDB | Resultado de esa rama; la verificación independiente se registra en #166. |
| Regresión de API y cliente para el corte | Base `develop` [`590ff4c`](https://github.com/ifonlob/Cuidalia/tree/590ff4cdf76e62a0ba8d4bd04d8f1b9194cd9d5c), entorno local, Node.js 24 y bases de MongoDB aisladas para pruebas | 526 pruebas de servidor y 119 de cliente; lint en ambos y build de cliente correctos | Comprobación local de la versión integrada al corte. No incluye el código de #181 ni acredita el recorrido de navegador o el QA independiente. |
| Cuadrantes conectado a la API | Rama de [#181](https://github.com/ifonlob/Cuidalia/pull/181), commit [`189327a`](https://github.com/ifonlob/Cuidalia/commit/189327a87713fdc9855d4ae29edb9202c8df5267), Chrome con Express y MongoDB aislado | 137 pruebas de cliente en 15 archivos; lint y build correctos; aislamiento, cambio de semana, error y reintento comprobados en navegador | Montaje aislado. Sin navegación global ni renovación por caducidad en ese navegador; no se ejecutó allí la suite de servidor. |
| Sustitución completa y usabilidad | [Sprint 8](#sprint-8--validación-integrada-seguridad-y-usabilidad), [#108](https://github.com/ifonlob/Cuidalia/issues/108) | Planificado, todavía sin resultados | Requiere RF-01 a RF-05 integradas y un entorno reproducible. |


---

## Sprint 4 — RF-03: localizar servicios afectados

**Periodo:** 16/12/2026–7/1/2027  
**Issue principal:** [#104](https://github.com/ifonlob/Cuidalia/issues/104) (3 SP)  
**Sprint Goal:** Filtrar el cuadrante por servicios que necesitan sustitución y seleccionar uno.  
**Esfuerzo:** 30 h-persona · 12 subtareas.

**Alcance y decisiones:** No registrar bajas laborales ni documentos médicos. Los servicios afectados pueden precargarse con datos ficticios. El salto a candidatos se prepara aquí; su consulta real pertenece a RF-04.

### Orden de ejecución recomendado
01 → 02 → 03; 04 después de 02. 07 y 09 pueden avanzar con el contrato. 05 usa la consulta de BD; 06 prueba la API. 08 integra; 10/11 → 12.

### Resumen de subtareas y dependencias
| ID | Subtarea | Responsable | Rol | Horas | Depende de |
|---|---|---|---|---:|---|
| S4-01 | Contrato de filtro y selección | Alejandro | BE | 2 | S3-16 |
| S4-02 | Representación de afectación | Irene | BD | 2 | S4-01 |
| S4-03 | Consulta e índices | Irene | BD | 3 | S4-02 |
| S4-04 | Fixtures de afectación | Irene | BD | 2 | S4-02 |
| S4-05 | API de filtro y detalle | Alejandro | BE | 4 | S4-03 |
| S4-06 | Pruebas del filtro | Alejandro | BE | 2 | S4-05 |
| S4-07 | Control de afectados | Pablo | FE | 3 | S4-01 |
| S4-08 | Integrar selección y estados | Pablo | FE | 4 | S4-05, S4-07 |
| S4-09 | Plan de pruebas | Daniel | QA | 2 | S4-01 |
| S4-10 | QA API | Daniel | QA | 3 | S4-04, S4-06, S4-09 |
| S4-11 | QA de interfaz | Daniel | QA | 2 | S4-08, S4-09 |
| S4-12 | Cierre RF-03 | Daniel | QA | 1 | S4-10, S4-11 |

### Irene — Base de datos (7 h)

#### S4-02 — Representación de afectación
**Estimación:** 2 h · **Dependencias:** S4-01.

**Qué hacer:** Decidir si basta un estado existente o se requiere un campo justificado; documentar consistencia con Visit.

**Se da por terminada cuando:** Decisión documentada sin almacenar información médica.

#### S4-03 — Consulta e índices
**Estimación:** 3 h · **Dependencias:** S4-02.

**Qué hacer:** Extender la consulta por empresa y periodo para filtrar los servicios afectados.

**Se da por terminada cuando:** Activar y retirar filtro devuelve conjuntos correctos.

#### S4-04 — Fixtures de afectación
**Estimación:** 2 h · **Dependencias:** S4-02.

**Qué hacer:** Crear casos afectados y no afectados, de dos empresas y periodos distintos.

**Se da por terminada cuando:** Datos permiten comprobar falsos positivos y vacío.


### Daniel — QA, integración y despliegue (8 h)

#### S4-09 — Plan de pruebas
**Estimación:** 2 h · **Dependencias:** S4-01.

**Qué hacer:** Diseñar escenarios combinados de fechas, filtro y empresas y seleccionar fixtures.

**Se da por terminada cuando:** Casos esperados documentados.

#### S4-10 — QA API
**Estimación:** 3 h · **Dependencias:** S4-04, S4-06, S4-09.

**Qué hacer:** Comparar conjuntos con filtro activo/inactivo y probar acceso por ID, rol y empresa.

**Se da por terminada cuando:** No hay filtrado solo visual ni exposición de visitas ajenas.

#### S4-11 — QA de interfaz
**Estimación:** 2 h · **Dependencias:** S4-08, S4-09.

**Qué hacer:** Verificar toggle, vacío, restauración del periodo y selección.

**Se da por terminada cuando:** Flujo reproducible sin romper RF-02.

#### S4-12 — Cierre RF-03
**Estimación:** 1 h · **Dependencias:** S4-10, S4-11.

**Qué hacer:** Revisar resultados, CI, issues y documentación de la decisión de estado.

**Se da por terminada cuando:** Incremento validado.


### Pablo — Frontend (7 h)

#### S4-07 — Control de afectados
**Estimación:** 3 h · **Dependencias:** S4-01.

**Qué hacer:** Añadir toggle o filtro al cuadrante con etiqueta comprensible, conservar periodo y distinguir el estado visual.

**Se da por terminada cuando:** El usuario entiende qué servicios está viendo.

#### S4-08 — Integrar selección y estados
**Estimación:** 4 h · **Dependencias:** S4-05, S4-07.

**Qué hacer:** Enviar filtro a API, mostrar vacío específico, restablecer lista y preparar transición hacia candidatos sin simular RF-04.

**Se da por terminada cuando:** Selección de visita afectada y filtro funcionan con datos reales.


### Alejandro — Backend (8 h)

#### S4-01 — Contrato de filtro y selección
**Estimación:** 2 h · **Dependencias:** S3-16.

**Qué hacer:** Acordar qué significa afectado, parámetro de filtro, selección por ID y errores; revisar estados del modelo.

**Se da por terminada cuando:** Criterio único aprobado por todo el equipo.

#### S4-05 — API de filtro y detalle
**Estimación:** 4 h · **Dependencias:** S4-03.

**Qué hacer:** Ampliar la lectura de visitas, validar parámetro y restringir consulta/detalle al coordinador de la empresa.

**Se da por terminada cuando:** Filtro real en API; recurso inexistente o ajeno no se revela.

#### S4-06 — Pruebas del filtro
**Estimación:** 2 h · **Dependencias:** S4-05.

**Qué hacer:** Comprobar combinación con periodo, estado inválido, 401/403/404 y fallo de base.

**Se da por terminada cuando:** Tests de regresión RF-02 y RF-03 pasan.

### Sprint Review y puerta de salida
Activar filtro de afectados, comprobar que solo aparecen los correctos, desactivarlo y seleccionar un servicio elegible.

- [ ] Completar S4-12 y verificar las dependencias reales.
- [ ] Aplicar Definition of Done general y registrar horas reales y defectos.
- [ ] Realizar traspaso técnico al siguiente responsable de cada rol: contratos, código integrado, pruebas, decisiones y problemas pendientes.


---

## Sprint 5 — RF-04: candidatos válidos

**Periodo:** 8–14/1/2027  
**Issue principal:** [#105](https://github.com/ifonlob/Cuidalia/issues/105) (5 SP)  
**Sprint Goal:** Mostrar cuidadores disponibles para cubrir una visita afectada, sin conflictos horarios.  
**Esfuerzo:** 46 h-persona · 15 subtareas.

**Alcance y decisiones:** Sin ranking ponderado, geolocalización, IA ni CRUD completo de disponibilidad. Acordar intervalos semiabiertos [inicio, fin) u otra regla justificada. La disponibilidad se revalidará al asignar en RF-05a.

### Orden de ejecución recomendado
01 → 02 → 03/04; 05 depende de 03. 06/08/11 se preparan en paralelo con el contrato; 07 integra reglas y endpoint; 09/10, 12/13 y 15 → 14.

### Resumen de subtareas y dependencias
| ID | Subtarea | Responsable | Rol | Horas | Depende de |
|---|---|---|---|---:|---|
| S5-01 | Contrato de elegibilidad | Pablo | BE | 3 | S4-12 |
| S5-02 | Modelo de indisponibilidad | Daniel | BD | 3 | S5-01 |
| S5-03 | Consultas de conflictos | Daniel | BD | 4 | S5-02 |
| S5-04 | Fixtures de candidatos | Daniel | BD | 3 | S5-02 |
| S5-05 | Pruebas de consultas | Daniel | BD | 2 | S5-03 |
| S5-06 | Reglas de elegibilidad reutilizables | Pablo | BE | 3 | S5-01 |
| S5-07 | Endpoint y validación | Pablo | BE | 5 | S5-03, S5-06 |
| S5-08 | Vista de candidatos | Alejandro | FE | 3 | S5-01 |
| S5-09 | Integrar consulta | Alejandro | FE | 4 | S5-07, S5-08 |
| S5-10 | Selección y pruebas UI | Alejandro | FE | 3 | S5-09 |
| S5-11 | Matriz de elegibilidad | Irene | QA | 2 | S5-01 |
| S5-12 | Pruebas API independientes | Irene | QA | 4 | S5-04, S5-05, S5-07, S5-11 |
| S5-13 | QA del flujo visual | Irene | QA | 3 | S5-10, S5-11 |
| S5-14 | Cierre RF-04 | Irene | QA | 2 | S5-12, S5-13, S5-15 |
| S5-15 | Pruebas y documentación BE | Pablo | BE | 2 | S5-07 |

### Irene — QA, integración y despliegue (11 h)

#### S5-11 — Matriz de elegibilidad
**Estimación:** 2 h · **Dependencias:** S5-01.

**Qué hacer:** Definir casos de límites, estados, aislamiento y candidatos no disponibles.

**Se da por terminada cuando:** Tabla de entradas y resultados esperados.

#### S5-12 — Pruebas API independientes
**Estimación:** 4 h · **Dependencias:** S5-04, S5-05, S5-07, S5-11.

**Qué hacer:** Probar todos los escenarios con MongoDB real, verificar datos mínimos, 401/403/404 y fallo controlado.

**Se da por terminada cuando:** Resultados coinciden con la matriz.

#### S5-13 — QA del flujo visual
**Estimación:** 3 h · **Dependencias:** S5-10, S5-11.

**Qué hacer:** Probar recorrido cuadrantes → afectados → candidatos, estados, navegación y selección.

**Se da por terminada cuando:** No se permite continuar con lista vacía o inválida.

#### S5-14 — Cierre RF-04
**Estimación:** 2 h · **Dependencias:** S5-12, S5-13, S5-15.

**Qué hacer:** Revisar CI, evidencias y contrato reutilizable de elegibilidad para Sprint 6.

**Se da por terminada cuando:** RF-04 validada sin ampliar alcance.


### Daniel — Base de datos (12 h)

#### S5-02 — Modelo de indisponibilidad
**Estimación:** 3 h · **Dependencias:** S5-01.

**Qué hacer:** Evaluar datos precargados o AvailabilityBlock según mapa; justificar representación e índices, sin inventar CRUD.

**Se da por terminada cuando:** Persistencia aprobada y documentada.

#### S5-03 — Consultas de conflictos
**Estimación:** 4 h · **Dependencias:** S5-02.

**Qué hacer:** Consultar cuidadores elegibles, visitas superpuestas e indisponibilidades por empresa; optimizar proyección y evitar N+1 injustificado.

**Se da por terminada cuando:** Consultas devuelven conflictos correctos y sin datos ajenos.

#### S5-04 — Fixtures de candidatos
**Estimación:** 3 h · **Dependencias:** S5-02.

**Qué hacer:** Preparar casos de solapamiento parcial, total, contiguo, indisponibilidad explícita y otra empresa.

**Se da por terminada cuando:** Datos deterministas para probar los límites.

#### S5-05 — Pruebas de consultas
**Estimación:** 2 h · **Dependencias:** S5-03.

**Qué hacer:** Verificar consultas, índices y comportamiento en límites; revisar coste razonable de lectura.

**Se da por terminada cuando:** Pruebas con MongoDB aislado y resultados reproducibles.


### Pablo — Backend (13 h)

#### S5-01 — Contrato de elegibilidad
**Estimación:** 3 h · **Dependencias:** S4-12.

**Qué hacer:** Acordar ruta por visita, rol, DTO, estados, exclusiones, intervalos y errores; definir qué es un cuidador elegible.

**Se da por terminada cuando:** Reglas aprobadas, incluidas fronteras temporales.

#### S5-06 — Reglas de elegibilidad reutilizables
**Estimación:** 3 h · **Dependencias:** S5-01.

**Qué hacer:** Implementar lógica separada de transporte HTTP; distinguir conflicto de visita e indisponibilidad y excluir candidatos no válidos.

**Se da por terminada cuando:** Regla probada y preparada para reutilizar en asignación.

#### S5-07 — Endpoint y validación
**Estimación:** 5 h · **Dependencias:** S5-03, S5-06.

**Qué hacer:** Comprobar sesión, rol, visita dentro de empresa y estado afectado; obtener candidatos y devolver DTO mínimo.

**Se da por terminada cuando:** 200 lista/vacío; 404 indistinguible para visita ajena/inexistente.

#### S5-15 — Pruebas y documentación BE
**Estimación:** 2 h · **Dependencias:** S5-07.

**Qué hacer:** Añadir regresiones de autorización, reglas y errores; documentar el servicio reutilizable.

**Se da por terminada cuando:** Suite BE verde y contrato de elegibilidad disponible.


### Alejandro — Frontend (10 h)

#### S5-08 — Vista de candidatos
**Estimación:** 3 h · **Dependencias:** S5-01.

**Qué hacer:** Diseñar panel o página con visita seleccionada, horario, lista de candidatos y mensajes comprensibles.

**Se da por terminada cuando:** Componentes coherentes con Cuadrantes y accesibles.

#### S5-09 — Integrar consulta
**Estimación:** 4 h · **Dependencias:** S5-07, S5-08.

**Qué hacer:** Consumir API real desde la visita, conservar contexto al volver y gestionar carga, vacío, error y reintento.

**Se da por terminada cuando:** Solo se muestran candidatos devueltos por servidor.

#### S5-10 — Selección y pruebas UI
**Estimación:** 3 h · **Dependencias:** S5-09.

**Qué hacer:** Permitir seleccionar un único candidato válido y preparar paso hacia RF-05a sin ejecutar asignación aún.

**Se da por terminada cuando:** Vacío impide continuar; pruebas de selección pasan.

### Sprint Review y puerta de salida
Seleccionar servicio afectado y mostrar solo candidatos de la misma empresa disponibles, incluyendo un caso sin candidatos.

- [ ] Completar S5-14 y verificar las dependencias reales.
- [ ] Aplicar Definition of Done general y registrar horas reales y defectos.
- [ ] Realizar traspaso técnico al siguiente responsable de cada rol: contratos, código integrado, pruebas, decisiones y problemas pendientes.


---

## Sprint 6 — RF-05a: asignar sustitución

**Periodo:** 15–21/1/2027  
**Issue principal:** [#106](https://github.com/ifonlob/Cuidalia/issues/106) (5 SP)  
**Sprint Goal:** Crear una única propuesta pendiente para un candidato válido, sin dejar datos parcialmente actualizados.  
**Esfuerzo:** 49 h-persona · 14 subtareas.

**Alcance y decisiones:** Asignación significa proponer, no confirmar el cuidador final. Sin difusión, chat ni notificaciones. Aprobar primero el mecanismo de consistencia y las reglas de concurrencia; si se eligen transacciones MongoDB, verificar un entorno compatible (replica set) antes de programar.

### Orden de ejecución recomendado
01 y, tras aprobarlo, 11 y 08. 02 → 03 → 04 → 05; 06 → 07 tras persistencia. 09–10 integran UI; 12/13 → 14. No integrar escritura sin mecanismo de consistencia aprobado.

### Resumen de subtareas y dependencias
| ID | Subtarea | Responsable | Rol | Horas | Depende de |
|---|---|---|---|---:|---|
| S6-01 | Contrato de asignación y estados | Daniel | BE | 3 | S5-14 |
| S6-02 | Modelo de solicitudes | Alejandro | BD | 3 | S6-01 |
| S6-03 | Diseño de consistencia y concurrencia | Alejandro | BD | 4 | S6-02 |
| S6-04 | Operaciones de escritura seguras | Alejandro | BD | 4 | S6-03 |
| S6-05 | Pruebas y fixtures de escritura | Alejandro | BD | 3 | S6-02, S6-03, S6-04 |
| S6-06 | Servicio de asignación | Daniel | BE | 4 | S6-01, S6-04 |
| S6-07 | Endpoint y pruebas | Daniel | BE | 5 | S6-06 |
| S6-08 | Confirmación de candidato | Irene | FE | 4 | S6-01 |
| S6-09 | Enviar asignación | Irene | FE | 4 | S6-07, S6-08 |
| S6-10 | Estado pendiente y pruebas | Irene | FE | 4 | S6-09 |
| S6-11 | Plan de pruebas de escritura | Pablo | QA | 2 | S6-01 |
| S6-12 | QA de API y concurrencia | Pablo | QA | 4 | S6-05, S6-07, S6-11 |
| S6-13 | QA del flujo de coordinación | Pablo | QA | 3 | S6-10, S6-11 |
| S6-14 | Cierre RF-05a | Pablo | QA | 2 | S6-12, S6-13 |

### Irene — Frontend (12 h)

#### S6-08 — Confirmación de candidato
**Estimación:** 4 h · **Dependencias:** S6-01.

**Qué hacer:** Ampliar la selección de RF-04 con resumen de visita y candidato, botón confirmar y opción volver sin crear propuesta.

**Se da por terminada cuando:** El usuario sabe qué propone antes de confirmar.

#### S6-09 — Enviar asignación
**Estimación:** 4 h · **Dependencias:** S6-07, S6-08.

**Qué hacer:** Integrar llamada real, bloquear envío repetido mientras está pendiente, mantener errores recuperables y refrescar candidatos si hay conflicto.

**Se da por terminada cuando:** Un 409 explica el problema y no muestra éxito falso.

#### S6-10 — Estado pendiente y pruebas
**Estimación:** 4 h · **Dependencias:** S6-09.

**Qué hacer:** Actualizar cuadrante o detalle tras respuesta; distinguir propuesta pendiente de aceptación, probar doble clic y errores.

**Se da por terminada cuando:** Estado visual coincide con datos persistidos.


### Daniel — Backend (12 h)

#### S6-01 — Contrato de asignación y estados
**Estimación:** 3 h · **Dependencias:** S5-14.

**Qué hacer:** Definir petición, respuesta, estados de Visit y SubstitutionRequest, unicidad de solicitud abierta, autorización y precedencia de errores con BD y QA.

**Se da por terminada cuando:** Contrato aprobado también como base de RF-05b.

#### S6-06 — Servicio de asignación
**Estimación:** 4 h · **Dependencias:** S6-01, S6-04.

**Qué hacer:** Revalidar rol, empresa, estado de servicio y disponibilidad del candidato mediante RF-04 justo antes de escribir; coordinar revalidación con la operación segura de BD.

**Se da por terminada cuando:** No se crea una propuesta para un candidato ya inválido.

#### S6-07 — Endpoint y pruebas
**Estimación:** 5 h · **Dependencias:** S6-06.

**Qué hacer:** Validar identificadores, traducir errores 401/403/404/409 y fallo de infraestructura; escribir pruebas de casos normales, duplicados y conflicto.

**Se da por terminada cuando:** Respuesta conforme al contrato y ausencia de efectos ante rechazo.


### Pablo — QA, integración y despliegue (11 h)

#### S6-11 — Plan de pruebas de escritura
**Estimación:** 2 h · **Dependencias:** S6-01.

**Qué hacer:** Acordar invariantes, pruebas de duplicados y dos coordinadores simultáneos, fallos intermedios y evidencias.

**Se da por terminada cuando:** Matriz de éxito y rechazo preparada.

#### S6-12 — QA de API y concurrencia
**Estimación:** 4 h · **Dependencias:** S6-05, S6-07, S6-11.

**Qué hacer:** Ejecutar asignaciones válidas e incompatibles en paralelo; comprobar estados antes y después y aislamiento por empresa.

**Se da por terminada cuando:** Sin cambios parciales ni solicitudes abiertas duplicadas.

#### S6-13 — QA del flujo de coordinación
**Estimación:** 3 h · **Dependencias:** S6-10, S6-11.

**Qué hacer:** Probar selección, confirmación, doble clic, reintento, error y visualización pendiente con API real.

**Se da por terminada cuando:** Recorrido reproducible y estados correctos.

#### S6-14 — Cierre RF-05a
**Estimación:** 2 h · **Dependencias:** S6-12, S6-13.

**Qué hacer:** Revisar CI, evidencias, contrato de estados y riesgos pendientes de aceptación.

**Se da por terminada cuando:** RF-05a validada; propuesta lista para RF-05b.


### Alejandro — Base de datos (14 h)

#### S6-02 — Modelo de solicitudes
**Estimación:** 3 h · **Dependencias:** S6-01.

**Qué hacer:** Completar SubstitutionRequest con referencias a servicio, solicitante, cuidador propuesto y empresa; acordar estados, timestamps y restricciones.

**Se da por terminada cuando:** Modelo documentado y validado.

#### S6-03 — Diseño de consistencia y concurrencia
**Estimación:** 4 h · **Dependencias:** S6-02.

**Qué hacer:** Diseñar operación atómica o transaccional justificada que impida duplicados y conflictos según las reglas aprobadas. Considerar coordinación de escrituras entre servicios distintos del mismo cuidador; no confiar solo en una lectura previa.

**Se da por terminada cuando:** Estrategia demostrable y entorno compatible confirmado.

#### S6-04 — Operaciones de escritura seguras
**Estimación:** 4 h · **Dependencias:** S6-03.

**Qué hacer:** Implementar persistencia condicional de propuesta y visita; manejar conflictos, rollback y reintentos sin cambios parciales.

**Se da por terminada cuando:** Una sola transición válida y datos coherentes.

#### S6-05 — Pruebas y fixtures de escritura
**Estimación:** 3 h · **Dependencias:** S6-02, S6-03, S6-04.

**Qué hacer:** Preparar propuestas pendientes y conflictos; probar duplicados, fallos intermedios y concurrencia real en MongoDB.

**Se da por terminada cuando:** Invariantes de datos comprobadas.

### Sprint Review y puerta de salida
Coordinación selecciona candidato, confirma y ve propuesta pendiente. Un doble clic o una asignación concurrente no crea propuestas abiertas incompatibles.

- [ ] Completar S6-14 y verificar las dependencias reales.
- [ ] Aplicar Definition of Done general y registrar horas reales y defectos.
- [ ] Realizar traspaso técnico al siguiente responsable de cada rol: contratos, código integrado, pruebas, decisiones y problemas pendientes.


---

## Sprint 7 — RF-05b: aceptación de sustituciones

**Periodo:** 22–28/1/2027  
**Issue principal:** [#107](https://github.com/ifonlob/Cuidalia/issues/107) (5 SP)  
**Sprint Goal:** El cuidador consulta y acepta su propuesta y coordinación ve el nuevo estado del servicio.  
**Esfuerzo:** 59 h-persona · 17 subtareas.

**Alcance y decisiones:** Sin portal familiar, rechazo con reasignación automática, chat ni fichaje. Reutilizar estados y consistencia de Sprint 6. Acordar qué hacer si la disponibilidad cambia después de proponer, sin inventar estados ni reglas unilateralmente.

### Orden de ejecución recomendado
01 y 12 primero. 02/03 → 04; 05/06 apoyan persistencia. 07/08 implementan API; 09 avanza con contrato, 10/11 integran. 13/14/15 y 17 → 16.

### Resumen de subtareas y dependencias
| ID | Subtarea | Responsable | Rol | Horas | Depende de |
|---|---|---|---|---:|---|
| S7-01 | Contrato de listado, detalle y aceptación | Alejandro | BE | 3 | S6-14 |
| S7-02 | Consultas de solicitudes propias | Irene | BD | 3 | S7-01 |
| S7-03 | Diseñar transición de aceptación | Irene | BD | 4 | S7-01 |
| S7-04 | Implementar transición segura | Irene | BD | 4 | S7-03 |
| S7-05 | Fixtures de propuestas | Irene | BD | 2 | S7-02, S7-03 |
| S7-06 | Pruebas de persistencia | Irene | BD | 2 | S7-04, S7-05 |
| S7-07 | API de lectura del cuidador | Alejandro | BE | 4 | S7-01, S7-02 |
| S7-08 | API de aceptación y regresión | Alejandro | BE | 6 | S7-04, S7-07 |
| S7-09 | Pantalla de sustituciones del cuidador | Pablo | FE | 4 | S7-01 |
| S7-10 | Consulta y aceptación reales | Pablo | FE | 5 | S7-07, S7-08, S7-09 |
| S7-11 | Actualizar coordinación y probar UI | Pablo | FE | 6 | S7-10 |
| S7-12 | Diseñar matriz de aceptación | Daniel | QA | 2 | S7-01 |
| S7-13 | QA de permisos y HTTP | Daniel | QA | 4 | S7-05, S7-07, S7-08, S7-12 |
| S7-14 | QA de concurrencia y fallos | Daniel | QA | 3 | S7-06, S7-08, S7-12 |
| S7-15 | QA del recorrido de dos roles | Daniel | QA | 3 | S7-11, S7-12 |
| S7-16 | Cierre RF-05b | Daniel | QA | 2 | S7-13, S7-14, S7-15, S7-17 |
| S7-17 | Documentar contratos y regresión de estados | Alejandro | BE | 2 | S7-08 |

### Irene — Base de datos (15 h)

#### S7-02 — Consultas de solicitudes propias
**Estimación:** 3 h · **Dependencias:** S7-01.

**Qué hacer:** Implementar listado y detalle por companyId y cuidador propuesto, con proyección mínima e índices apropiados.

**Se da por terminada cuando:** No se recuperan solicitudes ajenas.

#### S7-03 — Diseñar transición de aceptación
**Estimación:** 4 h · **Dependencias:** S7-01.

**Qué hacer:** Revisar consistencia con RF-05a; diseñar transición condicionada a pendiente, incluyendo actualización coherente de visita y cuidador según modelo aprobado.

**Se da por terminada cuando:** Regla atómica/transaccional y conflictos documentados.

#### S7-04 — Implementar transición segura
**Estimación:** 4 h · **Dependencias:** S7-03.

**Qué hacer:** Ejecutar cambios de solicitud y visita como una operación consistente, garantizar una sola aceptación y manejar fallos sin cambios parciales.

**Se da por terminada cuando:** Dos aceptaciones concurrentes no generan efectos duplicados.

#### S7-05 — Fixtures de propuestas
**Estimación:** 2 h · **Dependencias:** S7-02, S7-03.

**Qué hacer:** Preparar propuestas propias, ajenas de la misma empresa, de otra empresa y estados no pendientes.

**Se da por terminada cuando:** Datos suficientes para 404 y 409 diferenciados por propiedad.

#### S7-06 — Pruebas de persistencia
**Estimación:** 2 h · **Dependencias:** S7-04, S7-05.

**Qué hacer:** Probar cambio válido, fallo intermedio, aceptación concurrente y ausencia de mutación ante conflictos.

**Se da por terminada cuando:** Invariantes comprobadas en MongoDB aislado.


### Daniel — QA, integración y despliegue (14 h)

#### S7-12 — Diseñar matriz de aceptación
**Estimación:** 2 h · **Dependencias:** S7-01.

**Qué hacer:** Definir casos de propiedad, empresa, estado, concurrencia, pérdida de respuesta y recorrido de dos cuentas.

**Se da por terminada cuando:** Matriz acordada y vinculada al contrato.

#### S7-13 — QA de permisos y HTTP
**Estimación:** 4 h · **Dependencias:** S7-05, S7-07, S7-08, S7-12.

**Qué hacer:** Comparar estado y cuerpo de 404 para propuesta ajena e inexistente tanto en lectura como aceptación; verificar 401, 403 y 409.

**Se da por terminada cuando:** Ningún dato ajeno ni mutación rechazada.

#### S7-14 — QA de concurrencia y fallos
**Estimación:** 3 h · **Dependencias:** S7-06, S7-08, S7-12.

**Qué hacer:** Ejecutar dos aceptaciones simultáneas y reintentos; comprobar documentos, efectos y fallos de infraestructura.

**Se da por terminada cuando:** Se confirma una transición válida y no hay datos parciales.

#### S7-15 — QA del recorrido de dos roles
**Estimación:** 3 h · **Dependencias:** S7-11, S7-12.

**Qué hacer:** Con datos ficticios, crear propuesta desde coordinación, acceder como cuidador, aceptar y comprobar actualización.

**Se da por terminada cuando:** Flujo completo real, con evidencia de sesión y UI sin secretos.

#### S7-16 — Cierre RF-05b
**Estimación:** 2 h · **Dependencias:** S7-13, S7-14, S7-15, S7-17.

**Qué hacer:** Verificar CI y PR de todo el flujo, registrar riesgos, actualizar backlog de defectos y autorizar paso a validación integral.

**Se da por terminada cuando:** RF-01 a RF-05 integradas o bloqueo explícito.


### Pablo — Frontend (15 h)

#### S7-09 — Pantalla de sustituciones del cuidador
**Estimación:** 4 h · **Dependencias:** S7-01.

**Qué hacer:** Crear navegación, lista y detalle mínimos con horario y estado; adaptar mockup existente y mostrar solo acciones permitidas.

**Se da por terminada cuando:** Componentes accesibles y listos para conectar.

#### S7-10 — Consulta y aceptación reales
**Estimación:** 5 h · **Dependencias:** S7-07, S7-08, S7-09.

**Qué hacer:** Integrar listado/detalle, confirmar aceptación, gestionar carga, vacío, error y reintento; proteger doble envío.

**Se da por terminada cuando:** Se acepta solo cuando el servidor confirma la operación.

#### S7-11 — Actualizar coordinación y probar UI
**Estimación:** 6 h · **Dependencias:** S7-10.

**Qué hacer:** Reconsultar cuadrantes al volver o refrescar; mostrar nuevo cuidador y estado según contrato. Probar los dos roles, conflictos y navegación.

**Se da por terminada cuando:** Ambas vistas representan el estado real sin exigir WebSockets.


### Alejandro — Backend (15 h)

#### S7-01 — Contrato de listado, detalle y aceptación
**Estimación:** 3 h · **Dependencias:** S6-14.

**Qué hacer:** Acordar endpoints, DTO mínimo, ámbito por empresa y cuidador, estado pendiente, reglas de aceptación y respuesta a reintentos.

**Se da por terminada cuando:** Contrato aprobado con FE, BD y QA.

#### S7-07 — API de lectura del cuidador
**Estimación:** 4 h · **Dependencias:** S7-01, S7-02.

**Qué hacer:** Implementar listado y detalle con middleware RF-01; restringir al destinatario, devolver DTO mínimo y 404 uniforme por ID.

**Se da por terminada cuando:** Listado solo propio; lectura ajena e inexistente indistinguibles.

#### S7-08 — API de aceptación y regresión
**Estimación:** 6 h · **Dependencias:** S7-04, S7-07.

**Qué hacer:** Implementar transición mediante BD; comprobar primero autenticación, rol y pertenencia, después estado y reglas aprobadas de disponibilidad. Añadir tests de consulta y aceptación, conflictos y reintentos.

**Se da por terminada cuando:** Una aceptación válida; propia no pendiente 409, ajena/inexistente 404 sin efectos.

#### S7-17 — Documentar contratos y regresión de estados
**Estimación:** 2 h · **Dependencias:** S7-08.

**Qué hacer:** Revisar coherencia de HTTP, mensajes y servicios de asignación y aceptación; documentar cambios aprobados.

**Se da por terminada cuando:** Contrato actualizado y tests de transición reproducibles.

### Sprint Review y puerta de salida
Desde dos sesiones reales: coordinación crea propuesta, cuidador destinatario la acepta y coordinación observa el cambio. Probar que un cuidador ajeno no puede verla ni aceptarla.

- [ ] Completar S7-16 y verificar las dependencias reales.
- [ ] Aplicar Definition of Done general y registrar horas reales y defectos.
- [ ] Realizar traspaso técnico al siguiente responsable de cada rol: contratos, código integrado, pruebas, decisiones y problemas pendientes.


---

## Sprint 8 — Validación integrada, seguridad y usabilidad

**Periodo:** 29/1–4/2/2027  
**Issue principal:** [#108](https://github.com/ifonlob/Cuidalia/issues/108) (5 SP)  
**Sprint Goal:** Demostrar que el MVP funciona como un todo y medir los objetivos de experiencia de usuario.  
**Esfuerzo:** 46 h-persona · 15 subtareas.

**Alcance y decisiones:** Sin nuevas funcionalidades. Se permiten defectos y ajustes de usabilidad necesarios para los criterios existentes, con issue y alcance aprobado. No afirmar cumplimiento sin mediciones.

### Orden de ejecución recomendado
01 → 02/03/04/05/06/07/08/09 en paralelo cuando proceda. 10 ejecuta primera ronda con entorno listo; 11–14 corrigen defectos y revalidan. 15 cierra tras correcciones y mediciones.

### Resumen de subtareas y dependencias
| ID | Subtarea | Responsable | Rol | Horas | Depende de |
|---|---|---|---|---:|---|
| S8-01 | Protocolo de validación | Irene | QA | 2 | S7-16 |
| S8-02 | Dataset reproducible integral | Daniel | BD | 3 | S8-01 |
| S8-03 | Auditoría de integridad | Daniel | BD | 3 | S8-02 |
| S8-04 | Auditoría de permisos y errores | Pablo | BE | 3 | S8-01 |
| S8-05 | Regresión de reglas de negocio | Pablo | BE | 3 | S8-01 |
| S8-06 | Auditoría de accesibilidad | Alejandro | FE | 3 | S8-01 |
| S8-07 | Auditoría del flujo y estados | Alejandro | FE | 3 | S8-01 |
| S8-08 | Preparar automatización y entorno | Irene | QA | 2 | S8-01 |
| S8-09 | Verificar restauración de escenarios | Daniel | BD | 2 | S8-02, S8-03 |
| S8-10 | Medición y recorrido integral | Irene | QA | 4 | S8-02, S8-08, S8-09 |
| S8-11 | Corregir defectos de interfaz | Alejandro | FE | 7 | S8-06, S8-07, S8-10 |
| S8-12 | Corregir defectos de API | Pablo | BE | 4 | S8-04, S8-05, S8-10 |
| S8-13 | Corregir defectos de datos | Daniel | BD | 3 | S8-03, S8-10 |
| S8-14 | Repetir pruebas y mediciones | Irene | QA | 3 | S8-11, S8-12, S8-13 |
| S8-15 | Informe y cierre de validación | Irene | QA | 1 | S8-14 |

### Irene — QA, integración y despliegue (12 h)

#### S8-01 — Protocolo de validación
**Estimación:** 2 h · **Dependencias:** S7-16.

**Qué hacer:** Ratificar el [protocolo propuesto](propuesta/03-objetivos-y-alcance.md#protocolo-de-medición-propuesto-para-sprint-8), preparar cinco escenarios y fijar navegador, entorno, plantilla de resultados y severidad.

**Se da por terminada cuando:** Protocolo común antes de medir.

#### S8-08 — Preparar automatización y entorno
**Estimación:** 2 h · **Dependencias:** S8-01.

**Qué hacer:** Revisar herramientas existentes y preparar guion E2E reproducible; si no hay framework aprobado, ejecutar navegador real y documentar pasos.

**Se da por terminada cuando:** Entorno y datos aislados; no simular integración.

#### S8-10 — Medición y recorrido integral
**Estimación:** 4 h · **Dependencias:** S8-02, S8-08, S8-09.

**Qué hacer:** Ejecutar cinco escenarios con las dos cuentas/roles; registrar tiempos, clics, acciones, resultados, errores y evidencias; probar códigos relevantes y fallo controlado.

**Se da por terminada cuando:** Resultados crudos guardados; cada fallo se convierte en issue.

#### S8-14 — Repetir pruebas y mediciones
**Estimación:** 3 h · **Dependencias:** S8-11, S8-12, S8-13.

**Qué hacer:** Reejecutar escenarios afectados y, tras cambios, la ronda completa necesaria; comparar resultados antes/después sin seleccionar solo casos favorables.

**Se da por terminada cuando:** Se conoce si se cumplen ambos objetivos y qué sigue bloqueado.

#### S8-15 — Informe y cierre de validación
**Estimación:** 1 h · **Dependencias:** S8-14.

**Qué hacer:** Consolidar métricas, defectos abiertos y evidencias; declarar validado solo si se cumplen criterios.

**Se da por terminada cuando:** Informe enlazado a #108 y backlog de Sprint 9.


### Daniel — Base de datos (11 h)

#### S8-02 — Dataset reproducible integral
**Estimación:** 3 h · **Dependencias:** S8-01.

**Qué hacer:** Consolidar seeds de usuarios, visitas, afectaciones, candidatos y solicitudes; restaurar estado inicial por escenario.

**Se da por terminada cuando:** Cinco escenarios repetibles sin datos reales.

#### S8-03 — Auditoría de integridad
**Estimación:** 3 h · **Dependencias:** S8-02.

**Qué hacer:** Revisar referencias, empresa, restricciones, índices y estados imposibles, especialmente tras errores y concurrencia.

**Se da por terminada cuando:** Informe con resultados de consultas y defectos reproducibles.

#### S8-09 — Verificar restauración de escenarios
**Estimación:** 2 h · **Dependencias:** S8-02, S8-03.

**Qué hacer:** Probar reinicio de datos, permisos, conexión y limpieza; revisar que no se reutilizan sesiones o datos de otra prueba.

**Se da por terminada cuando:** Cada escenario empieza desde estado conocido.

#### S8-13 — Corregir defectos de datos
**Estimación:** 3 h · **Dependencias:** S8-03, S8-10.

**Qué hacer:** Resolver inconsistencias e índices justificados; validar cualquier migración sobre copia ficticia y documentar recuperación.

**Se da por terminada cuando:** Datos coherentes y prueba de regresión.


### Pablo — Backend (10 h)

#### S8-04 — Auditoría de permisos y errores
**Estimación:** 3 h · **Dependencias:** S8-01.

**Qué hacer:** Revisar endpoints, precedencia, DTO mínimos, aislamiento, revocación y ausencia de secretos en logs; identificar defectos.

**Se da por terminada cuando:** Matriz de acceso por operación contrastada con el código.

#### S8-05 — Regresión de reglas de negocio
**Estimación:** 3 h · **Dependencias:** S8-01.

**Qué hacer:** Ejecutar tests de intervalos, elegibilidad, asignación y aceptación; comprobar fallos de infraestructura y consistencia.

**Se da por terminada cuando:** Resultados reales, con defectos identificados.

#### S8-12 — Corregir defectos de API
**Estimación:** 4 h · **Dependencias:** S8-04, S8-05, S8-10.

**Qué hacer:** Resolver fallos de reglas, permisos y errores; añadir prueba que reproduce cada defecto y confirmar corrección.

**Se da por terminada cuando:** Regresiones pasan y no se debilita seguridad.


### Alejandro — Frontend (13 h)

#### S8-06 — Auditoría de accesibilidad
**Estimación:** 3 h · **Dependencias:** S8-01.

**Qué hacer:** Revisar teclado, foco, etiquetas, contrastes, lectura de errores y tamaños de pantalla; registrar defectos.

**Se da por terminada cuando:** Hallazgos ligados a criterios del MVP.

#### S8-07 — Auditoría del flujo y estados
**Estimación:** 3 h · **Dependencias:** S8-01.

**Qué hacer:** Revisar continuidad de navegación, filtros, carga, errores, selección y recuperación de sesión; identificar fricción sin añadir funciones.

**Se da por terminada cuando:** Lista de ajustes necesarios para cumplir objetivos.

#### S8-11 — Corregir defectos de interfaz
**Estimación:** 7 h · **Dependencias:** S8-06, S8-07, S8-10.

**Qué hacer:** Priorizar bloqueos, accesibilidad y fricciones detectadas; añadir pruebas de regresión y mantener diseño acordado.

**Se da por terminada cuando:** PR revisada, mejoras verificables sin cambio de alcance.

### Sprint Review y puerta de salida
Ejecutar cinco escenarios ficticios y aplicar los criterios del [protocolo de usabilidad](propuesta/03-objetivos-y-alcance.md#protocolo-de-medición-propuesto-para-sprint-8) ratificado en [#108](https://github.com/ifonlob/Cuidalia/issues/108). Registrar por separado los clics, las acciones principales y el tiempo.

- [ ] Completar S8-15 y verificar las dependencias reales.
- [ ] Aplicar Definition of Done general y registrar horas reales y defectos.
- [ ] Realizar traspaso técnico al siguiente responsable de cada rol: contratos, código integrado, pruebas, decisiones y problemas pendientes.


---

## Sprint 9 — Estabilización, documentación y entrega

**Periodo:** 5–11/2/2027  
**Issue principal:** [#109](https://github.com/ifonlob/Cuidalia/issues/109) (2 SP) y [#110](https://github.com/ifonlob/Cuidalia/issues/110) (3 SP)  
**Sprint Goal:** Entregar una versión reproducible, documentada y revisada del MVP; no iniciar funciones nuevas.  
**Esfuerzo:** 22 h-persona · 11 subtareas.

**Alcance y decisiones:** Capacidad de cierre deliberadamente menor para compensar los roles repetidos del inicio; si aparecen defectos bloqueantes que exceden el presupuesto, ampliar capacidad real y recalcular balance. Despliegue solo si está autorizado; no prometer producción ni modificar ramas protegidas sin permiso.

### Orden de ejecución recomendado
01 abre triage; 02/04/06 se abordan primero y en paralelo. 03/05/07 documentan sus áreas; 08 integra documentación y demo; 09 reúne evidencias; 10 verifica versión candidata; 11 prepara revisión y PR final. Merge humano solamente.

### Resumen de subtareas y dependencias
| ID | Subtarea | Responsable | Rol | Horas | Depende de |
|---|---|---|---|---:|---|
| S9-01 | Triage de defectos | Alejandro | QA | 1 | S8-15 |
| S9-02 | Correcciones BE prioritarias | Irene | BE | 1 | S9-01 |
| S9-03 | Documentación técnica BE | Irene | BE | 2 | S9-02 |
| S9-04 | Correcciones FE prioritarias | Daniel | FE | 2 | S9-01 |
| S9-05 | Manual de usuario y demo visual | Daniel | FE | 3 | S9-04 |
| S9-06 | Correcciones y revisión final de datos | Pablo | BD | 3 | S9-01 |
| S9-07 | Guía de datos y recuperación | Pablo | BD | 3 | S9-06 |
| S9-08 | Integrar documentación y entorno demo | Pablo | BD | 3 | S9-03, S9-05, S9-07 |
| S9-09 | Preparar evidencias finales | Alejandro | QA | 1 | S9-05, S9-08 |
| S9-10 | Gate final de calidad | Alejandro | QA | 2 | S9-02, S9-04, S9-06, S9-08, S9-09 |
| S9-11 | Sprint Review y PR de entrega | Alejandro | QA | 1 | S9-10 |

### Irene — Backend (3 h)

#### S9-02 — Correcciones BE prioritarias
**Estimación:** 1 h · **Dependencias:** S9-01.

**Qué hacer:** Resolver defectos de API de cierre dentro de capacidad y añadir regresión; si excede una hora, reestimar y pedir apoyo.

**Se da por terminada cuando:** Bloqueante corregido o escalado, nunca oculto.

#### S9-03 — Documentación técnica BE
**Estimación:** 2 h · **Dependencias:** S9-02.

**Qué hacer:** Actualizar arquitectura, endpoints reales, autenticación, variables por nombre y limitaciones; validar comandos del servidor.

**Se da por terminada cuando:** Documentación contrastada con código y sin secretos.


### Daniel — Frontend (5 h)

#### S9-04 — Correcciones FE prioritarias
**Estimación:** 2 h · **Dependencias:** S9-01.

**Qué hacer:** Corregir defectos bloqueantes de navegación/estados y probar la regresión; reestimar si no cabe.

**Se da por terminada cuando:** No quedan fallos críticos de interfaz sin registrar.

#### S9-05 — Manual de usuario y demo visual
**Estimación:** 3 h · **Dependencias:** S9-04.

**Qué hacer:** Documentar el recorrido de coordinación/cuidador, capturas reales ficticias, limitaciones y preparación del cliente.

**Se da por terminada cuando:** Guía visual reproducible por otro integrante.


### Pablo — Base de datos (9 h)

#### S9-06 — Correcciones y revisión final de datos
**Estimación:** 3 h · **Dependencias:** S9-01.

**Qué hacer:** Resolver defectos de integridad prioritarios; comprobar referencias, estados e aislamiento; ejecutar pruebas de regresión.

**Se da por terminada cuando:** Datos demo coherentes y defectos restantes declarados.

#### S9-07 — Guía de datos y recuperación
**Estimación:** 3 h · **Dependencias:** S9-06.

**Qué hacer:** Documentar esquemas, seeds, conexión de prueba, reinicio y restauración en entorno aislado; comprobar instrucciones.

**Se da por terminada cuando:** Otra persona prepara los datos sin modificar producción.

#### S9-08 — Integrar documentación y entorno demo
**Estimación:** 3 h · **Dependencias:** S9-03, S9-05, S9-07.

**Qué hacer:** Unificar README y guías, validar arranque desde entorno limpio y datos ficticios. Documentar despliegue únicamente si proveedor y permisos aprobados.

**Se da por terminada cuando:** Demo reproducible; documentación coherente con versión candidata.


### Alejandro — QA, integración y despliegue (5 h)

#### S9-01 — Triage de defectos
**Estimación:** 1 h · **Dependencias:** S8-15.

**Qué hacer:** Clasificar bloqueantes y no bloqueantes; asignar dueño, reproducción, impacto y prioridad.

**Se da por terminada cuando:** Backlog final explícito; sin ocultar fallos.

#### S9-09 — Preparar evidencias finales
**Estimación:** 1 h · **Dependencias:** S9-05, S9-08.

**Qué hacer:** Organizar capturas reales, resultados de usabilidad, enlaces a PR y pruebas; no incluir credenciales.

**Se da por terminada cuando:** Evidencias trazables a requisitos y versión.

#### S9-10 — Gate final de calidad
**Estimación:** 2 h · **Dependencias:** S9-02, S9-04, S9-06, S9-08, S9-09.

**Qué hacer:** Ejecutar o verificar logs reales de tests, lint, build y demo; revisar regresiones, bloqueantes y limitaciones.

**Se da por terminada cuando:** Sin bloqueantes abiertos para declarar MVP listo; CI verde.

#### S9-11 — Sprint Review y PR de entrega
**Estimación:** 1 h · **Dependencias:** S9-10.

**Qué hacer:** Preparar resumen de entrega y PR develop → main para revisión y autorización humana; no cerrar issues sin merge correspondiente.

**Se da por terminada cuando:** Versión candidata y evidencias listas, merge sujeto a aprobación.

### Sprint Review y puerta de salida
Otro integrante puede arrancar el MVP desde cero, seguir la guía de demo y reproducir los resultados. El equipo presenta la versión candidata y sus limitaciones reales.

- [ ] Completar S9-11 y verificar las dependencias reales.
- [ ] Aplicar Definition of Done general y registrar horas reales y defectos.
- [ ] Realizar traspaso técnico al siguiente responsable de cada rol: contratos, código integrado, pruebas, decisiones y problemas pendientes.

---

## 6. Dependencias entre sprints y control de cambios

```mermaid
flowchart TD
 S1[1 Base MERN] --> S2[2 RF-01]
 S2 --> S3[3 RF-02]
 S3 --> S4[4 RF-03]
 S4 --> S5[5 RF-04]
 S5 --> S6[6 RF-05a]
 S6 --> S7[7 RF-05b]
 S7 --> S8[8 Validacion]
 S8 --> S9[9 Entrega]
```

La ruta crítica de cada incremento sigue el contrato → persistencia → API → integración real → QA. En paralelo, FE implementa componentes con datos del contrato y QA diseña pruebas; BD prepara fixtures. Los mocks son útiles durante el desarrollo, no como prueba de funcionamiento del MVP.

Si un sprint anterior no cumple su gate, el siguiente puede avanzar en contratos, análisis, pruebas y componentes independientes. No se puede aprobar el nuevo flujo con una dependencia crítica sin integrar. Crear o actualizar una issue de bloqueo, documentar impacto y reordenar el trabajo. No se amplía alcance sin aprobación del equipo.

## 7. Seguimiento semanal y registro de horas
En la planificación: confirmar capacidad y comprometer las tareas; en la reunión diaria: identificar tareas terminadas, siguiente tarea y bloqueos; en revisión: demostrar incremento con datos ficticios; en retrospectiva: ajustar metodología y rotación. El responsable saliente de cada rol acompaña el traspaso sin apropiarse del nuevo módulo.

| Sprint | Issue | Integrante | Rol real | Horas previstas | Horas reales | Estado / evidencia |
|---|---|---|---|---:|---:|---|
| — | — | — | — | — | — | — |

Estados orientativos: Backlog → Ready → In Progress → In Review → Done, adaptados a los valores reales del Project. Un bloqueo se registra en la issue, incluyendo dependencia y siguiente acción. No convertir una estimación en una hora real sin evidencia.

## 8. Referencias y decisiones pendientes
- [Rama `develop`](https://github.com/ifonlob/Cuidalia/tree/develop), [`AGENTS.md`](../AGENTS.md), [tablero](https://github.com/users/ifonlob/projects/6) e [issues](https://github.com/ifonlob/Cuidalia/issues). Las issues #101–#110 están enlazadas en el calendario.
- [Decisiones](DECISIONES.md), [mapa de datos](MAPA_DE_DATOS.md), contratos de [RF-01](RF-01-CONTRATO-HTTP.md) y [RF-02](RF-02-CONTRATO-HTTP.md), [presupuesto](presupuesto.md).
- Por confirmar: fecha exacta de S1, horas reales disponibles en los registros, capacidad y compromisos de cada sprint futuro, representación de afectación e indisponibilidad, estados y concurrencia de sustituciones, protocolo de usabilidad y proveedor de despliegue si procede.
