# FUENTES - Skills de CUIDALIA

En este documento dejamos por escrito qué skills hemos incorporado a CUIDALIA, de dónde proceden y por qué creemos que nos ayudan. La idea no es acumular instrucciones porque sí: queremos que cada skill aporte algo concreto al proyecto y que OpenCode sepa cuándo recurrir a ella.

Hemos elegido skills que cubren distintas partes del trabajo: método de equipo, seguridad, modelado de datos, desarrollo frontend, calidad de interfaz, pruebas, depuración y flujo de GitHub. Las utilizamos como apoyo no sustituyen nuestro criterio ni las decisiones que acordemos como equipo.

## 1. `metodo-dawfs`

- **Carpeta:** `.opencode/skills/metodo-dawfs/`
- **Procedencia:** materiales del módulo DAWFS del IES Rafael Alberti.
- **Repositorio de origen:** [IES-Rafael-Alberti/DAWFS-26-27 - skills/metodo-dawfs](https://github.com/IES-Rafael-Alberti/DAWFS-26-27/tree/main/skills/metodo-dawfs)

### Por qué la hemos elegido

Esta es nuestra skill principal porque nos ayuda a trabajar como un equipo y no a aceptar código generado sin entenderlo. Nos marca un recorrido común: empezar por la Issue, explicar qué entendemos, plantear preguntas y alternativas, recoger nuestras decisiones, preparar un plan y avanzar en pasos pequeños.

También nos interesa porque mantiene al equipo al mando. Antes de tomar decisiones de diseño o arquitectura, OpenCode debe preguntarnos qué proponemos y explicar las alternativas. Así podemos aprender durante el desarrollo y evitar que el agente decida por su cuenta aspectos importantes de CUIDALIA.

La utilizamos como método obligatorio antes de diseñar, implementar, dividir trabajo en Issues o depurar. Si no está disponible, el agente debe avisarnos y no continuar con esas tareas.

## 2. `security-best-practices`

- **Carpeta:** `.opencode/skills/security-best-practices/`
- **Autoría:** OpenAI.
- **Repositorio de origen:** [openai/skills - security-best-practices](https://github.com/openai/skills/tree/main/skills/.curated/security-best-practices)

### Por qué la hemos elegido

CUIDALIA gestiona cuentas, turnos, asignaciones y datos relacionados con personas atendidas y trabajadores. Aunque para la demo utilizamos datos ficticios, necesitamos acostumbrarnos desde el principio a validar correctamente las entradas, proteger las sesiones, comprobar permisos y evitar filtraciones.

Esta skill nos aporta una revisión de seguridad orientada al lenguaje y al framework que estemos utilizando. La queremos especialmente para cambios de autenticación, autorización, sesiones, cookies, endpoints, validación de datos y cualquier operación que pueda afectar a información privada.

En nuestro proyecto la cargamos de forma explícita siempre que se toque alguno de esos ámbitos. No dependemos únicamente de su activación automática, porque su descripción original limita el disparador a peticiones explícitas de ayuda o revisión de seguridad.

## 3. `mongodb-schema-design`

- **Carpeta:** `.opencode/skills/mongodb-schema-design/`
- **Autoría:** MongoDB.
- **Repositorio de origen:** [mongodb/agent-skills - mongodb-schema-design](https://github.com/mongodb/agent-skills/tree/main/skills/mongodb-schema-design)
- **Versión indicada por la skill:** `1.0.0`.
- **Licencia:** Apache-2.0, indicada en los metadatos de la skill.

### Por qué la hemos elegido

Nuestro backend utiliza MongoDB y Mongoose, así que necesitamos diseñar los documentos pensando en cómo los va a consultar la aplicación, no trasladar sin más un modelo relacional.

Esta skill nos ayuda a valorar cuándo incrustar o referenciar documentos, cómo representar relaciones, qué índices tienen sentido y qué errores de modelado pueden perjudicar el rendimiento o complicar la evolución de los datos.

La utilizamos cuando diseñamos o revisamos esquemas Mongoose, relaciones entre entidades, índices, validaciones, consultas, migraciones o problemas de rendimiento relacionados con el modelo. Las decisiones importantes siguen pasando por el equipo y se documentan en `docs/DECISIONES.md` y `docs/DATA_MODEL_MAP.md`.

## 4. `react-best-practices`

- **Carpeta local:** `.opencode/skills/react-best-practices/`
- **Nombre de la skill en el catálogo de Vercel:** `vercel-react-best-practices`.
- **Autoría:** Vercel Engineering.
- **Repositorio de origen:** [vercel-labs/agent-skills - react-best-practices](https://github.com/vercel-labs/agent-skills/tree/main/skills/react-best-practices)
- **Versión indicada por la skill:** `1.0.0`.
- **Licencia:** MIT.

### Por qué la hemos elegido

El cliente de CUIDALIA está desarrollado con React y Vite. Queremos que los componentes sean claros y mantenibles, pero también evitar renders innecesarios, cargas en cascada, dependencias excesivas y problemas de rendimiento que después cueste localizar.

Esta skill reúne recomendaciones de rendimiento para React y ayuda al agente cuando crea, revisa o refactoriza componentes, gestiona estado, obtiene datos o necesita mejorar la carga de la interfaz.

La skill también cubre Next.js. Como CUIDALIA utiliza React con Vite y no Next.js, aplicamos únicamente las recomendaciones que tengan sentido para nuestro stack. No introducimos APIs, patrones ni dependencias de Next.js por el mero hecho de que aparezcan en la guía.

## 5. `web-design-guidelines`

- **Carpeta:** `.opencode/skills/web-design-guidelines/`
- **Autoría:** Vercel.
- **Repositorio de origen:** [vercel-labs/agent-skills - web-design-guidelines](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines)
- **Versión instalada:** no tenemos anotado un tag o versión semántica debemos registrar el commit exacto instalado.
- **Licencia:** MIT según la licencia del repositorio `vercel-labs/agent-skills`. La skill no incluye una declaración de licencia propia en sus metadatos.
- **Referencia de directrices:** [vercel-labs/web-interface-guidelines](https://github.com/vercel-labs/web-interface-guidelines)

### Por qué la hemos elegido

CUIDALIA no es solo una API: la van a utilizar coordinadores y trabajadores, por lo que necesitamos que las pantallas sean comprensibles, accesibles y cómodas en los dispositivos que utilicen.

Esta skill nos sirve para revisar interfaces ya implementadas y detectar problemas de accesibilidad, navegación, formularios, estados de foco, interacción, tipografía, rendimiento y experiencia de uso. Nos interesa utilizarla como una revisión adicional antes de dar por terminada una pantalla o un flujo.

No sustituye nuestras decisiones de diseño ni los requisitos de CUIDALIA. Debe respetar los componentes, tokens, identidad visual y criterios de accesibilidad que hayamos acordado. Tampoco damos por válida una interfaz solo porque la revisión automática no encuentre incidencias: seguimos comprobando su funcionamiento real.

## 6. `systematic-debugging`

- **Carpeta:** `.opencode/skills/systematic-debugging/`
- **Autoría:** Jesse Vincent y colaboradores de Prime Radiant (proyecto Superpowers).
- **Repositorio de origen:** [obra/superpowers - systematic-debugging](https://github.com/obra/superpowers/tree/main/skills/systematic-debugging)
- **Versión instalada:** rama `main` no tenemos anotado un tag o commit concreto de la copia instalada.
- **Licencia:** MIT, según el repositorio Superpowers.

### Por qué la hemos elegido

Cuando algo falla, no queremos que el agente empiece a cambiar líneas al azar hasta que el error desaparezca. Necesitamos entender qué está pasando y por qué.

Esta skill aporta un proceso de depuración sistemático: reproducir el problema, recoger evidencias, seguir las causas posibles hasta encontrar la raíz y comprobar que la corrección resuelve el fallo sin introducir otros.

La utilizamos ante errores de ejecución, fallos de tests, problemas de conexión, incidencias de integración y comportamientos inesperados. También nos ayuda a distinguir un defecto del código de un problema del entorno, de configuración o de permisos.

## 7. `test-driven-development`

- **Carpeta:** `.opencode/skills/test-driven-development/`
- **Autoría:** Jesse Vincent y colaboradores de Prime Radiant (proyecto Superpowers).
- **Repositorio de origen:** [obra/superpowers - test-driven-development](https://github.com/obra/superpowers/tree/main/skills/test-driven-development)
- **Versión instalada:** rama `main` no tenemos anotado un tag o commit concreto de la copia instalada.
- **Licencia:** MIT, según el repositorio Superpowers.

### Por qué la hemos elegido

Queremos que las pruebas formen parte del desarrollo y no sean algo que añadimos deprisa al final. Esta skill nos guía con el ciclo RED-GREEN-REFACTOR: escribir primero una prueba que falla por el motivo esperado, implementar lo mínimo para hacerla pasar y después mejorar el código sin romper el comportamiento.

Nos resulta especialmente útil para las reglas de negocio de CUIDALIA: validaciones, permisos, conflictos horarios, asignaciones y aceptación de sustituciones. También queremos que las correcciones de bugs incluyan una prueba que evite que el mismo problema vuelva a aparecer.

La aplicamos adaptando los ejemplos a nuestras herramientas aprobadas: Vitest y Supertest en el servidor, y Vitest, jsdom y Testing Library en el cliente. No añadimos frameworks ni dependencias nuevas solo para seguir una recomendación de la skill.

## 8. `cuidalia-github-workflow`

- **Carpeta:** `.opencode/skills/cuidalia-github-workflow/`
- **Autoría:** skill propia del equipo CUIDALIA, redactada para este repositorio a partir de nuestras reglas de trabajo.
- **Repositorio de origen:** este mismo repositorio, en `.opencode/skills/cuidalia-github-workflow/`.

### Por qué la hemos creado

Queremos evitar que cada persona gestione Issues, ramas, commits, Pull Requests y el tablero de una manera distinta. Esta skill reúne las convenciones que hemos acordado para que el flujo sea coherente y podamos automatizar las tareas repetitivas.

La hemos adaptado a nuestra forma de trabajar: una rama por Issue desde `develop`, Pull Requests de funcionalidad hacia `develop`, `main` como rama estable y cierre de la Issue cuando su PR se fusiona en `develop`. También contempla el GitHub Project asociado a una cuenta personal y el uso de GitHub CLI (`gh`) para las operaciones remotas.

La utilizamos para consultar y preparar Issues, actualizar el Project, gestionar ramas, preparar commits, publicar cambios, crear PR, revisar GitHub Actions y comprobar el estado final. No elimina las autorizaciones del equipo: las operaciones sensibles siguen requiriendo permiso y las aprobaciones y fusiones continúan bajo control humano.

## 9. Cómo combinamos las skills

No necesitamos cargar las ocho skills para cada tarea. Preferimos activar solo las que aportan algo al trabajo concreto y combinarlas cuando una tarea toca varias áreas:

| Tipo de trabajo                                           | Skills que combinamos                                                                                      |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Planificar o implementar una Issue                        | `metodo-dawfs` + las skills técnicas que correspondan                                                      |
| Crear o revisar una pantalla React                        | `metodo-dawfs` + `react-best-practices` + `web-design-guidelines` si también revisamos UX o accesibilidad  |
| Diseñar modelos o consultas MongoDB                       | `metodo-dawfs` + `mongodb-schema-design`                                                                   |
| Cambiar autenticación, permisos, validaciones o endpoints | `metodo-dawfs` + `security-best-practices` + las skills técnicas afectadas                                 |
| Implementar una funcionalidad comprobable                 | `metodo-dawfs` + `test-driven-development` + las skills técnicas afectadas                                 |
| Investigar un bug o fallo de CI                           | `metodo-dawfs` + `systematic-debugging` y, cuando proceda, `test-driven-development` para la regresión     |
| Gestionar una Issue, rama, commit, PR o Project           | `metodo-dawfs` cuando haya planificación o implementación + `cuidalia-github-workflow`                     |
| Revisar una pantalla antes de cerrarla                    | `web-design-guidelines` + `react-best-practices` si hay también cuestiones de implementación o rendimiento |

Si varias skills ofrecen recomendaciones distintas, no las aplicamos todas a ciegas. Comprobamos su contexto, respetamos `AGENTS.md`, las decisiones de `docs/DECISIONES.md` y el alcance de la Issue, y preguntamos al equipo cuando haya que tomar una decisión.

## 10. Mantenimiento y trazabilidad

Para mantener estas fuentes bajo control, seguimos estas reglas:

1. Cuando instalemos o actualicemos una skill externa, anotamos el repositorio, la ruta, la fecha, el commit o tag exacto y la licencia que figure en la fuente.
2. No actualizamos automáticamente las skills externas sin revisar sus cambios. Una actualización puede modificar instrucciones, herramientas requeridas o comportamiento del agente.
3. Conservamos los ficheros de licencia y avisos de atribución que acompañen a cada skill, especialmente al copiarla o redistribuirla.
4. Si adaptamos una skill externa, documentamos qué hemos modificado y mantenemos la atribución y los avisos exigidos por su licencia.
5. Si una licencia no está clara, no asumimos que podemos redistribuir el contenido. Lo dejamos señalado y lo consultamos antes de publicar el repositorio.
6. Revisamos este documento cuando añadamos, retiremos o cambiemos una skill.

**Pendiente para cerrar el inventario:** registrar los hashes de commit exactos de `metodo-dawfs`, `security-best-practices`, `web-design-guidelines`, `systematic-debugging` y `test-driven-development` tal como están instaladas localmente verificar la licencia de `metodo-dawfs` y comprobar que las copias locales conservan sus ficheros de licencia y referencias originales.
