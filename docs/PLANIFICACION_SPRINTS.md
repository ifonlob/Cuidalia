# CUIDALIA — Planificación y seguimiento de sprints

**Equipo:** Irene Foncubierta, Daniel Espinosa, Pablo Reyes y Alejandro Espinosa.  
**Revisión propuesta:** 18/12/2026 · Sprints 4 a 9 · Entrega prevista el 11/02/2027.  
**Repositorio:** [CUIDALIA](https://github.com/ifonlob/Cuidalia) · [GitHub Project](https://github.com/users/ifonlob/projects/6) · [Plan anterior #151](https://github.com/ifonlob/Cuidalia/pull/151) · [Conciliación #182](https://github.com/ifonlob/Cuidalia/pull/182).

## Índice

- [1. Objetivo](#1-objetivo)
- [2. Plan general y calendario](#2-plan-general)
- [3. Rotación y equilibrio de horas](#3-rotación-y-equilibrio-de-horas)
- [4. Estimación del esfuerzo](#4-estimación-del-esfuerzo)
- [5. Backlog detallado por sprint](#5-backlog-detallado-por-sprint)
  - [Sprint 4 — Entrada real y bajas](#s4)
  - [Sprint 5 — Candidatos y propuesta](#s5)
  - [Sprint 6 — Aceptación y agenda manual](#s6)
  - [Sprint 7 — Visita y portal familiar](#s7)
  - [Sprint 8 — Validación y versión candidata](#s8)
  - [Sprint 9 — Despliegue y defensa](#s9)
- [6. Cobertura MoSCoW](#6-cobertura-moscow)
- [7. Contratos y dependencias](#7-contratos-y-dependencias)
- [8. Aceptación y usabilidad](#8-aceptación-y-usabilidad)
- [9. Gestión del sprint](#9-gestión-del-sprint)
- [10. Preparación y finalización](#10-preparación-y-finalización)
- [11. GitHub Projects y seguimiento](#11-github-projects-y-seguimiento)
- [12. Riesgos y cambios](#12-riesgos-y-cambios)
- [13. Seguimiento histórico de S1–S3](#historial)

## 1. Objetivo

Queremos que una empresa de ayuda a domicilio gestione con datos ficticios un servicio desde su creación hasta la consulta familiar. El trabajador de la propuesta corresponde al rol técnico ya existente de cuidador. Cada persona accederá desde la entrada habitual de la aplicación y solo verá lo que le corresponda.

**Historia que debe poder defender el equipo.** Coordinación crea el turno de Ana, define tareas y autoriza a una cuenta familiar. Registra la baja del cuidador, escoge a una sustituta disponible y comprueba su aceptación. La sustituta ve el cambio, registra entrada, tareas y salida. Coordinación revisa el resultado. El familiar consulta las tareas autorizadas. Cambiamos de familia y retiramos el permiso para comprobar que el acceso desaparece.

La propuesta original concentra el MVP en RF-01–05. Mantenemos esa definición para medirlo con los mismos indicadores. Elevamos RF-06–09 a compromiso de la **versión de tres perfiles** sin cambiar sus prioridades históricas. El alta de cuentas y personas parte de datos de demostración. La gestión del vínculo familiar sí se realiza en pantalla. El plan evita depender de una consola para ejecutar el servicio.

## 2. Plan general

### 2.1. Calendario propuesto

S1 configuró el entorno, S2 abordó autenticación y S3 la consulta semanal. Conservamos su seguimiento original al final. Las fechas S4–S8 son una distribución propuesta desde la revisión del 18 de diciembre. Solo el intervalo de S9 figura expresamente confirmado en el resumen aportado para este tramo. Contrastar las iteraciones con el Project antes de modificar fechas. S4 admite trabajo asíncrono y días sin actividad en Navidad.

| Sprint                              | Ventana                | Objetivo demostrable                                                                                     | Base | Ampliaciones                   |
| ----------------------------------- | ---------------------- | -------------------------------------------------------------------------------------------------------- | ---- | ------------------------------ |
| S4 · Entrada real y bajas           | 18 dic 2026–7 ene 2027 | Entrar en la aplicación, registrar una baja y ver solo las visitas afectadas de la empresa.              | 30 h | —                              |
| S5 · Candidatos y propuesta         | 8–14 ene               | Elegir un candidato disponible y dejar una única propuesta pendiente con reserva válida.                 | 46 h | —                              |
| S6 · Aceptación y agenda manual     | 15–21 ene              | Aceptar desde la cuenta propuesta y comprobar el cambio en coordinación. Después, crear y editar turnos. | 49 h | —                              |
| S7 · Visita y portal familiar       | 22–28 ene              | Registrar un servicio completo y permitir a la familia autorizada consultar el resultado.                | 59 h | 40 h y 6 h opcionales de mapas |
| S8 · Validación y versión candidata | 29 ene–4 feb           | Validar los tres perfiles en ensayo, medir el recorrido y cerrar una versión candidata reproducible.     | 46 h | 60 h                           |
| S9 · Despliegue y defensa           | 5–11 feb 2027          | Entregar la versión comprobada, recuperar la demo en limpio y defender resultados y límites.             | 22 h | —                              |

### 2.2. Dependencias funcionales

El plan anterior dedicaba S6 a asignar y S7 a aceptar. Adelantamos la propuesta a S5 porque comparte los mismos candidatos y comprobaciones. En S6 el primer trabajo es aceptar y validar. Solo tras superar ese recorrido comienza el desarrollo de los Should y Could. S7 une fichaje, tareas y familia mediante dos ejemplos comunes. S8 mide y corrige. S9 queda libre de funcionalidades nuevas.

**Punto de partida por comprobar.** Los informes entregados sitúan #177–#179 y #180 en develop. La última evidencia aportada de [#181](https://github.com/ifonlob/Cuidalia/pull/181) describe una PR pendiente y pruebas mediante un montaje temporal. La plantilla también señala pendientes de #102 y #103. Revisaremos el estado actual al iniciar S4 y descontaremos el trabajo ya resuelto. La mera existencia de una pantalla React aislada no demuestra que se pueda entrar desde la aplicación.

## 3. Rotación y equilibrio de horas

Mantenemos la rotación prevista desde S4. Todos pasan por las cuatro áreas y nadie repite rol en dos sprints consecutivos de este tramo. El rol indica la responsabilidad principal. Cada autor puede completar un recorrido acotado con su vista, servicio y pruebas cuando reduce esperas. QA tiene trabajo ejecutable desde el primer día y otro integrante contrasta las funcionalidades que QA implemente.

| Sprint     | Irene     | Daniel    | Pablo     | Alejandro |
| ---------- | --------- | --------- | --------- | --------- |
| S4         | BD · 7 h  | QA · 7 h  | FE · 8 h  | BE · 8 h  |
| S5         | QA · 11 h | BD · 12 h | BE · 11 h | FE · 12 h |
| S6         | FE · 12 h | BE · 12 h | QA · 12 h | BD · 13 h |
| S7         | BD · 15 h | QA · 15 h | FE · 15 h | BE · 14 h |
| S8         | QA · 11 h | BD · 12 h | BE · 12 h | FE · 11 h |
| S9         | BE · 6 h  | FE · 5 h  | BD · 5 h  | QA · 6 h  |
| Total base | 62 h      | 63 h      | 63 h      | 64 h      |

**FE** mantiene pantallas, rutas y accesibilidad. **BE** mantiene contratos, autorización y reglas. **BD** mantiene consistencia, consultas, datos y migraciones. **QA** mantiene escenarios, pruebas independientes y acta de aceptación. Cada autor prueba su código y prepara la entrega al siguiente responsable.

### 3.1. Capacidad personal si se activan todas las ampliaciones

Las celdas de S7 y S8 muestran horas base más ampliación. El cálculo con mapas carga esas 6 h a Alejandro en S7. Confirmar primero que estas horas caben en la agenda de cada persona, incluso cuando el total de equipo parezca suficiente.

| Persona   | S7        | S8        | Base S4–9 | Con RF-10–17 | Con mapas |
| --------- | --------- | --------- | --------- | ------------ | --------- |
| Irene     | 15 + 8 h  | 11 + 20 h | 62        | 90           | 90        |
| Daniel    | 15 + 8 h  | 12 + 16 h | 63        | 87           | 87        |
| Pablo     | 15 + 12 h | 12 + 12 h | 63        | 87           | 87        |
| Alejandro | 14 + 12 h | 11 + 12 h | 64        | 88           | 94        |

## 4. Estimación del esfuerzo

El plan de referencia suma 367 h. S1–S3 representan 24 + 48 + 43 = 115 h estimadas. Restan 252 h. La cifra anterior de 127 subtareas corresponde al plan previo y no se suma al nuevo backlog. Las tareas incluyen análisis inmediato, pruebas, revisión por pares y evidencia. Los esfuerzos son estimaciones propuestas, todavía sin validar con Toggl.

| Escenario                                                | S4–S9 | Proyecto con S1–S3 | Valor a 35 €/h | Con contingencia económica del 10 % |
| -------------------------------------------------------- | ----: | -----------------: | -------------: | ----------------------------------: |
| Tres perfiles · RF-01–09                                 | 252 h |              367 h |    12.845,00 € |                         14.129,50 € |
| Tres perfiles y RF-10–17 completos en su versión acotada | 352 h |              467 h |    16.345,00 € |                         17.979,50 € |
| Anterior más proveedor de distancias                     | 358 h |              473 h |    16.555,00 € |                         18.210,50 € |

El valor académico no supone un desembolso. No incluye tarifas de proveedores. La contingencia económica no aporta horas disponibles. Hay **14 h de reserva en S8 y 6 h en S9**, ya incluidas en la base. Si no hay defectos se aplican a regresión y recuperación. No gastarlas en ampliaciones.

### 4.1. Decisión de capacidad antes de comprometer extras

1. Cada persona declara franjas reales, resta ausencias y compara con su carga. Si S4 ya consumió horas, restarlas del saldo y anotar qué se entregó.
2. En la revisión de S5 dividir horas reales por estimadas de tareas comparables. Si la relación es 1,2, por ejemplo, 20 h pendientes pasan a estimarse en 24 h. Recalcular por área antes de aceptar más alcance.
3. Tras superar el MVP, adelantar a la segunda mitad de S6 únicamente trabajo extra que quepa en disponibilidad adicional confirmada. RF-13 y pruebas de compatibilidad push pueden arrancar con las propuestas de S5. Preparar con ejemplos las demás extensiones. No imputar dos veces las mismas horas.
4. Si el equipo no dispone de las 100 h extra, elegir paquetes enteros con la tabla de §6. Si solo dispone de 20 h extra, priorizar RF-11 y RF-14. Con 44 h se pueden añadir RF-12 y RF-17. Si faltan horas base, registrar la desviación, mover trabajo entre personas con capacidad o ampliar plazo antes de afirmar que se cubren los tres perfiles.

## 5. Backlog detallado por sprint

Cada código identifica una subtarea propuesta. Los códigos no son números de GitHub. Cada ficha indica desde qué ejemplo empezar, tres pasos ordenados y la evidencia para aceptarla. Las pruebas nuevas siguen TDD. La columna de entrada indica cómo avanzar antes de la integración. Los contratos de ejemplo están en §7. Una función desarrollada con dobles conserva el estado «pendiente de integración» hasta probarla con el sistema real.

<a id="s4"></a>

### Sprint 4 — Entrada real y bajas

#### 1. Identificación y estado de partida

**Ventana propuesta:** 18 dic 2026–7 ene 2027 · **Base:** 30 h · **Ampliación:** 0 h. Estado de planificación pendiente de ratificación.

#### 2. Objetivo y alcance vigentes

Entrar en la aplicación, registrar una baja y ver solo las visitas afectadas de la empresa. **Demostración de salida.** Coordinación entra por la portada, registra B1, filtra V1 y recarga. El cuidador no puede consultar el cuadrante de empresa. No se acepta la demo aislada como prueba de navegación.

#### 3. Revisión desde la última reunión

Comprobar el traspaso de RF-01 y RF-02 y congelar B1. Adjuntar enlaces y horas reales en la reunión.

#### 4. Incidencias, riesgos y decisiones

Si falta #181, trabajar con la interfaz pública de SchedulesPage y pedir la revisión de la PR existente. Si falta login, Daniel completa la entrada y Pablo conserva el montaje. No duplicar el cliente.

#### 5. Retrospectiva breve

¿Qué faltaba para entrar desde la portada y qué contrato evitó esperar? Registrar una acción concreta con responsable y fecha al cierre.

#### 6. Plan del ciclo por integrante

**Orden de integración.** Baja e intervalos → consulta y alta → conexión del filtro. En paralelo, formulario → composición y navegación. Ambas líneas convergen únicamente en el recorrido de aceptación.

##### Irene · BD · 7 h base · revisión de Daniel

**S4-01 · Bajas e intervalos** — RF-03 · Base · 3 h  
_Entrada para empezar._ Ejemplo B1 de la ficha.

1. Definir empresa, cuidador, inicio, fin y autor sin diagnóstico.
2. Validar titular activo de esa empresa e inicio anterior al fin.
3. Crear índice de consulta por empresa, cuidador e inicio y comprobarlo.

**Aceptación.** Se rechazan cruces de empresa y tramos vacíos. Esquema y prueba de índice.

**S4-02 · Consulta de afectados** — RF-03 · Base · 3 h  
_Entrada para empezar._ Visitas de RF-02.

1. Crear bajas y visitas ficticias en dos empresas.
2. Buscar por empresa y cuidador con inicio anterior al fin y fin posterior al inicio.
3. Devolver visitas únicas por ID aunque coincidan dos bajas.

**Aceptación.** MongoDB devuelve V1 una vez y excluye adyacentes y otras empresas.

**S4-03 · Paquete de datos** — RF-03 · Base · 1 h  
_Entrada para empezar._ B1 y repositorio local.

1. Preparar un comando repetible para la base aislada.
2. Ejecutar dos veces y comparar IDs.
3. Documentar limpieza y entregar el ejemplo a Daniel.

**Aceptación.** Dos ejecuciones producen la misma matriz sin tocar datos compartidos.

##### Daniel · QA · 7 h base · revisión de Pablo

**S4-04 · Cierre del traspaso** — RF-01, RF-02 · Base · 2 h  
_Entrada para empezar._ Historial de S2 y S3.

1. Contrastar #102, #103, #152, #158–#160, #164–#168 y #181 con develop.
2. Anotar faltantes con responsable y reproducir login y consultas directas.
3. Preparar matriz de ambos roles y dos empresas.

**Aceptación.** Cada pendiente tiene prueba o incidencia. Revisar #101 y separar CI de pruebas locales.

**S4-05 · Entrada accesible** — RF-01 · Base · 3 h  
_Entrada para empezar._ Manager RF-01 y pantalla aislada.

1. Reutilizar o completar el formulario sin crear otro cliente.
2. Probar credenciales válidas, incorrectas, bloqueo temporal y cierre.
3. Entregar componente con contrato de éxito al montaje de Pablo.

**Aceptación.** Formulario navegable por teclado y error genérico sin credenciales registradas.

**S4-06 · Prueba de aceptación** — RF-01, RF-02, RF-03 · Base · 2 h  
_Entrada para empezar._ B1 y guion HTTP independiente.

1. Preparar casos de borde antes de las PR.
2. Recorrer entrada, cuadrante, baja, recarga y salida en develop.
3. Comprobar empresa B, cuidador y acceso directo denegado.

**Aceptación.** Acta con petición y captura saneadas. Registrar cualquier parte aún aislada.

##### Pablo · FE · 8 h base · revisión de Alejandro

**S4-07 · Entrada y navegación** — RF-01, RF-02 · Base · 3 h  
_Entrada para empezar._ Sesión RF-01 y contrato de página #181.

1. Inventariar rutas existentes y acordar un único punto de montaje.
2. Componer proveedor y página con la misma sesión y formulario sustituible.
3. Proteger por rol, restaurar al recargar y vaciar al salir.

**Aceptación.** Coordinación llega a Cuadrantes desde la portada y el trabajador a su inicio protegido.

**S4-08 · Registrar y filtrar** — RF-03 · Base · 3 h  
_Entrada para empezar._ B1 como respuesta local.

1. Permitir seleccionar cuidador y periodo de baja desde un turno.
2. Convertir fechas de Madrid y mostrar errores y confirmación.
3. Añadir filtro de afectados y navegación al turno por ID.

**Aceptación.** Distingue vacío, carga y error y mantiene el lunes seleccionado.

**S4-09 · Conexión de la pantalla** — RF-01, RF-02, RF-03 · Base · 2 h  
_Entrada para empezar._ Cliente compartido y doble de B1.

1. Conectar formulario de Daniel y consulta real.
2. Descartar respuestas antiguas al cambiar de semana.
3. Probar foco y columna fija en móvil y escritorio.

**Aceptación.** La pantalla funciona sin arnés y al recargar conserva los datos persistidos.

##### Alejandro · BE · 8 h base · revisión de Irene

**S4-10 · Contrato de baja** — RF-03 · Base · 2 h  
_Entrada para empezar._ B1 y DTO RF-02.

1. Contrastar con las reglas de la issue de RF-03.
2. Precisar cuerpo, estados y errores de alta y filtro.
3. Publicar ejemplo de repositorio y HTTP y prueba de contrato.

**Aceptación.** El mismo ejemplo sirve a las cuatro ramas sin importar código ajeno.

**S4-11 · Alta protegida** — RF-03 · Base · 3 h  
_Entrada para empezar._ Repositorio inyectado en pruebas.

1. Aplicar autenticación y rol de coordinación.
2. Validar fechas, empresa derivada y cuidador sin fiarse del navegador.
3. Registrar la baja y tratar duplicados y conflictos sin repetir efectos.

**Aceptación.** Alta válida confirmada y ningún cambio ante 400, 403, 404 o conflicto.

**S4-12 · Listado real** — RF-03 · Base · 3 h  
_Entrada para empezar._ Ejemplo de Irene y servicio de visitas.

1. Añadir opción de afectados conservando la consulta original.
2. Conectar repositorio y proyección mínima.
3. Probar medianoche, empresa y denegaciones sobre la API real.

**Aceptación.** La consulta normal mantiene su contrato y el filtro coincide con B1.

#### 7. Acuerdos y actualización del tablero

- [ ] Enlazar cada tarea seleccionada con la issue y la PR reales. Marcar los extras aceptados y aplazados.
- [ ] Adjuntar la demostración de S4, horas, revisión cruzada y fallos pendientes.
- [ ] Congelar C1 y acordar exclusión de agenda antes de dividir las ramas.

#### 8. Aportación individual

Completar con evidencia personal al cerrar S4. Las cifras reflejan solo la base.

| Responsable | Tareas base         | Horas previstas | Horas reales | PR, prueba y decisión defendida |
| ----------- | ------------------- | --------------- | ------------ | ------------------------------- |
| Irene       | S4-01, S4-02, S4-03 | 7               | Pendiente    | Pendiente                       |
| Daniel      | S4-04, S4-05, S4-06 | 7               | Pendiente    | Pendiente                       |
| Pablo       | S4-07, S4-08, S4-09 | 8               | Pendiente    | Pendiente                       |
| Alejandro   | S4-10, S4-11, S4-12 | 8               | Pendiente    | Pendiente                       |

<a id="s5"></a>

### Sprint 5 — Candidatos y propuesta

#### 1. Identificación y estado de partida

**Ventana propuesta:** 8–14 ene · **Base:** 46 h · **Ampliación:** 0 h. Estado de planificación pendiente de ratificación.

#### 2. Objetivo y alcance vigentes

Elegir un candidato disponible y dejar una única propuesta pendiente con reserva válida. **Demostración de salida.** C1 permite proponer a la persona válida. Una segunda coordinación intenta reservarla a la misma hora y recibe conflicto. La visita queda pendiente hasta que el trabajador acepte.

#### 3. Revisión desde la última reunión

Reproducir la baja de S4 y verificar empresa, cuidador y fechas antes de usar C1. Adjuntar enlaces y horas reales en la reunión.

#### 4. Incidencias, riesgos y decisiones

Si el entorno no admite la estrategia de escritura elegida, parar la asignación y validar en una réplica local de prueba. Un doble solo acredita la respuesta esperada.

#### 5. Retrospectiva breve

¿Qué carrera se habría escapado probando solo desde la interfaz? Registrar una acción concreta con responsable y fecha al cierre.

#### 6. Plan del ciclo por integrante

**Orden de integración.** Reglas y consulta → candidatos reales. Reserva protegida → confirmación real. El componente de lista y los casos concurrentes se preparan antes de integrar.

##### Irene · QA · 11 h base · revisión de Pablo

**S5-01 · Oráculo de elegibilidad** — RF-04 · Base · 3 h  
_Entrada para empezar._ Matriz C1 independiente.

1. Enumerar turno, disponibilidad, baja, conflicto, aptitud y empresa.
2. Calcular resultados a mano y preparar pruebas parametrizadas.
3. Comparar exclusiones con el servicio y guardar divergencias.

**Aceptación.** Solo el candidato elegible queda y la adyacencia se admite.

**S5-02 · Carreras de asignación** — RF-05 · Base · 4 h  
_Entrada para empezar._ Dos solicitudes y datos ficticios.

1. Preparar dos coordinadores y dos visitas que se solapan.
2. Sincronizar envíos contra MongoDB real sin pausas arbitrarias.
3. Inspeccionar visita, agenda e historial tras cada carrera.

**Aceptación.** Una propuesta por visita y ninguna doble reserva del trabajador. Repetición trazable.

**S5-03 · Aceptación de coordinación** — RF-01, RF-04, RF-05 · Base · 4 h  
_Entrada para empezar._ C1 y navegación de S4.

1. Probar ausencia de candidatos y conflicto tras seleccionar.
2. Ensayar hasta propuesta persistida y registrar clics.
3. Comprobar HTTPS, recarga, cookie y salida con dos cuentas.

**Aceptación.** Vídeo o acta y regresión de S4, con fallo de proxy separado de fallo de sesión.

##### Daniel · BD · 12 h base · revisión de Alejandro

**S5-04 · Agenda elegible** — RF-04 · Base · 4 h  
_Entrada para empezar._ Bajas y visitas S4.

1. Representar franjas y requisitos obligatorios acordados.
2. Indexar consultas por empresa y trabajador.
3. Sembrar C1 con turnos contiguos y solapados.

**Aceptación.** Consulta reproducible con dos empresas y cobertura total del intervalo.

**S5-05 · Reserva consistente** — RF-05 · Base · 5 h  
_Entrada para empezar._ Contrato de escritura C1.

1. Diseñar exclusión común por agenda de cuidador y versión de visita.
2. Implementar operación atómica que vuelva a validar y guarde reserva y propuesta.
3. Probar carreras en la misma visita y en visitas distintas.

**Aceptación.** Un perdedor recibe conflicto sin reserva huérfana. Registrar soporte transaccional del entorno.

**S5-06 · Lecturas y liberación** — RF-04, RF-05 · Base · 3 h  
_Entrada para empezar._ Propuestas locales.

1. Proyectar propuesta propia y visible para coordinación.
2. Definir cómo liberar una reserva invalidada y conservar el histórico.
3. Comprobar índices y filtros de empresa con MongoDB.

**Aceptación.** Una propuesta ajena no se recupera y liberar dos veces no afecta otra reserva.

##### Pablo · BE · 11 h base · revisión de Irene

**S5-07 · Servicio de candidatos** — RF-04 · Base · 4 h  
_Entrada para empezar._ Repositorio falso C1.

1. Exigir coordinación y visita afectada propia.
2. Aplicar disponibilidad completa, baja, agenda y requisitos sin puntuar incompatibles.
3. Devolver lista estable con motivos permitidos.

**Aceptación.** Resultados de C1 coinciden con la matriz y una lista vacía responde correctamente.

**S5-08 · Proponer a una persona** — RF-05 · Base · 4 h  
_Entrada para empezar._ Resultado reservado o conflicto.

1. Validar visita y candidato por ID y empresa.
2. Llamar a la operación protegida con versión esperada.
3. Traducir éxito y conflicto al contrato sin confirmar aceptación.

**Aceptación.** Solo coordinación puede proponer. Repetir no crea propuestas adicionales.

**S5-09 · Integrar asignación** — RF-04, RF-05 · Base · 3 h  
_Entrada para empezar._ Casos C1 ya definidos.

1. Conectar operaciones reales y clasificación de errores.
2. Verificar baja sobrevenida, propuesta obsoleta y candidato ajeno.
3. Recargar agenda y comprobar que la reserva excluye otros cruces.

**Aceptación.** HTTP y documento coinciden sin filtrar identidades de otra empresa.

##### Alejandro · FE · 12 h base · revisión de Daniel

**S5-10 · Lista accesible** — RF-04 · Base · 4 h  
_Entrada para empezar._ C1 con resultados y vacío.

1. Abrir candidatos desde el servicio afectado.
2. Mostrar nombres, horario, disponibilidad y selección única con teclado.
3. Gestionar carga, ausencia, error y cancelación al cambiar de visita.

**Aceptación.** No se puede elegir un candidato de una consulta anterior.

**S5-11 · Confirmar propuesta** — RF-05 · Base · 4 h  
_Entrada para empezar._ Respuestas simuladas de propuesta.

1. Mostrar visita y candidato antes del envío único.
2. Deshabilitar doble envío y tratar conflicto refrescando candidatos.
3. Actualizar tarjeta a pendiente sin anunciar aceptación.

**Aceptación.** Pendiente visible tras recarga y recuperación comprensible de un 409.

**S5-12 · Recorrido en pantalla** — RF-04, RF-05 · Base · 4 h  
_Entrada para empezar._ Sesión y cuadrante de S4.

1. Conectar cliente compartido con ambas operaciones.
2. Probar foco, tamaños, errores y recuperación de sesión.
3. Ensayar con Irene la ruta corta y corregir fricción.

**Aceptación.** Desde Cuadrantes se propone sin copiar IDs ni usar herramientas externas.

#### 7. Acuerdos y actualización del tablero

- [ ] Enlazar cada tarea seleccionada con la issue y la PR reales. Marcar los extras aceptados y aplazados.
- [ ] Adjuntar la demostración de S5, horas, revisión cruzada y fallos pendientes.
- [ ] Entregar P1 pendiente, dos sesiones y resultado de escritura para aceptar.

#### 8. Aportación individual

Completar con evidencia personal al cerrar S5. Las cifras reflejan solo la base.

| Responsable | Tareas base         | Horas previstas | Horas reales | PR, prueba y decisión defendida |
| ----------- | ------------------- | --------------- | ------------ | ------------------------------- |
| Irene       | S5-01, S5-02, S5-03 | 11              | Pendiente    | Pendiente                       |
| Daniel      | S5-04, S5-05, S5-06 | 12              | Pendiente    | Pendiente                       |
| Pablo       | S5-07, S5-08, S5-09 | 11              | Pendiente    | Pendiente                       |
| Alejandro   | S5-10, S5-11, S5-12 | 12              | Pendiente    | Pendiente                       |

<a id="s6"></a>

### Sprint 6 — Aceptación y agenda manual

#### 1. Identificación y estado de partida

**Ventana propuesta:** 15–21 ene · **Base:** 49 h · **Ampliación:** 0 h. Estado de planificación pendiente de ratificación.

#### 2. Objetivo y alcance vigentes

Aceptar desde la cuenta propuesta y comprobar el cambio en coordinación. Después, crear y editar turnos. **Demostración de salida.** P1 atraviesa RF-01–05 en la aplicación normal. Registrar esta aceptación antes de iniciar RF-06. Después crear T1, editar horario y confirmar el cambio en ambas agendas.

#### 3. Revisión desde la última reunión

Recargar la propuesta de S5 y verificar reserva y titular original. Adjuntar enlaces y horas reales en la reunión.

#### 4. Incidencias, riesgos y decisiones

Si la aceptación falla, los cuatro priorizan corregir RF-05 y su regresión. Pasar RF-06 pendiente al principio de S7 y retirar primero horas opcionales.

#### 5. Retrospectiva breve

¿Qué parte de la aceptación costó más de lo previsto y cuántas horas quedan para S7? Registrar una acción concreta con responsable y fecha al cierre.

#### 6. Plan del ciclo por integrante

**Orden de integración.** Primera ventana para la aceptación, revisión y prueba de Pablo. Segunda ventana para alta y edición. Mantener separadas las pruebas de cada hito.

##### Irene · FE · 12 h base · revisión de Alejandro

**S6-01 · Bandeja de trabajador** — RF-05 · Base · 4 h  
_Entrada para empezar._ Propuesta P1.

1. Enlazar inicio protegido con propuestas propias y agenda.
2. Mostrar detalle mínimo, aceptar una vez y resolver conflicto.
3. Refrescar agenda de trabajador y estado de coordinación al volver.

**Aceptación.** Ambas vistas concuerdan después de recargar y un tercero no accede.

**S6-02 · Alta y edición de turno** — RF-06 · Base · 5 h  
_Entrada para empezar._ Contrato T1 tras validar MVP.

1. Abrir formulario accesible con opciones de empresa y horas de Madrid.
2. Añadir persona, cuidador, horario y tareas previstas con marcas de visibilidad.
3. Validar fechas ambiguas y conservar campos ante error.

**Aceptación.** Crear y modificar cambia la semana correcta y un conflicto no sobrescribe datos.

**S6-03 · Conexión con cuadrante** — RF-06 · Base · 3 h  
_Entrada para empezar._ T1 y cliente RF-01.

1. Cablear selectores y guardado evitando doble envío.
2. Invalidar consulta anterior y recargar periodo correcto.
3. Probar edición concurrente y turno nocturno.

**Aceptación.** Sin datos ficticios en pantalla y sin duplicados al reintentar.

##### Daniel · BE · 12 h base · revisión de Irene

**S6-04 · Aceptar propuesta** — RF-05 · Base · 4 h  
_Entrada para empezar._ P1 con lectura y escritura simuladas.

1. Restringir listado y detalle al trabajador propuesto.
2. Revalidar estado, agenda y titular antes de aceptar.
3. Exponer confirmación a coordinación y traducir errores.

**Aceptación.** 403 por rol, 404 por propuesta ajena y 409 por transición incompatible.

**S6-05 · Crear y editar manualmente** — RF-06 · Base · 5 h  
_Entrada para empezar._ T1 tras validar MVP.

1. Exponer selectores de empresa con campos mínimos.
2. Validar horas, referencias, tareas y conflictos en alta y edición.
3. Exigir versión y bloquear cambios de visitas comprometidas.

**Aceptación.** Alta y edición confirmadas y cambios prohibidos sin mutaciones.

**S6-06 · Verificación de escrituras** — RF-05, RF-06 · Base · 3 h  
_Entrada para empezar._ Repositorios de aceptación y edición.

1. Conectar primero aceptación y validarla antes de RF-06.
2. Después integrar edición y probar ausencia sobrevenida.
3. Comprobar que una edición no invalida una aceptación ya confirmada.

**Aceptación.** Casos HTTP reales separados para aceptar y editar.

##### Pablo · QA · 12 h base · revisión de Daniel

**S6-07 · Puerta del MVP** — RF-05 · Base · 4 h  
_Entrada para empezar._ Datos S5 y P1.

1. Preparar dos sesiones de navegador.
2. Recorrer baja, elección, propuesta, aceptación y lectura de coordinación.
3. Repetir con usuario ajeno y con doble clic.

**Aceptación.** Acta de RF-01–05 desde acceso normal antes de activar la ampliación.

**S6-08 · Validación de agenda** — RF-06 · Base · 4 h  
_Entrada para empezar._ T1 y casos de calendario.

1. Definir pruebas de mes, año, hueco de marzo y hora repetida de octubre.
2. Probar ediciones obsoletas y empresa B.
3. Verificar guardado y consulta semanal tras recarga.

**Aceptación.** Ningún turno desaparece o cambia de día por la zona del navegador.

**S6-09 · Ensayo de despliegue** — RF-01, RF-05, RF-06 · Base · 4 h  
_Entrada para empezar._ Versión integrada disponible.

1. Levantar entorno de ensayo con origen único y configuración privada.
2. Probar enlaces directos, renovación y salida HTTPS.
3. Registrar problemas y repetir el recorrido principal.

**Aceptación.** URL de ensayo o bloqueo con reproducción, responsable y fecha de resolución.

##### Alejandro · BD · 13 h base · revisión de Pablo

**S6-10 · Confirmación atómica** — RF-05 · Base · 4 h  
_Entrada para empezar._ P1 sobre reserva de S5.

1. Comprobar versión y trabajador propuesto.
2. Convertir reserva en asignación manteniendo anterior titular en histórico.
3. Probar segunda aceptación, baja concurrente y lectura tras reinicio.

**Aceptación.** Un único titular vigente y una única aceptación registrada.

**S6-11 · Agenda editable** — RF-06 · Base · 5 h  
_Entrada para empezar._ T1 tras la puerta del MVP.

1. Añadir referencias a tareas previstas y versión.
2. Usar la misma exclusión de agenda en alta y edición.
3. Validar titularidad de referencias y cambio simultáneo de hora.

**Aceptación.** Dos escrituras incompatibles no consiguen ambas guardar.

**S6-12 · Preparar visita ejecutable** — RF-06, RF-07 · Base · 4 h  
_Entrada para empezar._ Turnos creados con RF-06.

1. Sembrar turnos normales, nocturnos y sustituidos de dos empresas.
2. Proyectar agenda propia sin notas internas.
3. Publicar IDs ficticios y resultado para V2.

**Aceptación.** Tras cambiar titular la agenda antigua pierde acceso y la nueva contiene la visita.

#### 7. Acuerdos y actualización del tablero

- [ ] Enlazar cada tarea seleccionada con la issue y la PR reales. Marcar los extras aceptados y aplazados.
- [ ] Adjuntar la demostración de S6, horas, revisión cruzada y fallos pendientes.
- [ ] Entregar V2, F1 y cuentas sintéticas. Ratificar capacidad individual de ampliaciones.

#### 8. Aportación individual

Completar con evidencia personal al cerrar S6. Las cifras reflejan solo la base.

| Responsable | Tareas base         | Horas previstas | Horas reales | PR, prueba y decisión defendida |
| ----------- | ------------------- | --------------- | ------------ | ------------------------------- |
| Irene       | S6-01, S6-02, S6-03 | 12              | Pendiente    | Pendiente                       |
| Daniel      | S6-04, S6-05, S6-06 | 12              | Pendiente    | Pendiente                       |
| Pablo       | S6-07, S6-08, S6-09 | 12              | Pendiente    | Pendiente                       |
| Alejandro   | S6-10, S6-11, S6-12 | 13              | Pendiente    | Pendiente                       |

<a id="s7"></a>

### Sprint 7 — Visita y portal familiar

#### 1. Identificación y estado de partida

**Ventana propuesta:** 22–28 ene · **Base:** 59 h · **Ampliación:** 40 h, más 6 h si se aprueban mapas. Estado de planificación pendiente de ratificación.

#### 2. Objetivo y alcance vigentes

Registrar un servicio completo y permitir a la familia autorizada consultar el resultado. **Demostración de salida.** Un coordinador crea y sustituye una visita. El sustituto entra, marca y sale. El familiar ve solo el resultado compartible de V2. Tras retirar F1, una consulta nueva falla y se limpia la vista.

#### 3. Revisión desde la última reunión

Comprobar el MVP aceptado, el turno editable y las tareas previstas. Adjuntar enlaces y horas reales en la reunión.

#### 4. Incidencias, riesgos y decisiones

Si falta el vínculo o el resumen expone notas, bloquear el portal y dedicar primero el tiempo adicional a RF-09. No sustituir la autorización por ocultar botones.

#### 5. Retrospectiva breve

¿Qué campos se eliminaron del resumen y cómo se asegura la coordinación entre módulos? Registrar una acción concreta con responsable y fecha al cierre.

#### 6. Plan del ciclo por integrante

**Orden de integración.** Fijar V2 y F1. Acordar campos en Visit antes de editar. Integrar entrada y checklist, después cierre y lectura del resumen. Vínculos y portal avanzan en paralelo con una visita ya cerrada.

##### Irene · BD · 15 h base · revisión de Daniel

**S7-01 · Cuenta y vínculo familiar** — RF-09 · Base · 5 h  
_Entrada para empezar._ F1 con dos hogares de empresa A.

1. Ampliar el rol en modelo, validadores y pruebas sin abrir permisos de coordinación.
2. Crear vínculo explícito familiar-persona con empresa, vigencia y revocación.
3. Sembrar cuentas ficticias con y sin vínculo.

**Aceptación.** El familiar puede iniciar sesión pero no listar visitas internas.

**S7-02 · Administrar acceso familiar** — RF-09 · Base · 6 h  
_Entrada para empezar._ F1 y cuentas preexistentes.

1. Crear operaciones de alta y revocación solo para coordinación de la empresa.
2. Añadir selector y confirmación de vínculo en pantalla.
3. Verificar baja inmediata con la misma sesión familiar.

**Aceptación.** No se puede asociar una persona ajena ni conservar acceso tras revocación.

**S7-03 · Consulta de resúmenes** — RF-09 · Base · 4 h  
_Entrada para empezar._ Ejemplo cerrado V2 y F1.

1. Resolver vínculos vigentes en cada lectura.
2. Proyectar únicamente fecha, estado y tareas compartibles de visitas cerradas.
3. Probar acceso individual y listado con dos familias.

**Aceptación.** Sin notas ni campos internos en JSON. Un ID ajeno y uno inexistente son indistinguibles.

**S7-13 · Grado de ayuda por actividad** — RF-14 · Ampliación · 4 h  
_Entrada para empezar._ V2 con actividad marcada como elegible.

1. Acordar opciones autónoma, ayuda parcial, ayuda total y sin registrar.
2. Guardar la opción con la tarea bajo las mismas reglas de titular y estado.
3. Probar valores inválidos y distinguir ausencia de registro.

**Aceptación.** La API conserva el grado sin convertirlo en una evaluación clínica.

**S7-14 · Participación en la visita** — RF-14 · Ampliación · 4 h  
_Entrada para empezar._ Doble de tarea con ayuda.

1. Crear control opcional accesible junto a la actividad.
2. Recargar y comprobar la selección y la revisión interna.
3. Verificar exclusión del resumen familiar predeterminado.

**Aceptación.** Trabajador registra, coordinación consulta y el dato privado no sale del ámbito autorizado.

##### Daniel · QA · 15 h base · revisión de Alejandro

**S7-04 · Portal familiar** — RF-09 · Base · 5 h  
_Entrada para empezar._ Doble de F1 con lista y detalle.

1. Crear inicio por rol y rutas protegidas con cliente existente.
2. Mostrar persona vinculada, última visita y resumen de tareas con lenguaje claro.
3. Gestionar vacío, carga, error y salida.

**Aceptación.** Un familiar puede leer desde móvil sin acceder a Cuadrantes.

**S7-05 · API familiar y aislamiento** — RF-09 · Base · 5 h  
_Entrada para empezar._ Proyección simulada de Irene.

1. Conectar endpoints de listado y detalle con autorización por vínculo.
2. Probar hogar incorrecto de la misma empresa, empresa B y revocación.
3. Limpiar datos al salir o cambiar sesión y al recibir denegación.

**Aceptación.** La respuesta real contiene solo los campos de F1 y cambiar de cuenta limpia la pantalla.

**S7-06 · Aceptación independiente del recorrido** — RF-07, RF-08, RF-09 · Base · 5 h  
_Entrada para empezar._ V2 y F1.

1. Preparar guion con tres navegadores y datos propios.
2. Ejecutar alta, sustitución, ejecución, lectura familiar y retirada de acceso.
3. Revisar las PR de fichaje y checklist y pedir a Alejandro la prueba independiente del portal.

**Aceptación.** Acta con trazas por perfil y regresión de RF-01–06.

**S7-15 · Aviso operativo a coordinación** — RF-16 · Ampliación · 4 h  
_Entrada para empezar._ V2 y coordinador ficticio.

1. Definir aviso mínimo con visita, hora y autor.
2. Proteger creación por trabajador asignado y recepción por empresa.
3. Probar duplicados y caída de red.

**Aceptación.** Solo se muestra enviado con confirmación y solo coordinación de la empresa lo recibe.

**S7-16 · Acceso a ayuda** — RF-16 · Ampliación · 4 h  
_Entrada para empezar._ Respuesta de aviso simulado.

1. Añadir acceso visible con explicación y teléfono configurado de prueba.
2. Separar apertura voluntaria del marcador y aviso interno.
3. Probar sin conexión y revisar recepción en bandeja sin llamar a servicios reales.

**Aceptación.** No simula seguimiento ni atención garantizada y muestra claramente un envío fallido.

##### Pablo · FE · 15 h base · revisión de Alejandro

**S7-07 · Checklist operativo** — RF-08 · Base · 5 h  
_Entrada para empezar._ Tareas T1 y visita V2 en curso.

1. Crear componente móvil con tareas previstas y estado guardado.
2. Marcar realizada o pendiente con motivo interno y distinguir cambios sin guardar.
3. Confirmar al abandonar con cambios pendientes.

**Aceptación.** Tras recarga solo se muestran resultados confirmados.

**S7-08 · Guardar tareas e incidencias** — RF-08 · Base · 5 h  
_Entrada para empezar._ Ejemplo de visita en curso.

1. Implementar escritura por ID de tarea, titular, estado y versión.
2. Guardar incidencia operativa interna con estado y acceso de coordinación.
3. Rechazar tarea inventada, visita cerrada y edición ajena.

**Aceptación.** Persistencia probada con MongoDB sin duplicar registros y sin exposición familiar.

**S7-09 · Cierre y revisión de incidencias** — RF-08, RF-09 · Base · 5 h  
_Entrada para empezar._ V2 con resultados mixtos.

1. Conectar checklist y revisión de incidencias por coordinación.
2. Permitir resolver una incidencia y conservar rastro.
3. Comprobar pendientes explícitas y selección de tareas compartibles al cerrar.

**Aceptación.** Coordinación ve la incidencia y el familiar solo recibe los resultados autorizados.

**S7-17 · Continuidad de la visita** — RF-11 · Ampliación · 6 h  
_Entrada para empezar._ Dos visitas consecutivas y una incidencia.

1. Obtener última visita cerrada anterior de la misma persona y empresa.
2. Combinar pendientes, incidencias abiertas y rutina autorizada con referencia de origen.
3. Restringir la consulta al profesional actual y probar ausencia de histórico.

**Aceptación.** No se mezclan hogares ni se inventan resúmenes o diagnósticos.

**S7-18 · Relevo en pantalla** — RF-11 · Ampliación · 6 h  
_Entrada para empezar._ Respuesta de continuidad local.

1. Permitir mantener una rutina mínima desde coordinación.
2. Mostrar al trabajador el contexto antes de entrar y distinguir sus fuentes.
3. Resolver la incidencia, recargar y verificar su retirada.

**Aceptación.** El siguiente profesional ve pendientes y rutina y el anterior pierde acceso al dejar de estar asignado.

##### Alejandro · BE · 14 h base · revisión de Irene

**S7-10 · Fichaje con hora del servidor** — RF-07 · Base · 5 h  
_Entrada para empezar._ Visita asignada de V2.

1. Implementar entrada y salida por titular con tiempo del servidor.
2. Impedir doble entrada, salida sin entrada y cierre con resultados sin revisar.
3. Guardar finalización y resumen autorizado con la misma confirmación.

**Aceptación.** Dos solicitudes concurrentes producen una única entrada o salida persistida.

**S7-11 · Mi jornada** — RF-07 · Base · 5 h  
_Entrada para empezar._ Doble de V2 con estados.

1. Montar agenda desde el inicio de trabajador.
2. Ofrecer entrada, checklist de Pablo y confirmación de salida.
3. Ante respuesta perdida releer antes de permitir repetir.

**Aceptación.** Trabajador completa una visita desde el móvil y ve la hora confirmada.

**S7-12 · Cierre y contraprueba del portal** — RF-07, RF-09 · Base · 4 h  
_Entrada para empezar._ V2 cerrada y vínculos F1.

1. Comprobar que coordinación ve horas y estado sin cambiar de herramienta.
2. Verificar portal de Daniel con la sesión abierta al retirar el vínculo.
3. Intentar consultar desde otro hogar y después de logout.

**Aceptación.** Lectura familiar bloqueada tras revocar y sin filtración de notas en red o pantalla.

**S7-19 · Compatibilidad explicable** — RF-13 · Ampliación · 6 h  
_Entrada para empezar._ C1 y experiencia previa ficticia.

1. Partir solo de elegibles y acordar dos criterios comprobables.
2. Calcular coincidencia de preferencias y continuidad con pesos visibles y desempate estable.
3. Probar perfiles incompletos y un candidato incompatible con puntuación alta.

**Aceptación.** La lista explica cada resultado y jamás readmite excluidos.

**S7-20 · Comparador de candidatos** — RF-13 · Ampliación · 6 h  
_Entrada para empezar._ Dos candidatos elegibles.

1. Mostrar factores y datos ausentes junto a sus nombres.
2. Permitir elegir a cualquiera de los válidos.
3. Comprobar que asignar vuelve a validar y que la comparación funciona sin mapas.

**Aceptación.** Decisión manual trazable y sin presentar una estimación como tiempo de viaje real.

**S7-21 · Distancias opcionales** — RF-13 · Mapas · 6 h  
_Entrada para empezar._ Comparador y coordenadas ficticias.

1. Verificar condiciones, cuota y claves de servidor del proveedor aprobado.
2. Consultar matriz para elegibles, indicando fuente y unidad.
3. Probar caída y mostrar distancia en línea recta claramente rotulada o dato no disponible.

**Aceptación.** La selección sigue operativa sin proveedor y no se envían domicilios reales.

#### 7. Acuerdos y actualización del tablero

- [ ] Enlazar cada tarea seleccionada con la issue y la PR reales. Marcar los extras aceptados y aplazados.
- [ ] Adjuntar la demostración de S7, horas, revisión cruzada y fallos pendientes.
- [ ] Fijar cinco escenarios, dispositivos, navegadores y versión de ensayo.

#### 8. Aportación individual

Completar con evidencia personal al cerrar S7. Las cifras reflejan solo la base.

| Responsable | Tareas base         | Horas previstas | Horas reales | PR, prueba y decisión defendida |
| ----------- | ------------------- | --------------- | ------------ | ------------------------------- |
| Irene       | S7-01, S7-02, S7-03 | 15              | Pendiente    | Pendiente                       |
| Daniel      | S7-04, S7-05, S7-06 | 15              | Pendiente    | Pendiente                       |
| Pablo       | S7-07, S7-08, S7-09 | 15              | Pendiente    | Pendiente                       |
| Alejandro   | S7-10, S7-11, S7-12 | 14              | Pendiente    | Pendiente                       |

<a id="s8"></a>

### Sprint 8 — Validación y versión candidata

#### 1. Identificación y estado de partida

**Ventana propuesta:** 29 ene–4 feb · **Base:** 46 h · **Ampliación:** 60 h. Estado de planificación pendiente de ratificación.

#### 2. Objetivo y alcance vigentes

Validar los tres perfiles en ensayo, medir el recorrido y cerrar una versión candidata reproducible. **Demostración de salida.** Repetir la historia sin intermediarios, adjuntar las cinco mediciones y la matriz de permisos. Toda ampliación habilitada tiene prueba real y alternativa ante fallos. Congelar el SHA.

#### 3. Revisión desde la última reunión

Restaurar una visita completa y verificar que el familiar recibe solo la proyección aprobada. Adjuntar enlaces y horas reales en la reunión.

#### 4. Incidencias, riesgos y decisiones

Si la capacidad no alcanza, retirar de la entrega los módulos sin validar. Conservar la medición, las pruebas cruzadas y la reserva.

#### 5. Retrospectiva breve

¿Qué cambió a raíz de las cinco observaciones y qué sigue sin evidencia? Registrar una acción concreta con responsable y fecha al cierre.

#### 6. Plan del ciclo por integrante

**Orden de integración.** Congelar la base al inicio. Probar primero el recorrido sin extensiones. Recibir opcionales solo hasta mitad de la disponibilidad de S8, repetir la regresión y reservar el último tramo para correcciones.

##### Irene · QA · 11 h base · revisión de Pablo

**S8-01 · Medición de usabilidad** — RF-01, RF-05 · Base · 4 h  
_Entrada para empezar._ Cinco escenarios y protocolo #108.

1. Ratificar contador de clics y acciones.
2. Observar cinco ejecuciones por rol y anotar tiempos y ayudas.
3. Clasificar fricciones y repetir las que fallen conservando originales.

**Aceptación.** Hoja de resultados anonimizada y conclusión por objetivo.

**S8-02 · Prueba de los tres perfiles** — RF-07, RF-08, RF-09 · Base · 4 h  
_Entrada para empezar._ V2 y F1 desde la entrada normal.

1. Ejecutar dos empresas, dos hogares y cambio de sesión.
2. Comprobar acceso directo, renovación, recarga y retirada de vínculo.
3. Registrar defectos con severidad y dueño.

**Aceptación.** Evidencia independiente de la demostración y matriz negativa completa.

**S8-03 · Reserva de corrección y aceptación** — RF-01, RF-09 · Base · 3 h  
_Entrada para empezar._ Incidencias de la candidata.

1. Priorizar pérdida de datos o accesos indebidos.
2. Reproducir y verificar la corrección de otro autor.
3. Actualizar matriz y congelar alcance.

**Aceptación.** Sin críticos abiertos o decisión explícita de bloqueo.

**S8-13 · Solicitudes familiares** — RF-15 · Ampliación · 8 h  
_Entrada para empezar._ F1 y dos empresas.

1. Crear petición vinculada a hogar con asunto y texto limitado.
2. Habilitar bandeja de coordinación y transiciones abierta, en revisión y resuelta.
3. Probar permisos, revocación y conflicto de actualización.

**Aceptación.** Una familia solo sigue sus propias peticiones y coordinación puede resolverlas.

**S8-14 · Conversación interna** — RF-15 · Ampliación · 7 h  
_Entrada para empezar._ Hilo ficticio de una visita.

1. Restringir conversación a coordinación y trabajador autorizado.
2. Persistir mensajes de texto con autor del servidor, orden y paginación.
3. Montar hilo con actualización manual y probar reasignación y texto malicioso.

**Aceptación.** Los mensajes sobreviven a recarga y no aparecen en el portal familiar.

**S8-15 · Seguimiento y aceptación** — RF-15 · Ampliación · 5 h  
_Entrada para empezar._ Estados y mensajes del ejemplo.

1. Conectar formularios y respuestas con estados accesibles.
2. Comprobar error, reintento sin duplicación y retirada de permisos.
3. Pedir a Pablo la contraprueba entre hogares.

**Aceptación.** Solicitud resuelta visible para su autor y conversación operativa separada.

##### Daniel · BD · 12 h base · revisión de Alejandro

**S8-04 · Consistencia y recuperación** — RF-05, RF-06 · Base · 4 h  
_Entrada para empezar._ Base aislada con agenda compartida.

1. Repetir carreras de reserva, edición y baja.
2. Verificar índices e historial tras reinicio.
3. Probar recuperación desde copia ficticia a una base distinta.

**Aceptación.** Resultados antes y después coinciden en titular y estado.

**S8-05 · Preparar escenarios de defensa** — RF-07, RF-08, RF-09 · Base · 4 h  
_Entrada para empezar._ Seeds de las cuatro cuentas y dos empresas.

1. Crear comando idempotente para elegir fecha demo sin editar código.
2. Preparar semana vacía, nocturno, homónimos y falta de vínculo.
3. Repetir en entorno limpio.

**Aceptación.** Guion reproducible con fechas e identidades visibles sin secretos.

**S8-06 · Reserva de datos y migración** — RF-07, RF-09 · Base · 4 h  
_Entrada para empezar._ Incidencias e índices.

1. Corregir inconsistencias reproducibles o reforzar regresiones.
2. Ensayar actualización desde la base anterior con copia.
3. Verificar retroceso y documentar tiempos.

**Aceptación.** Migración y restauración probadas sin tocar datos de terceros.

**S8-16 · Prueba de viabilidad push** — RF-10 · Ampliación · 4 h  
_Entrada para empezar._ Entorno HTTPS y dispositivos objetivo.

1. Probar soporte y permisos con una suscripción ficticia.
2. Comprobar recepción con aplicación en segundo plano y retirada.
3. Decidir si continuar e identificar navegadores probados.

**Aceptación.** Si falla, conservar bandeja interna y devolver 12 h sin marcar RF-10 cumplido.

**S8-17 · Suscripciones y envío** — RF-10 · Ampliación · 6 h  
_Entrada para empezar._ Suscripción y evento de propuesta ficticios.

1. Vincular suscripción al usuario y dispositivo y proteger claves.
2. Emitir mensaje genérico solo tras confirmación de propuesta.
3. Retirar suscripciones caducadas y probar que un fallo no impide asignar.

**Aceptación.** Sin datos del domicilio en pantalla bloqueada y sin pérdida de la propuesta.

**S8-18 · Preferencias y recepción** — RF-10 · Ampliación · 6 h  
_Entrada para empezar._ Dispositivo admitido.

1. Solicitar permiso por acción explícita y permitir desactivar.
2. Abrir bandeja autenticada desde el aviso.
3. Probar rechazo, logout, cambio de cuenta y entrega real en segundo plano.

**Aceptación.** Evidencia en dispositivo compatible y funcionamiento completo sin permiso.

##### Pablo · BE · 12 h base · revisión de Irene

**S8-07 · Permisos de toda la API** — RF-01, RF-09 · Base · 4 h  
_Entrada para empezar._ Inventario de rutas por perfil.

1. Comprobar autenticación, rol, empresa, titular y vínculo en cada ruta.
2. Ensayar IDs ajenos, cuerpos alterados y sesiones revocadas.
3. Sanear errores y revisar registros.

**Aceptación.** Matriz por endpoint sin datos personales ni secretos en errores.

**S8-08 · Entorno HTTPS de entrega** — RF-01, RF-05, RF-07 · Base · 4 h  
_Entrada para empezar._ Versión con las tres áreas.

1. Verificar proxy, origen, cookies y límites en entorno de ensayo.
2. Forzar indisponibilidad controlada y comprobar recuperación.
3. Probar recarga y caducidad de acceso sin cambiar la política JWT.

**Aceptación.** Acta de HTTPS y renovación real o limitación identificada con plan de prueba.

**S8-09 · Reserva de servidor** — RF-01, RF-05, RF-09 · Base · 4 h  
_Entrada para empezar._ Fallos priorizados de S8.

1. Añadir prueba que reproduzca el defecto de mayor impacto.
2. Corregir en la capa responsable y repetir suites.
3. Revisar módulos opcionales habilitados y sus permisos.

**Aceptación.** Versión candidata con API estable y resultados vinculados.

**S8-19 · Regla de repetición** — RF-12 · Ampliación · 6 h  
_Entrada para empezar._ Tres visitas ficticias con la misma tarea pendiente.

1. Configurar umbral y ventana por empresa con validación.
2. Agrupar por persona y tarea estable sobre visitas distintas cerradas.
3. Probar debajo, justo en el límite y fuera de ventana.

**Aceptación.** Cada señal incluye regla y registros justificativos sin diagnóstico.

**S8-20 · Revisión de patrones** — RF-12 · Ampliación · 6 h  
_Entrada para empezar._ Alerta de ejemplo y datos sin patrón.

1. Crear panel de coordinación con edición de regla y enlace a fuentes autorizadas.
2. Comprobar retirada al modificar umbral o corregir datos.
3. Validar aislamiento y estado sin resultados.

**Aceptación.** La persona coordinadora explica el aviso con sus registros y decide qué hacer.

##### Alejandro · FE · 11 h base · revisión de Daniel

**S8-10 · Accesibilidad y responsive** — RF-01, RF-02, RF-09 · Base · 4 h  
_Entrada para empezar._ Tres perfiles en la app.

1. Recorrer con teclado inicio, cuadrante, agenda y resumen.
2. Comprobar foco, anuncios, contraste y zoom en tres anchos.
3. Registrar y corregir barreras de lectura.

**Aceptación.** Capturas y recorrido completo sin ratón ni desplazamiento lateral de página.

**S8-11 · Recorrido en móvil** — RF-05, RF-07, RF-08 · Base · 4 h  
_Entrada para empezar._ Resultados de observación y datos V2.

1. Comprobar acciones repetidas y fallos de red.
2. Reducir pasos sin saltar confirmaciones de riesgo.
3. Validar mensajes, retorno y reanudación.

**Aceptación.** El estado mostrado coincide con servidor tras recarga o reintento.

**S8-12 · Reserva de interfaz** — RF-01, RF-09 · Base · 3 h  
_Entrada para empezar._ Incidencias de los tres perfiles.

1. Resolver regresiones prioritarias con prueba previa.
2. Ejecutar build y comprobar rutas directas en la candidata.
3. Retirar controles incompletos de la navegación.

**Aceptación.** Ninguna ruta publicada queda vacía o depende de un arnés.

**S8-21 · Agregación mensual** — RF-17 · Ampliación · 6 h  
_Entrada para empezar._ Fichaje que cambia de mes y dos propuestas.

1. Recortar horas confirmadas al mes de Madrid y sumar tiempo real.
2. Contar sustituciones aceptadas una vez según fecha de aceptación y separar fichajes incompletos.
3. Comparar con cálculo manual incluyendo cambio horario.

**Aceptación.** Totales reproducibles por trabajador sin datos de otra empresa.

**S8-22 · Informe y exportación** — RF-17 · Ampliación · 6 h  
_Entrada para empezar._ Totales mensuales conocidos.

1. Crear selector mensual y vista solo de coordinación.
2. Exportar CSV con encabezados, escape de fórmulas y datos mínimos.
3. Comparar filas con pantalla y probar permisos y mes vacío.

**Aceptación.** CSV legible y coherente con la consulta sin incluir facturación.

#### 7. Acuerdos y actualización del tablero

- [ ] Enlazar cada tarea seleccionada con la issue y la PR reales. Marcar los extras aceptados y aplazados.
- [ ] Adjuntar la demostración de S8, horas, revisión cruzada y fallos pendientes.
- [ ] Entregar candidata, lista de incidencias, copia restaurable y decisión por cada Could.

#### 8. Aportación individual

Completar con evidencia personal al cerrar S8. Las cifras reflejan solo la base.

| Responsable | Tareas base         | Horas previstas | Horas reales | PR, prueba y decisión defendida |
| ----------- | ------------------- | --------------- | ------------ | ------------------------------- |
| Irene       | S8-01, S8-02, S8-03 | 11              | Pendiente    | Pendiente                       |
| Daniel      | S8-04, S8-05, S8-06 | 12              | Pendiente    | Pendiente                       |
| Pablo       | S8-07, S8-08, S8-09 | 12              | Pendiente    | Pendiente                       |
| Alejandro   | S8-10, S8-11, S8-12 | 11              | Pendiente    | Pendiente                       |

<a id="s9"></a>

### Sprint 9 — Despliegue y defensa

#### 1. Identificación y estado de partida

**Ventana propuesta:** 5–11 feb 2027 · **Base:** 22 h · **Ampliación:** 0 h. Estado de planificación pendiente de ratificación.

#### 2. Objetivo y alcance vigentes

Entregar la versión comprobada, recuperar la demo en limpio y defender resultados y límites. **Demostración de salida.** Otra persona reproduce la demo desde el manual. Verificar el SHA desplegado, el aislamiento de hogares, la restauración, el informe de horas y las limitaciones sin recurrir al entorno de desarrollo.

#### 3. Revisión desde la última reunión

Identificar SHA, defectos, mediciones y módulos realmente admitidos en S8. Adjuntar enlaces y horas reales en la reunión.

#### 4. Incidencias, riesgos y decisiones

Si el hosting deja de responder, usar la alternativa local para la exposición y declarar pendiente el despliegue. Una fuga entre empresas o familias impide aceptar la versión.

#### 5. Retrospectiva breve

¿Qué puede reproducir otra persona y qué promesas deben retirarse de la memoria? Registrar una acción concreta con responsable y fecha al cierre.

#### 6. Plan del ciclo por integrante

**Orden de integración.** Probar restauración y compilación antes de publicar. Desplegar la versión aprobada, verificarla y ensayar. Cada cambio posterior exige repetir las pruebas afectadas y anotar el nuevo SHA.

##### Irene · BE · 6 h base · revisión de Alejandro

**S9-01 · Despliegue de la candidata** — RF-01, RF-09 · Base · 2 h  
_Entrada para empezar._ SHA aprobado de S8.

1. Revisar variables privadas y origen.
2. Publicar según permiso del equipo y comprobar salud, acceso y lectura familiar.
3. Registrar SHA y hora de despliegue.

**Aceptación.** Versión identificable y comprobación HTTPS sin secretos.

**S9-02 · Reversión y operación** — RF-01, RF-05 · Base · 2 h  
_Entrada para empezar._ Versión anterior y copia verificada.

1. Ensayar reversión en ensayo.
2. Verificar compatibilidad de datos y sesiones.
3. Dejar instrucciones de arranque y recuperación.

**Aceptación.** Otro integrante puede recuperar la demo con el manual.

**S9-03 · Reserva final del servidor** — RF-01, RF-09 · Base · 2 h  
_Entrada para empezar._ Parte de incidencias.

1. Reproducir bloqueantes y corregir solo con regresión.
2. Volver a validar la candidata si cambia el SHA.
3. Explicar autorización en defensa.

**Aceptación.** Misma versión en acta y servidor o entrega detenida.

##### Daniel · FE · 5 h base · revisión de Irene

**S9-04 · Cliente definitivo** — RF-01, RF-09 · Base · 2 h  
_Entrada para empezar._ URL y configuración de ensayo.

1. Construir cliente desde instalación limpia.
2. Probar enlaces directos, recarga y salida por perfil.
3. Verificar ausencia de llamadas locales en producción.

**Aceptación.** Tres inicios funcionales desde navegador limpio.

**S9-05 · Manual y demostración** — RF-02, RF-07, RF-09 · Base · 2 h  
_Entrada para empezar._ Datos ficticios de defensa.

1. Preparar capturas y pasos de cada perfil.
2. Ensayar recorrido normal y alternativa local.
3. Señalar límites reales de la versión.

**Aceptación.** Manual permite repetir la demo sin abrir DevTools.

**S9-06 · Reserva de interfaz** — RF-01, RF-09 · Base · 1 h  
_Entrada para empezar._ Versión publicada.

1. Corregir únicamente barreras de acceso verificadas o repetir recorrido móvil.
2. Comprobar build final.
3. Archivar evidencia.

**Aceptación.** Sin regresión visual crítica y con versión anotada.

##### Pablo · BD · 5 h base · revisión de Daniel

**S9-07 · Datos definitivos de demostración** — RF-06, RF-09 · Base · 2 h  
_Entrada para empezar._ Script idempotente S8.

1. Comprobar destino aislado e índices.
2. Preparar dos empresas, vínculos y semana de demostración.
3. Verificar reinicio desde cero.

**Aceptación.** Datos ficticios reproducibles y bases de pruebas separadas.

**S9-08 · Entrega documental y privacidad** — RF-01, RF-09 · Base · 2 h  
_Entrada para empezar._ Mapa de colecciones y matriz de acceso.

1. Actualizar diccionario y flujos de datos.
2. Revisar finalidad, minimización, conservación, accesibilidad y licencias con la rúbrica.
3. Conciliar README, wiki y configuraciones de ejemplo.

**Aceptación.** Documentación acorde con datos reales de la demo y limitaciones declaradas.

**S9-09 · Reserva de recuperación** — RF-05, RF-09 · Base · 1 h  
_Entrada para empezar._ Copia y registro de incidencias.

1. Repetir restauración si hay cambios.
2. Verificar resumen y reservas.
3. Confirmar retirada de bases temporales propias.

**Aceptación.** Recuento final e instrucciones de limpieza.

##### Alejandro · QA · 6 h base · revisión de Pablo

**S9-10 · Validación del despliegue** — RF-01, RF-05, RF-09 · Base · 2 h  
_Entrada para empezar._ Candidata identificada.

1. Repetir recorrido de tres perfiles en destino.
2. Probar cuenta ajena y fallo de vínculo.
3. Anotar versión, entorno y resultado de cada ampliación publicada.

**Aceptación.** Acta reproducible sin fallos de autorización o pérdida de datos.

**S9-11 · Cierre académico** — RF-01, RF-09 · Base · 2 h  
_Entrada para empezar._ Issues, PR, Toggl y mediciones.

1. Conciliar horas previstas y reales por persona.
2. Enlazar decisiones, incidencias y retrospectivas.
3. Coordinar ensayo con una explicación técnica por integrante.

**Aceptación.** Tablero coherente y memoria con evidencias trazables.

**S9-12 · Reserva y decisión de entrega** — RF-01, RF-09 · Base · 2 h  
_Entrada para empezar._ Acta y candidatas corregidas.

1. Repetir pruebas afectadas por cualquier parche.
2. Registrar visto bueno de otra persona y riesgos abiertos.
3. Proponer etiqueta de versión si se cumplen los criterios.

**Aceptación.** Decisión motivada de entregar o bloquear sin cerrar requisitos pendientes.

#### 7. Acuerdos y actualización del tablero

- [ ] Enlazar cada tarea seleccionada con la issue y la PR reales. Marcar los extras aceptados y aplazados.
- [ ] Adjuntar la demostración de S9, horas, revisión cruzada y fallos pendientes.
- [ ] Archivar evidencias y backlog residual. No programar implícitamente un décimo sprint.

#### 8. Aportación individual

Completar con evidencia personal al cerrar S9. Las cifras reflejan solo la base.

| Responsable | Tareas base         | Horas previstas | Horas reales | PR, prueba y decisión defendida |
| ----------- | ------------------- | --------------- | ------------ | ------------------------------- |
| Irene       | S9-01, S9-02, S9-03 | 6               | Pendiente    | Pendiente                       |
| Daniel      | S9-04, S9-05, S9-06 | 5               | Pendiente    | Pendiente                       |
| Pablo       | S9-07, S9-08, S9-09 | 5               | Pendiente    | Pendiente                       |
| Alejandro   | S9-10, S9-11, S9-12 | 6               | Pendiente    | Pendiente                       |

## 6. Cobertura MoSCoW

La columna de referencia identifica dónde se acepta el requisito o qué se deja fuera. Las descripciones se conservan de la propuesta del equipo. Las pruebas transversales pueden cubrir varios requisitos a la vez.

| ID    | Prioridad original | Acción requerida                                                                                                                                             | Referencia                                  |
| ----- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------- |
| RF-01 | **Must**           | Autenticar a cada usuario y mostrar las opciones permitidas según su rol.                                                                                    | S4 · S4-04–09 y regresión S8                |
| RF-02 | **Must**           | Consultar los turnos programados en una vista de cuadrantes.                                                                                                 | S4 · S4-04, 06–09 y #181                    |
| RF-03 | **Must**           | Filtrar los turnos para identificar los servicios afectados por una baja.                                                                                    | S4 · S4-01–03, 06, 08–12                    |
| RF-04 | **Must**           | Mostrar candidatos a sustitución y descartar a quienes no estén disponibles o tengan un conflicto horario.                                                   | S5 · S5-01, 04, 07, 10                      |
| RF-05 | **Must**           | Asignar un candidato a la visita afectada y permitir que ese trabajador acepte la sustitución desde su interfaz.                                             | S5 propuesta y S6-01, 04, 07, 10 aceptación |
| RF-06 | **Should**         | Crear y modificar manualmente los datos básicos de un turno desde la interfaz de coordinación.                                                               | S6 · T1 después de validar el MVP           |
| RF-07 | **Should**         | Registrar la entrada y salida del trabajador en un servicio asignado.                                                                                        | S7 · S7-10–12                               |
| RF-08 | **Should**         | Marcar como completadas las tareas previstas para una visita y guardar el resultado.                                                                         | S7 · S7-07–09                               |
| RF-09 | **Should**         | Mostrar al familiar autorizado un resumen de las tareas registradas en el servicio.                                                                          | S7 · S7-01–06 y 12                          |
| RF-10 | **Could**          | Enviar notificaciones push de cambios relevantes, si se confirma su viabilidad técnica en los dispositivos objetivo.                                         | S8-16, S8-17, S8-18                         |
| RF-11 | **Could**          | Generar un resumen contextual de la visita anterior con tareas pendientes, incidencias abiertas y rutinas relevantes para el siguiente profesional.          | S7-17, S7-18                                |
| RF-12 | **Could**          | Señalar patrones repetidos mediante reglas configurables y mostrar los registros que justifican cada aviso.                                                  | S8-19, S8-20                                |
| RF-13 | **Could**          | Comparar candidatos según criterios explicables de compatibilidad y, si resulta viable, calcular distancias o tiempos de desplazamiento con una API externa. | S7-19, S7-20, S7-21                         |
| RF-14 | **Could**          | Registrar el grado de ayuda prestada en determinadas actividades cotidianas para reflejar la participación de la persona atendida.                           | S7-13, S7-14                                |
| RF-15 | **Could**          | Incorporar herramientas complementarias de comunicación, como chat interno y solicitudes familiares, con seguimiento de su estado.                           | S8-13, S8-14, S8-15                         |
| RF-16 | **Could**          | Añadir un botón SOS informativo que facilite avisar a coordinación y acceder a los teléfonos de emergencia, sin sustituir los servicios de emergencia.       | S7-15, S7-16                                |
| RF-17 | **Could**          | Generar un informe mensual de horas registradas y sustituciones, con opción de exportación para revisión administrativa.                                     | S8-21, S8-22                                |
| RF-18 | **Won't**          | Generar automáticamente cuadrantes mensuales mediante inteligencia artificial o un algoritmo complejo de planificación.                                      | Excluido de esta entrega                    |
| RF-19 | **Won't**          | Gestionar pagos, cobros bancarios o facturación económica dentro de la aplicación.                                                                           | Excluido de esta entrega                    |
| RF-20 | **Won't**          | Integrarse con historiales clínicos de la sanidad pública ni incorporar videollamadas.                                                                       | Excluido de esta entrega                    |

### 6.1. Orden recomendado de activación

Confirmar las horas del paquete completo antes de iniciarlo. La prioridad de valor y el orden en que se pueden empezar las pruebas independientes son distintos.

| Orden | Requisito                  | Responsable | Horas extra | Acumuladas | Condición real para cerrar                                    |
| ----- | -------------------------- | ----------- | ----------- | ---------- | ------------------------------------------------------------- |
| 1     | RF-11 · Continuidad        | Pablo       | 12          | 12         | Dos visitas sucesivas, tareas e incidencias reales            |
| 2     | RF-14 · Autonomía          | Irene       | 8           | 20         | Tarea guardada y grado visible tras recarga                   |
| 3     | RF-12 · Patrones           | Pablo       | 12          | 32         | Historial de tareas, umbral y registros explicables           |
| 4     | RF-17 · Horas y CSV        | Alejandro   | 12          | 44         | Fichajes reales comparables con un cálculo manual             |
| 5     | RF-13 · Compatibilidad     | Alejandro   | 12          | 56         | Candidatos de S5 con exclusiones verificadas                  |
| 6     | RF-16 · SOS informativo    | Daniel      | 8           | 64         | Recepción interna y acceso al marcador sin llamada automática |
| 7     | RF-15 · Solicitudes y chat | Irene       | 20          | 84         | Vínculo vigente y trabajadores autorizados                    |
| 8     | RF-10 · Push               | Daniel      | 16          | 100        | HTTPS, permiso, dispositivos y recepción real                 |
| 9     | RF-13 · Proveedor opcional | Alejandro   | 6           | 106        | Proveedor, cuota y alternativa comprobados                    |

### 6.2. Calendario nivelado si se aprueban las 100 h

**Este es el reparto recomendado para intentar RF-01–17.** Las fichas de §5 se agrupan por sprint de aceptación. Esta tabla reparte la ejecución anticipada de esas mismas horas. Sustituye la concentración de extras de §3.1 y no se suma a ella. Los valores entre paréntesis indican horas totales de esa persona, base incluida.

| Integrante | S6 tras validar el MVP                                    | S7                                                    | S8 hasta mitad de ciclo                           | Total de extras |
| ---------- | --------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------- | --------------: |
| Irene      | RF-14 controles y persistencia con V2 de prueba, 8 h (20) | RF-15 solicitudes y primera parte del hilo, 12 h (27) | RF-15 hilo, integración y permisos, 8 h (19)      |              28 |
| Daniel     | RF-10 viabilidad y comienzo de suscripciones, 8 h (20)    | RF-16 completo y RF-10 envío, 12 h (27)               | RF-10 recepción y retirada, 4 h (16)              |              24 |
| Pablo      | RF-11 consulta y prototipo del relevo, 8 h (20)           | RF-11 integración y RF-12 reglas, 10 h (25)           | RF-12 panel y pruebas, 6 h (18)                   |              24 |
| Alejandro  | RF-13 cálculo y comparador, 8 h (21)                      | RF-13 integración y RF-17 agregación, 10 h (24)       | RF-17 vista, exportación y comprobación, 6 h (17) |              24 |
| **Equipo** | **32 extra · 81 h**                                       | **44 extra · 103 h**                                  | **24 extra · 70 h**                               |         **100** |

Para RF-14 reservar dentro de S7-07 y S7-09 la comprobación conjunta del control con el checklist real. Las 8 h adelantadas de Irene dejan su aceptación pendiente. Si se habilitan mapas, añadir 6 h en S7 a Alejandro (30 h personales y 109 h de equipo). S4, S5 y S9 mantienen 30, 46 y 22 h. Un retraso de la puerta del MVP reduce la capacidad de anticipación. No desplazar horas de ampliación al sprint de defensa.

## 7. Contratos y dependencias

**Puntos de encuentro del equipo.** Las flechas indican el orden de comprobación sobre la misma versión. Cada rama se puede iniciar con las entradas de su ficha.

| Sprint | Primer trabajo de Irene / Daniel / Pablo / Alejandro | Comprobación conjunta                                                                       |
| ------ | ---------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| S4     | 01 / 04 / 07 / 10                                    | Datos 02 y API 12 → montaje 09 → aceptación 06                                              |
| S5     | 01 / 04 / 07 / 10                                    | Reserva 05 y API 09 → pantalla 12 → carreras 02 y recorrido 03                              |
| S6     | 01 / 04 / 07 / 10                                    | Aceptación BD 10 → API 04 → bandeja 01 → prueba 07. Solo entonces activar T1.               |
| S7     | 01 / 04 / 07 / 10                                    | Probar V2 y F1 por separado → unir API 05, checklist 09 y agenda 11 → contrapruebas 06 y 12 |
| S8     | 01 / 04 / 07 / 10                                    | Mediciones y regresión → corregir → repetir sobre SHA candidato                             |
| S9     | 02 / 04 / 07 / 11                                    | Verificar copia y build → publicar 01 → prueba 10 → decisión 12                             |

En S6-06 comprobar la aceptación inmediatamente tras S6-04 y completar la parte de edición después de S6-05. Las conexiones que indica el CSV son de cierre, no un requisito para empezar una prueba. En S9-04 se comprueba la compilación en ensayo antes de publicar y se repite contra la URL final.

### 7.1. Ejemplos compartidos que permiten comenzar en paralelo

Son acuerdos propuestos para las nuevas funciones. En el arranque comparar con las issues y contratos ya vigentes. Mantener el contrato existente si resuelve el caso. Las horas de preparación se incluyen en las primeras subtareas. Adjuntar en la misma issue un ejemplo de entrada, uno de éxito, uno de rechazo y el efecto persistido esperado. No esperar a que el backend esté desplegado.

| Ficha   | Datos de prueba independientes                                                                                                                                                  | Resultado previo conocido                                                                                  | Responsable de mantenerla |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------- |
| B1 · S4 | Empresa A, cuidador C1, baja 14 enero de 2027 de 09:00 a 12:00 Madrid. V1 08:30–09:30, V2a 08:00–09:00, V3 12:00–13:00. Copia en B.                                             | Solo V1 de A. Una segunda baja solapada no duplica el ID.                                                  | Alejandro con Irene       |
| C1 · S5 | Visita de 10 a 11. A libre y apto, B ocupado a las 10:30, C de baja, D solo disponible hasta las 10:45, E de otra empresa, F sin requisito. A termina su turno previo a las 10. | Solo A elegible. Al reservarlo, otro turno de 10:30–11:30 no puede elegirlo.                               | Pablo con Daniel          |
| P1 · S6 | Propuesta pendiente para A, otra cuenta de trabajador y dos solicitudes con la misma versión.                                                                                   | A acepta una vez. Otra cuenta no puede leer por ID. Una propuesta obsoleta no reasigna.                    | Daniel con Alejandro      |
| T1 · S6 | Persona y cuidador de A, turno viernes 23:00–sábado 01:00, dos tareas con ID estable y distinta visibilidad.                                                                    | Un turno, dos segmentos. Editar una vez actualiza ambos. Rechazar versión antigua.                         | Irene con Alejandro       |
| V2 · S7 | Visita aceptada, entrada 10:00 y salida 11:10, tarea compartible realizada, otra interna pendiente con incidencia.                                                              | 70 min efectivos. Solo una salida confirmada. La incidencia queda en coordinación.                         | Alejandro con Pablo       |
| F1 · S7 | Dos hogares de A y uno de B. Cuenta familiar vinculada solo al primero de A.                                                                                                    | La familia ve fecha, cierre y tarea compartida. Retirar vínculo deniega incluso con sesión todavía válida. | Irene con Daniel          |

### 7.2. Fronteras de implementación

| Área                 | Acuerdo mínimo propuesto                                                                                                                                       | Cómo terminar el trabajo local sin esperar                                                                      |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Acceso y consulta    | Reutilizar la sesión única de RF-01, el cliente compartido, GET /api/visits, periodo UTC y caregiver.id de RF-02. Mantener lista vacía, errores y cancelación. | Componente con cliente inyectado y misma firma. Verificar luego en la entrada normal.                           |
| Baja y afectados     | Alta con cuidador, inicio y fin. Listado con filtro opcional solo si el contrato lo admite. El servidor obtiene empresa del usuario.                           | BD prueba B1 con MongoDB, BE con repositorio inyectado, FE con respuesta de B1 y QA con cálculo independiente.  |
| Candidatos y reserva | Consulta por visita. Proponer con candidato y versión. Respuesta con ID de propuesta, estado y versión. Una persona destinataria por propuesta.                | El listado y la confirmación consumen ejemplos distintos. La carrera se verifica después con escrituras reales. |
| Trabajador           | Listar propuestas propias, aceptar y leer agenda propia. Una aceptación no cambia la identidad de la visita.                                                   | Trabajar con P1 precargada. No depender de repetir manualmente la propuesta para cada prueba.                   |
| Agenda               | Crear y editar con persona, cuidador, intervalo, versión y catálogo mínimo de tareas. Una fecha límite exclusiva evita duplicar medianoches.                   | Usar T1 y selectores con datos del mismo ámbito. Verificar después los dos lados de una edición.                |
| Ejecución            | Entrada, resultados por tarea, incidencia y salida. La versión persistida gobierna los cambios concurrentes.                                                   | V2 puede prepararse en asignada, en curso y cerrada. Cada módulo usa el estado que necesita.                    |
| Familia              | Vincular y revocar desde coordinación. Resumen por persona y visita cerrada, con proyección positiva de campos.                                                | Montar portal con F1 y probar denegaciones directas incluso antes de completar fichaje.                         |

### 7.3. Reglas que evitan errores al integrar

- **Tiempo.** Guardar instantes UTC. Mostrar Europe/Madrid. Usar intervalos [inicio, fin) y solapamiento cuando inicio A < fin B y fin A > inicio B. Recortar por medianoches reales, conservar el ID y no sumar dos fichajes por cruzar de día.
- **Agenda.** Mantener separada la propuesta de la visita. Mientras está pendiente se reserva al candidato, sin retirarle al titular sus otras visitas. Aceptar actualiza titular, reserva e histórico de forma consistente. Al invalidar una propuesta, liberar la reserva y permitir reproponer. Probar este camino también en la UI de coordinación. No introducir difusión masiva.
- **Concurrencia.** Una versión por visita por sí sola no protege dos visitas diferentes del mismo trabajador. Todas las escrituras relevantes, incluidas bajas sobrevenidas y edición manual, deben compartir un punto de exclusión por agenda y volver a validar. Si se usan varios documentos, probar transacción con contención sobre la agenda compartida y entorno compatible. Registrar qué ocurre si la baja afecta a un servicio en curso y remitirlo a revisión manual sin borrar horas.
- **Autorización.** En rutas protegidas, comprobar sesión, rol, empresa y relación con el recurso. Mantener 401 para sesión no válida, 403 para rol prohibido, 404 por ID ajeno y 409 por conflicto sobre recurso autorizado. Permitir al familiar únicamente rutas expresamente aprobadas, incluidas las de sesión necesarias. Auditar toda condición que antes asumía dos roles.
- **Resumen familiar.** Incluir fecha, estado de servicio y etiquetas y resultados expresamente compartibles. Excluir notas, direcciones innecesarias, datos de otras familias, motivos de baja, conversaciones internas, incidencias y campos de auditoría. Comprobar vínculo en cada lectura. Limpiar vistas al cambiar identidad, cerrar sesión, recibir denegación o volver a primer plano tras perder el permiso. Revocar impide nuevas lecturas, no elimina lo que ya se leyó.
- **Archivos compartidos.** FE integra rutas globales y BE registra routers. BD conserva la propiedad del esquema común y QA del conjunto de escenarios. En S7 Alejandro concentra el cambio compartido de Visit con los campos que acuerde Pablo, e Irene controla User y el vínculo. Publicar estos cambios pequeños primero. El resto trabaja en módulos separados, sin editar simultáneamente los puntos de montaje.

## 8. Aceptación y usabilidad

### 8.1. Recorrido de aceptación con datos ficticios

Cada prueba se ejecuta en la versión identificada de develop y se repite sobre la candidata desplegada cuando afecte a navegador, sesión o permisos. Guardar resultado esperado, observado, persona, fecha, entorno, SHA y evidencia. Una ejecución con datos simulados no sustituye la correspondiente prueba de integración.

| Paso | Operación                                                                | Resultado que se debe observar                                                                     | Responsable de verificar |
| ---- | ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- | ------------------------ |
| 1    | Entrar como coordinación desde URL inicial y recargar                    | Abre la semana correcta sin repetir login. Ninguna visita de empresa B.                            | Daniel S4                |
| 2    | Registrar B1 y activar filtro                                            | V1 figura una sola vez. Cambiar semana no deja resultados antiguos.                                | Daniel S4                |
| 3    | Comparar elegibles y proponer                                            | Solo A válido en C1. Al competir por la reserva queda una única propuesta.                         | Irene S5                 |
| 4    | Acceder como otro trabajador y luego como el destinatario                | El primero no accede por ID. El segundo acepta y coordinación ve el nuevo titular tras recargar.   | Pablo S6                 |
| 5    | Crear y editar T1 y repetir el recorrido sobre el turno creado           | Horario, versión y tareas persisten. No se asigna a un trabajador ocupado.                         | Pablo S6                 |
| 6    | Entrar como sustituto, iniciar y actualizar checklist                    | Solo el titular puede fichar. Una segunda entrada no crea otro registro.                           | Daniel S7                |
| 7    | Probar cierre incompleto, revisar tareas y terminar                      | Se conserva el resultado real y la hora del servidor. Una segunda salida no duplica el tiempo.     | Daniel S7                |
| 8    | Consultar desde coordinación y familiar vinculado                        | Coordinación ve el parte. Familia solo recibe la proyección aprobada de la visita cerrada.         | Alejandro S7             |
| 9    | Alternar familia, empresa, usuario y vínculo revocado                    | Sin acceso por URL manipulada, respuesta antigua, caché de la cuenta anterior ni consulta directa. | Alejandro S7 e Irene S8  |
| 10   | Interrumpir API y recuperar, renovar sesión, hacer logout y volver atrás | No se confunde fallo de infraestructura con sesión caducada. No se reutiliza el acceso revocado.   | Pablo S8                 |
| 11   | Activar cada ampliación seleccionada por separado y en conjunto          | Se cumple su evidencia de §5, no amplía permisos y su indisponibilidad no bloquea la base.         | Revisor de la ficha      |
| 12   | Recuperar en limpio y repetir en la versión entregada                    | El recorrido funciona con el manual y las mismas condiciones que constan en la memoria.            | Alejandro S9             |

### 8.2. Protocolo de medición

Mantener [#108](https://github.com/ifonlob/Cuidalia/issues/108) y el objetivo OE-01. Ratificar el inicio exacto del cronómetro antes de medir. Usar login listo como referencia documental para coordinación y la confirmación de asignación como final. Registrar por separado la aceptación del trabajador desde el inicio acordado hasta la confirmación. Contar también acciones principales, distinguiéndolas de clics físicos. Guardar intentos fallidos y observaciones de personas ajenas al diseño cuando sea posible.

| Indicador                   | Criterio de aceptación                                                                                                                                       |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Coordinación                | En los mismos 4 de 5 escenarios o más, máximo 3 minutos y 7 clics.                                                                                           |
| Acciones principales        | Máximo 6 según #108. Documentar la definición y medir aparte.                                                                                                |
| Trabajador                  | Menos de 60 segundos en al menos 4 de 5 intentos.                                                                                                            |
| Familia, comprobación nueva | Localiza la última visita y distingue tarea realizada de pendiente sin ver información privada. Registrar dudas y ayudas sin inventar una métrica histórica. |
| Pantallas                   | Revisar escritorio 1440×900, tablet 768×1024 y móvil 390×844, foco, teclado, lectura, estados y desplazamiento contenido.                                    |

Preparar cinco casos con solución válida. Medir aparte los negativos, como ausencia total de candidatos, para no penalizar un rechazo correcto.

| Caso                          | Tiempo coordinación | Clics | Acciones | Segundos trabajador | Ayudas, éxito y evidencia |
| ----------------------------- | ------------------- | ----- | -------- | ------------------- | ------------------------- |
| Baja y único candidato        | —                   | —     | —        | —                   | —                         |
| Varios candidatos aptos       | —                   | —     | —        | —                   | —                         |
| Visita nocturna               | —                   | —     | —        | —                   | —                         |
| Cambio de semana              | —                   | —     | —        | —                   | —                         |
| Candidato con turno adyacente | —                   | —     | —        | —                   | —                         |

## 9. Gestión del sprint

### Antes del inicio — Sprint Planning

1. Confirmar calendario y horas individuales. Revisar la entrega anterior y cerrar o reasignar pendientes con evidencia.
2. Leer el contrato mínimo y ratificar los ejemplos de §7 antes de repartir el trabajo. Si existe un contrato publicado, enlazarlo evitando otra copia.
3. Elegir las fichas que caben. Crear primero las cuatro tareas que pueden comenzar sin depender de una PR del mismo ciclo.

### Durante el sprint — Seguimiento

- **Primer 20 % del tiempo disponible.** Cada persona debe poder ejecutar una prueba propia, incluso con una interfaz simulada. QA prepara los casos negativos antes de ver la implementación.
- **Al 50 %.** Integrar una operación real pequeña por flujo. Probar desde el navegador en cuanto estén el montaje y la primera ruta. En S6 comprobar RF-05 antes de activar la segunda parte. En S8 cerrar la entrada de extras.
- **Al 80 %.** Detener ampliaciones. Completar conexión, contrapruebas, revisión humana y documentación. En S8 preservar al menos las 14 h de reserva y en S9 las 6 h asignadas.
- Si una tarea está bloqueada, dejar en el Project qué falta, quién lo puede resolver, prueba red y siguiente actividad independiente. Si tras una franja de trabajo no hay respuesta, usar el ejemplo común y pedir revisión al suplente. Nunca marcar como integrada una llamada que solo pasó con un doble.

### Al finalizar — Sprint Review y Retrospective

Demostrar el objetivo desde la aplicación, registrar incidencias y horas reales y actualizar los ocho apartados del sprint. Cada integrante explica una decisión, una prueba y una limitación. Registrar una acción de mejora con fecha y responsable para el siguiente ciclo.

## 10. Preparación y finalización

### Definition of Ready

- [ ] Issue, requisito, responsable, revisor, horas y prioridad identificados.
- [ ] Entrada de ejemplo y criterios de éxito, rechazo y permisos visibles.
- [ ] Archivos compartidos y operación de integración identificados.
- [ ] Entorno y datos de prueba disponibles o ejemplo independiente preparado.
- [ ] Alcance adicional aprobado con capacidad real y puerta del MVP superada cuando proceda.

### Definition of Done

- [ ] Cada cambio de comportamiento tiene prueba previa y regresión. Las extracciones se verifican sin recrear artificialmente un fallo.
- [ ] Pruebas dirigidas y suites afectadas, lint, build del cliente y comprobación del diff registrados con comandos y resultados. Anotar omisiones y fallos de preparación.
- [ ] MongoDB aislado para datos y concurrencia. Navegador real para rutas, teclado, cookies y comportamiento responsive. Sin arnés temporal en la demostración final.
- [ ] Autenticación, rol, empresa, titular y vínculo probados según proceda. No quedan datos sensibles en repositorio, capturas ni trazas.
- [ ] PR hacia develop revisada por otra persona e integrada. Validar también la combinación en develop.
- [ ] Contratos, decisiones, manual, horas y Project actualizados. La persona responsable puede explicar el resultado y sus límites.

## 11. GitHub Projects y seguimiento

El CSV adjunto contiene una fila por ficha. Las seis últimas columnas desglosan las horas de ejecución del calendario nivelado, con mapas como fila separada. Sumar esas columnas o la estimación de la ficha, nunca ambas. La columna de conexiones enlaza entregas a comprobar antes del cierre, sin impedir comenzar en paralelo. Las dependencias entre ciclos se indican en §5 y §7. Es una hoja de preparación, no ejecuta cambios en GitHub. Buscar primero coincidencias en las issues y el Project. Mantener los enlaces históricos de RF-01–05 y vincular cada ampliación a su requisito. Si existe una issue equivalente, añadir los pasos en lugar de duplicarla. Las reservas se convierten en defectos concretos solo si aparecen.

1. Preparar título con código y acción, responsable, revisor, sprint de aceptación, horas, categoría y evidencia. Documentar inicios anticipados de §6.2 como trabajo parcial, sin duplicar la estimación.
2. Una rama por issue desde develop actualizado. Aplicar las reglas de AGENTS.md y el método del equipo. No editar archivos ajenos ni crear worktrees. Registrar el plan aprobado y commits progresivos en inglés por responsabilidad.
3. Incluir en cada PR alcance, issue, decisiones, comandos, resultados efectivos, capturas saneadas y limitaciones. El revisor reproduce al menos un éxito y un rechazo. Si es coautor, sustituirlo por otra persona independiente.
4. Usar estados equivalentes a pendiente, en curso, revisión, integrada y verificada. Si el tablero solo tiene tres estados, registrar los matices en una checklist. Verificar el cierre de cada issue al fusionar, sin cerrar automáticamente la historia padre.
5. Vincular Toggl y las trazas de OpenCode/Langfuse cuando proceda. Indicar quién implementó, quién revisó y qué quedó sin comprobar. Nunca registrar credenciales ni datos de personas reales.

**Ejemplo de arranque de S4.** Irene toma S4-01, Daniel S4-04, Pablo S4-07 y Alejandro S4-10. Cada uno comienza con el ejemplo B1 o las pruebas heredadas. El primer encuentro sirve para revisar el ejemplo y las interfaces del formulario, sin esperar una rama completa.

## 12. Riesgos y cambios

| Señal                                           | Responsable de activar la respuesta | Medida                                                                                                   |
| ----------------------------------------------- | ----------------------------------- | -------------------------------------------------------------------------------------------------------- |
| No se puede entrar desde la portada             | Pablo S4                            | Resolver composición y login antes de declarar aceptada la consulta.                                     |
| Navidad o carga superior a la declarada         | QA de cada ciclo                    | Ajustar estimación con horas reales y reducir extras en paquetes completos.                              |
| Solapamiento aceptado en dos escrituras         | Daniel S5 y Alejandro S6            | Bloquear asignación hasta tener prueba de carrera real con agenda compartida.                            |
| Baja posterior a propuesta o visita empezada    | Pablo S5 y Daniel S6                | Invalidar reserva pendiente incompatible. Escalar visitas en curso a coordinación conservando registros. |
| Rol familiar alcanza API interna o datos ajenos | Irene y Daniel S7                   | Bloquear publicación, revisar permisos en servidor y repetir con dos hogares y dos empresas.             |
| Fallo de push, mapas o cuotas                   | Autor de la ampliación              | Mantener bandeja y elección manual. Anotar limitación y excluir función incompleta.                      |
| Sin comprobaciones automáticas                  | QA del sprint                       | Revisar #101 y adjuntar ejecución local reproducible mientras falte CI.                                  |
| Diferencia entre ensayo y despliegue            | Irene S9                            | Revisar origen, proxy y variables con versión identificada y preparar reversión.                         |
| Bloqueo crítico a la entrega                    | Alejandro S9                        | No aprobar una versión que pierda datos, permita acceso indebido o interrumpa el recorrido comprometido. |

**Cierre de alcance.** Se puede declarar completado el 100 % del alcance comprometido cuando todos sus criterios y recorridos estén verificados. El informe separará Must aceptados sobre 5, Should sobre 4 y Could sobre 8, enumerando los pendientes aunque no se hayan comprometido. RF-18, RF-19 y RF-20 permanecen excluidos. La demo evaluada con datos ficticios no acredita por sí sola aptitud para desplegar un servicio asistencial real.

**Fuentes y control de cambios.** Hemos usado las copias facilitadas de la planificación y seguimiento y de la propuesta grupal, especialmente su §2.1, más el estado de trabajo aportado. Las estimaciones por ficha, las ventanas S4–S8 y los ejemplos nuevos son propuestas para ratificar. No se ha consultado en directo el Project ni actualizado el repositorio. Al aceptar el cambio, conciliar presupuesto, propuesta, decisiones y tablero manteniendo los registros históricos.

<a id="historial"></a>

## 13. Seguimiento histórico de S1–S3

> Se conserva el texto de seguimiento entregado como registro del corte anterior, incluidas sus fechas, pendientes y previsiones de S4. Para ejecutar S4–S9 prevalecen las secciones anteriores cuando el equipo apruebe esta revisión.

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
