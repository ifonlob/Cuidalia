# CUIDALIA — instrucciones del estudio

Estas reglas se aplican al repositorio completo. La issue aceptada y las decisiones registradas en `docs/DECISIONES.md` prevalecen sobre cualquier suposición del agente. Si los documentos se contradicen, no elijas silenciosamente: señala la contradicción y pide una decisión.

## 1. Producto y alcance

CUIDALIA es una plataforma web para ayudar a empresas de servicios de ayuda a domicilio (SAD) a coordinar turnos, bajas y sustituciones.

### MVP obligatorio

El MVP se limita al recorrido completo de sustitución:

1. Un coordinador inicia sesión.
2. Consulta los turnos programados.
3. Localiza los servicios afectados por una baja.
4. Consulta candidatos y descarta a quienes no están disponibles o tienen un conflicto horario registrado.
5. El coordinador selecciona directamente a un candidato válido y asigna la sustitución.
6. El trabajador consulta la sustitución pendiente y la acepta.
7. El sistema actualiza el estado y coordinación puede comprobarlo.

Los únicos requisitos funcionales Must del MVP son RF-01 a RF-05, definidos en `docs/propuesta/02-viabilidad-tecnica.md` y resumidos en `docs/BACKLOG_SPRINTS_2-9.md`.

**Fuera del MVP:** portal familiar, fichaje, checklist de tareas, notificaciones push, chat, solicitudes familiares, botón SOS, mapas/rutas, ranking ponderado de compatibilidad, detección de patrones, CUIDALIA Continuidad, CUIDALIA Autonomía, informes, facturación, videollamadas e integración con historiales clínicos. No amplíes el alcance sin una decisión explícita del equipo.

La asignación es manual por parte de coordinación. No envíes una propuesta a varios trabajadores ni implementes un sistema de «el primero que acepta se queda el turno».

## 2. Stack y estado del repositorio

- Runtime común: **Node.js 24**. No cambies la versión sin acuerdo del equipo.
- `client/`: React + Vite + Tailwind CSS. El proxy `/api` apunta a `http://127.0.0.1:3000`.
- `server/`: Node.js + Express + Mongoose.
- Base de datos: MongoDB. El servidor obtiene `MONGODB_URI` desde `server/.env`; `PORT` usa `3000` por defecto. Vite usa `5173`.
- `client/` y `server/` son proyectos npm independientes: cada uno debe tener su propio `package.json` y `package-lock.json`. No inventes scripts de raíz.
- Código JavaScript con módulos ES (`import` / `export`). No introduzcas TypeScript, monorepo, Docker, Redis ni nuevas herramientas sin aprobación.

El snapshot inicial contiene documentación y carpetas `client/` y `server/`, pero no debe asumirse que ya existen todos los paquetes, scripts o módulos de la arquitectura final. Comprueba el estado real antes de proponer cambios.

## 3. Arquitectura

### Backend

Mantén la lógica separada por responsabilidad dentro de `server/src/`:

- `routes/`: definición de endpoints y asociación con controladores.
- `controllers/`: coordinación de petición/respuesta HTTP.
- `models/`: esquemas y modelos Mongoose.
- `middlewares/`: autenticación, autorización, validación y errores.
- `config/`: conexión a MongoDB y configuración.
- `app.js`: crea y configura Express sin abrir el puerto.
- `server.js`: conecta a MongoDB y, solo después, inicia el servidor.

No mezcles consultas Mongoose, reglas de negocio y respuestas HTTP en una única ruta. Usa middleware centralizado de errores. Una ruta inexistente responde `404` en JSON. Si falta `MONGODB_URI` o la conexión falla al arrancar, termina el proceso con un mensaje claro.

`GET /api/health` debe comprobar la conexión real a MongoDB: `200 { "status": "ok", "db": "up" }` cuando responde y `503 { "status": "error", "db": "down" }` cuando no está disponible.

### Frontend

Mantén los componentes, páginas, servicios HTTP y lógica de cada funcionalidad separados. Usa React Router para navegación y Axios (o el cliente HTTP ya aprobado) para centralizar las peticiones a la API. La protección de rutas en React mejora la experiencia, pero nunca sustituye a la autorización del servidor.

Antes de crear una estructura nueva bajo `client/src/`, inspecciona la que ya exista y conserva sus convenciones. Si no existe, propone una estructura mínima por páginas, componentes, funcionalidades y servicios; pide aprobación antes de añadir dependencias o reorganizar carpetas.

## 4. Datos y MongoDB

Diseña los documentos a partir de las consultas y pantallas que necesita cada issue, no copiando tablas relacionales ni creando colecciones por inercia. Antes de decidir entre incrustar y referenciar:

1. Identifica qué pantalla o endpoint consume los datos.
2. Explica la cardinalidad y si los datos se leen/actualizan juntos.
3. Compara incrustación y referencia.
4. Propón los índices para las consultas justificadas.
5. Pide la decisión del equipo y documenta las decisiones relevantes en `docs/DECISIONES.md`.

No añadas campos antes de que una funcionalidad los necesite. El mapa conceptual inicial se encuentra en `docs/DATA_MODEL_MAP.md`.

Usa exclusivamente datos ficticios. No añadas patologías, medicación, diagnósticos, direcciones reales, coordenadas reales ni otros datos sanitarios o personales reales para la demo. Minimiza los datos almacenados.

## 5. Seguridad y privacidad

- Usa `security-best-practices` siempre que el cambio afecte a entradas de usuario, autenticación, sesiones, cookies, autorización, permisos, datos o endpoints.
- La autenticación y la autorización se validan en el backend. Comprueba rol **y pertenencia del recurso** en cada operación protegida. No confíes en que el frontend oculte botones.
- En el MVP solo existen los roles funcionales `coordinador` y `cuidador`. El rol `familiar` queda aplazado.
- Las contraseñas se almacenan con hash; nunca en texto claro. No inventes un mecanismo de sesión distinto al aprobado en `docs/DECISIONES.md`.
- Valida cuerpo, parámetros y query strings en el servidor. No confíes en la validación del navegador.
- CORS no es autenticación. No uses `*` en producción. No devuelvas stack traces ni detalles internos al cliente en producción.
- No guardes secretos en Git, código, issues, PR, prompts ni registros. `.env` no se lee ni se modifica con el agente. Usa `.env.example` con nombres y valores ficticios.
- Langfuse registra prompts, respuestas, ficheros consultados y comandos ejecutados. Nunca pegues credenciales, tokens, URI de MongoDB con contraseña, datos personales ni información sanitaria.
- No ejecutes operaciones destructivas de base de datos ni borres datos sin describir exactamente el efecto y recibir aprobación expresa.

## 6. Dependencias, configuración y cambios sensibles

Pregunta antes de:

- añadir, quitar o actualizar dependencias;
- modificar la API pública, los modelos, la autenticación o los permisos;
- cambiar estructura, scripts o versiones comunes;
- alterar `.gitignore`, `.env.example`, CI, plantillas, `AGENTS.md`, skills u `opencode.json`;
- borrar, migrar o regenerar datos;
- tocar cambios o ficheros de otra persona;
- cambiar el alcance o mover una issue de sprint.

No desactives tests, ESLint, validaciones ni controles de seguridad para conseguir una ejecución verde.

## 7. Comandos y verificación

Ejecuta los comandos desde la carpeta correspondiente, no desde la raíz:

| Proyecto  | Arrancar      | Instalar limpio | Pruebas    | Linter         |
| --------- | ------------- | --------------- | ---------- | -------------- |
| `server/` | `npm run dev` | `npm ci`        | `npm test` | `npm run lint` |
| `client/` | `npm run dev` | `npm ci`        | `npm test` | `npm run lint` |

- En servidor, usa Vitest + Supertest para pruebas HTTP y de integración. Aísla la base de datos de pruebas; no ejecutes tests contra datos personales ni contra una base compartida con el equipo.
- En cliente, usa Vitest, jsdom y Testing Library. Comprueba al menos un componente real y los estados de carga/error cuando correspondan.
- Cada cambio de API debe tener un caso correcto y al menos un caso de error o denegación de permisos indicado por la issue.
- No afirmes que una prueba pasa si no has ejecutado el comando y revisado su salida.
- Antes del primer despliegue, añade `npm run build` en el cliente a las comprobaciones.
- Si un comando no existe, inspecciona `package.json`; no inventes scripts.

## 8. Idioma y estilo

- Explica las decisiones y las comprobaciones en español.
- Usa inglés para identificadores de código, nombres de rutas, nombres de ramas y mensajes de commit.
- Escribe mensajes de commit en formato Conventional Commits (`tipo(ámbito): descripción breve en inglés`). Cada commit debe tener una sola responsabilidad.
- Mantén nombres descriptivos, funciones pequeñas y responsabilidades claras.
- Sigue el estilo del fichero equivalente más cercano; no reformatees archivos ajenos al cambio.
- Actualiza `README.md` o la documentación afectada cuando cambien instalación, variables, comandos, endpoints o comportamiento.

## 9. Método obligatorio de trabajo con el agente

Carga y aplica siempre la skill `metodo-dawfs` de `.opencode/skills/metodo-dawfs/SKILL.md`
antes de diseñar, implementar, dividir trabajo en issues o depurar en este proyecto.
Si no puedes cargarla, avisa al estudio y espera a que esté disponible antes de
continuar con esa tarea.

La skill de método es la guía del proceso de trabajo, no sustituye a las skills técnicas.
Después de cargarla, identifica qué otras skills de la sección 11 son pertinentes y cárgalas
antes de realizar el análisis o proponer una solución. No cargues todas por sistema: combina las pertinentes cuando la tarea atraviese varias áreas.

Sigue este flujo en cada issue:

1. **Issue primero:** lee la issue completa y resume qué entiendes, criterios de aceptación, caso de error y fuera de alcance. Si faltan, propón completarla antes de programar.
2. **Skills pertinentes:** identifica y carga las skills técnicas requeridas por la tarea. Comprueba su `SKILL.md` y las referencias que indique; no inventes reglas ni supongas que conoces su contenido por el nombre.
3. **[PREGUNTA]:** antes de decidir diseño, modelo, endpoint, librería o interacción, pregunta qué propone el estudiante y por qué.
4. **[ALTERNATIVAS]:** explica opciones, ventajas, inconvenientes y coste de aprendizaje.
5. **[DECISIÓN]:** el estudiante elige. Registra en `docs/DECISIONES.md` las decisiones arquitectónicas que afecten al equipo.
6. **[PLAN]:** enumera archivos, pasos pequeños, dependencias, skills que se aplicarán y comprobaciones. Espera aprobación antes de editar.
7. **Implementación:** implementa un paso cada vez y explica el código. Aplica TDD cuando corresponda y no conviertas una issue pequeña en una reescritura general.
8. **[COMPROBACIÓN]:** ejecuta tests, linter y el caso de error. Muestra comandos y resultados reales. Si hay un fallo inesperado, diagnostícalo con `systematic-debugging` antes de cambiar código.
9. **Commit local y cierre:** registra cada incremento funcional verificado según la sección 10. En la conversación, indica el hash, el mensaje, los comandos y sus resultados reales, y cualquier limitación para relacionar el commit con la traza de Langfuse. Resume archivos modificados, decisiones, skills aplicadas, riesgos y pasos manuales pendientes. No inventes evidencias ni reconstruyas artificialmente el historial de desarrollo.

Si la issue deja una decisión importante abierta, no elijas por el equipo ni modifiques archivos: pregunta y espera. Las skills técnicas no autorizan a ampliar el alcance, cambiar decisiones del equipo ni saltarse aprobaciones.

## 10. Git y GitHub

- Rama de integración: `develop`. Rama estable: `main`.
- Una Issue por rama, creada desde la última referencia de `develop`: `feature/<numero>-<slug-en-ingles>`.
- Los PR de funcionalidades se dirigen a `develop`; el PR de cierre de sprint/publicación se dirige de `develop` a `main`.
- Nunca hagas push directo a `main` o `develop`.
- Usa obligatoriamente `cuidalia-github-workflow` para cualquier operación o planificación que afecte a Issues, ramas, commits, push, Pull Requests, GitHub Projects, etiquetas, reglas de repositorio o GitHub Actions.
- Usa **GitHub CLI (`gh`) para consultar y operar sobre GitHub**. Usa `git` para el estado y las operaciones locales del repositorio (ramas locales, staging, commits y push). No sustituyas `gh` por peticiones HTTP propias, `curl`, navegación manual o conectores externos.
- Este `AGENTS.md` es la fuente de verdad para autorizar operaciones Git. Antes de operar, verifica repositorio, identidad autenticada, rama, estado local y permisos. Deja intactos los cambios locales ajenos: no los añadas al índice ni los incluyas en el commit. Si no puedes aislarlos con seguridad o el contexto es ambiguo, detente y pregunta.
- Aprobar un `[PLAN]` de implementación autoriza los commits locales de los incrementos incluidos en su alcance, sin pedir confirmación individual. Haz cada commit tras completar TDD cuando corresponda, superar las comprobaciones pertinentes y revisar lo preparado. Si una comprobación de integración queda bloqueada por una dependencia externa, puedes crear el commit local si las demás comprobaciones aplicables pasan y documentas qué quedó bloqueado y por qué. Eso no verifica la subtarea completa ni la deja lista para integrar. No apliques esta autorización retroactivamente a planes que prohibían commits.
- `git push`, cualquier merge o rebase, y cualquier modificación del historial existente (por ejemplo, `commit --amend`), requieren autorización explícita y separada de la aprobación del plan de implementación. Mantén también la petición expresa y confirmación para `gh issue close` y `gh pr review --approve`. Una autorización explícita puede cubrir varias operaciones solo si enumera el alcance y la Issue afectada.
- Nunca apruebes tu propio PR. La aprobación debe hacerla otra persona del estudio. No fusiones un PR por iniciativa propia.
- La Issue se cierra **cuando el PR que la resuelve se ha fusionado correctamente en `develop`**. Abrir, aprobar o cerrar un PR sin merge no cierra la Issue.
- No dependas de `Closes #N`, `Fixes #N` o `Resolves #N` para cerrar Issues mediante PR dirigidos a `develop`. La automatización de CUIDALIA debe identificar de forma inequívoca la Issue vinculada, comprobar que el PR está merged y que su base es `develop`, y cerrarla con GitHub CLI (`gh`). El workflow debe ser idempotente y no cerrar nada si la referencia es ambigua o inválida.
- La skill `cuidalia-github-workflow` contiene el procedimiento detallado para la Issue, el Project personal, ramas, commits, push, PR, Actions, verificación y recuperación de errores. Sigue sus pasos y sus requisitos de autorización.
- No marques una Issue como terminada solo porque el agente haya terminado de editar, creado un commit o abierto un PR.
- Al cerrar un sprint, prepara un PR `develop` → `main` con la etiqueta `sprint-N` y revisión de otra persona. Las Issues que ya se cerraron al fusionarse en `develop` no se vuelven a cerrar por ese PR.

## 11. Skills del proyecto

### 11.1. Reglas generales de uso

Las skills instaladas son herramientas especializadas que complementan estas instrucciones. Sus ubicaciones son:

```text
.opencode/skills/
├── cuidalia-github-workflow/SKILL.md
├── impeccable/SKILL.md
├── metodo-dawfs/SKILL.md
├── mongodb-schema-design/SKILL.md
├── react-best-practices/SKILL.md
├── security-best-practices/SKILL.md
├── systematic-debugging/SKILL.md
├── test-driven-development/SKILL.md
└── web-design-guidelines/SKILL.md
```

Aplica estas reglas:

- `metodo-dawfs` es obligatoria para el trabajo de diseño, implementación, planificación/división de Issues y depuración.
- Carga las skills técnicas pertinentes **explícitamente** antes de comenzar la parte de la tarea a la que afectan. No dependas únicamente de que OpenCode las active automáticamente por su descripción.
- La descripción de una skill puede limitar su activación automática. En particular, aunque `security-best-practices` esté descrita para activarse ante peticiones explícitas de seguridad, en CUIDALIA debes cargarla expresamente siempre que se cumplan los supuestos obligatorios de seguridad definidos abajo.
- Consulta el `SKILL.md` completo y los `references/` que indique la skill. Sigue sus instrucciones concretas; no deduzcas reglas, comandos, capacidades ni garantías a partir del nombre de la carpeta.
- No cargues todas las skills en todas las tareas. Elige las que sean relevantes y combina varias cuando el cambio abarque más de una disciplina.
- Si una skill necesaria no existe, no se puede leer o está incompleta, informa del bloqueo y no simules haber aplicado sus recomendaciones. Puedes continuar solo con partes independientes y seguras de la tarea.
- Si dos skills recomiendan enfoques distintos, no elijas silenciosamente: explica el conflicto, prioriza las reglas de este `AGENTS.md` y las decisiones aprobadas, y solicita una decisión cuando afecte al diseño o al equipo.
- No edites, actualices, elimines ni sustituyas skills sin autorización expresa. No alteres el contenido original de skills externas para adaptarlas; coloca las reglas específicas de CUIDALIA aquí o en documentación propia.
- Registra origen, versión/commit y licencia de cada skill en `.opencode/skills/FUENTES.md`. No atribuyas una versión o licencia que no hayas verificado.

### 11.2. Matriz de activación

| Skill                      | Cargar obligatoriamente cuando…                                                                                                                                                                                                                                   | Cómo aprovecharla                                                                                                                                                                                                                                                                              |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `metodo-dawfs`             | Antes de diseñar, implementar, dividir/planificar Issues o depurar en CUIDALIA.                                                                                                                                                                                   | Guía el método de estudio: propuesta del estudiante, alternativas, decisión, plan aprobado, pasos pequeños y comprobación.                                                                                                                                                                     |
| `security-best-practices`  | El cambio afecta a entradas de usuario, formularios, validación, autenticación, sesiones, cookies, autorización, roles, pertenencia de recursos, permisos, datos, endpoints, APIs, dependencias con impacto de seguridad, secretos o workflows de GitHub Actions. | Revisa el lenguaje y framework afectados y consulta todas las referencias relevantes de frontend y backend. Aplícala al diseño seguro, revisión de cambios y mitigación de vulnerabilidades. No la limites a una petición llamada «auditoría de seguridad».                                    |
| `mongodb-schema-design`    | Se diseñan o modifican documentos, esquemas Mongoose, colecciones, relaciones, incrustación/referencia, índices, validaciones, consultas, agregaciones o patrones de acceso a MongoDB.                                                                            | Diseña desde las consultas y patrones de lectura/escritura reales; compara embed/references, cardinalidad, crecimiento, consistencia e índices. Contrasta la propuesta con `docs/DATA_MODEL_MAP.md` y registra decisiones de equipo en `docs/DECISIONES.md`.                                   |
| `react-best-practices`     | Se crean, revisan o refactorizan componentes React, hooks, estado, efectos, composición, renderizado, carga de datos, navegación o rendimiento del cliente.                                                                                                       | Consulta la skill y sus referencias antes de diseñar componentes o cambiar patrones. Aplica solo las recomendaciones compatibles con el stack, la arquitectura y el alcance aprobados; evita refactorizaciones generales.                                                                      |
| `impeccable` | Se diseña, implementa, modifica o revisa cualquier interfaz visible, componente visual, pantalla, layout, estilo o interacción. | Audita patrones visuales genéricos, jerarquía, tipografía, color, espaciado y consistencia; propone mejoras compatibles con la identidad aprobada de CUIDALIA. |
| `web-design-guidelines`    | Se diseña, implementa o revisa una pantalla, flujo de interacción, formulario, navegación, responsive, semántica, accesibilidad o consistencia visual.                                                                                                            | Úsala para revisar la interfaz desde el punto de vista de calidad web, usabilidad y accesibilidad. Comprueba estados vacíos, carga, error, foco, teclado, contraste, etiquetas y tamaños de interacción cuando sean pertinentes. No sustituye las decisiones visuales aprobadas por el equipo. |
| `test-driven-development`  | Se implementa una funcionalidad, se corrige un bug o se cambia un comportamiento verificable que pueda cubrirse mediante pruebas.                                                                                                                                 | Trabaja en ciclos Red → Green → Refactor: define primero una prueba que reproduzca el requisito/fallo, verifica que falla por la razón esperada, implementa lo mínimo y refactoriza manteniendo las pruebas verdes. No inventes herramientas o scripts de test.                                |
| `systematic-debugging`     | Hay un bug, una prueba fallida, un error de runtime/build, un fallo de CI, comportamiento inesperado o regresión cuyo origen no está demostrado.                                                                                                                  | Investiga antes de parchear: reproduce, reúne evidencia, formula y contrasta hipótesis, localiza la causa raíz y verifica la corrección. No hagas cambios aleatorios ni ocultes el síntoma desactivando controles.                                                                             |
| `cuidalia-github-workflow` | Se consultan, crean o modifican Issues, Git branches, commits, push, Pull Requests, GitHub Projects, etiquetas, revisiones, reglas del repositorio, Actions, secretos/variables o automatizaciones de GitHub.                                                     | Usa `gh` para todas las operaciones remotas de GitHub, respeta las autorizaciones humanas, las ramas `develop`/`main`, el Project personal y el cierre de Issues tras el merge en `develop`.                                                                                                   |

### 11.3. Combinaciones recomendadas por tipo de tarea

Estas combinaciones orientan la selección; no sustituyen la lectura de los `SKILL.md`:

**Nueva funcionalidad de frontend**

1. `metodo-dawfs` para analizar la Issue y aprobar el plan.
2. `test-driven-development` para definir pruebas antes de implementar el comportamiento.
3. `react-best-practices` para componentes, estado, hooks, composición y rendimiento.
4. `impeccable` + `web-design-guidelines` si cambia una pantalla, formulario, navegación o interacción.
5. `security-best-practices` si hay entradas, datos, permisos, autenticación o comunicación con endpoints protegidos.
6. `cuidalia-github-workflow` para Issue, rama, PR y Project.

**Nueva funcionalidad de backend/API**

1. `metodo-dawfs`.
2. `test-driven-development` para pruebas unitarias/integración y casos correctos y de error.
3. `security-best-practices` cuando intervengan entradas, datos, autenticación, permisos o endpoints; en CUIDALIA estos supuestos son habituales y deben revisarse explícitamente.
4. `mongodb-schema-design` si afecta a persistencia, consultas o modelos MongoDB.
5. `cuidalia-github-workflow` para el ciclo GitHub.

**Cambio de modelo o consulta MongoDB**

`metodo-dawfs` + `mongodb-schema-design` + `test-driven-development`; añade `security-best-practices` si la operación expone o modifica datos, valida entrada o aplica permisos; añade `cuidalia-github-workflow` para la Issue/PR.

**Bug o fallo inesperado**

1. `metodo-dawfs`.
2. `systematic-debugging` antes de realizar cambios para localizar y demostrar la causa raíz.
3. `test-driven-development` para crear una prueba de regresión que falle antes del arreglo y pase después.
4. Añade `react-best-practices`, `mongodb-schema-design` o `security-best-practices` según el área afectada.

**Diseño o revisión de interfaz**

`metodo-dawfs` + `impeccable` + `web-design-guidelines`; añade `react-best-practices` si se modifica código React y `test-driven-development` si cambia un comportamiento funcional.

**GitHub Actions, Projects o automatización de GitHub**

`metodo-dawfs` + `cuidalia-github-workflow`; añade `security-best-practices` para revisar permisos de `GITHUB_TOKEN`, secretos, entradas no confiables, inyección en shell, eventos de PR y exposición de credenciales. No edites workflows, secretos, variables ni protecciones sin la aprobación exigida en la sección 6.

### 11.4. Reglas para combinar las skills

- `metodo-dawfs` gobierna el proceso y la aprobación; las skills técnicas gobiernan su dominio especializado. Ninguna skill técnica autoriza a editar antes de aprobar el `[PLAN]`.
- `systematic-debugging` se usa para descubrir por qué falla algo; `test-driven-development` se usa para expresar el comportamiento esperado mediante pruebas y verificar la corrección. En un bug, normalmente se combinan en ese orden: investigar/reproducir y después prueba de regresión/corrección.
- `react-best-practices` y `web-design-guidelines` son complementarias: la primera orienta la implementación React; la segunda ayuda a evaluar la experiencia y calidad de la interfaz. No son intercambiables.
- `mongodb-schema-design` no reemplaza las decisiones del equipo ni autoriza nuevos campos, colecciones o migraciones. Toda decisión de datos debe justificarse por la funcionalidad y documentarse según la sección 4.
- `security-best-practices` es transversal: si un cambio afecta seguridad, aplícala aunque la tarea principal sea frontend, backend, MongoDB, pruebas o GitHub Actions.
- `cuidalia-github-workflow` coordina el ciclo GitHub, pero no autoriza por sí sola commits, push, creación de PR, cambios de configuración, aprobación o merge. Se mantienen las restricciones de la sección 10 y de su propio `SKILL.md`.
- Las recomendaciones de las skills no permiten añadir dependencias, frameworks, servicios, scripts, infraestructura, cambios de arquitectura ni alcance sin la aprobación exigida en la sección 6.

### 11.5. Protocolo obligatorio de diseño con Impeccable

- Carga `impeccable` después de `metodo-dawfs` y antes de analizar o proponer cualquier cambio visual. Comprueba su ubicación real y lee su `SKILL.md` y referencias. La ruta indicada en 11.1 es la prevista, no una confirmación de instalación. Si la versión instalada distribuye capacidades en varias skills, identifica y carga las pertinentes sin inventar comandos.
- Inspecciona los componentes, tokens, estilos, mockups y decisiones aprobadas existentes. Conserva la identidad visual de CUIDALIA y el stack React + Tailwind CSS.
- Antes del [PLAN], audita la interfaz existente cuando sea posible: jerarquía, composición, tipografía, contraste, espaciado, densidad, alineación, consistencia y responsive. Detecta patrones genéricos asociados a diseños de IA: tarjetas innecesarias, degradados arbitrarios, sombras excesivas, redondeados indiscriminados, iconografía decorativa y jerarquías repetitivas. No los consideres defectos automáticamente: justifica cada hallazgo por su impacto.
- Prioriza una interfaz profesional de coordinación SAD: lectura rápida de cuadrantes, claridad de estados, facilidad de interacción y accesibilidad. No sacrifiques información útil por estética ni introduzcas funcionalidades fuera del MVP.
- Presenta los hallazgos, alternativas y propuesta al estudiante mediante las marcas de `metodo-dawfs`. Incluye los cambios visuales concretos en el [PLAN] y espera aprobación. No rediseñes pantallas ajenas a la issue.
- Implementa reutilizando componentes y tokens existentes. No cambies contratos HTTP, lógica de negocio, permisos, dependencias ni identidad visual global sin las autorizaciones correspondientes.
- En [COMPROBACIÓN], vuelve a aplicar Impeccable y `web-design-guidelines`. Si hay herramientas de navegador disponibles, comprueba la interfaz real en tamaños de escritorio y móvil, registra capturas antes/después cuando proceda y revisa teclado, foco, contraste, desbordamientos y estados relevantes. No instales herramientas sin aprobación ni inventes capturas o resultados. Si no puedes verificar visualmente, declara la limitación.
- Impeccable complementa a `web-design-guidelines` (usabilidad y accesibilidad) y `react-best-practices` (implementación React); no sustituye a ninguna ni al método de aprobación. Sus recomendaciones no prevalecen sobre la issue, las decisiones del equipo o este AGENTS.md.

Consulta `.opencode/skills/FUENTES.md` para procedencia, versión y licencia.
