---
name: cuidalia-github-workflow
description: >-
  Orquesta el flujo de trabajo Git y GitHub de CUIDALIA mediante GitHub CLI:
  Issues, GitHub Projects personales, ramas, commits, push, Pull Requests,
  revisión, GitHub Actions, comprobaciones y cierre de Issues al fusionar en
  develop. Utilizar cuando se cree, consulte o gestione trabajo en GitHub,
  cuando se prepare una rama o un Pull Request, o cuando se diseñen,
  configuren, ejecuten o diagnostiquen automatizaciones del repositorio.
---

# CUIDALIA — GitHub Workflow

## 1. Propósito

Esta skill define cómo coordinar el ciclo completo de trabajo de CUIDALIA desde una Issue hasta su integración en `develop`, utilizando **GitHub CLI (`gh`) para todas las operaciones remotas de GitHub** y `git` para las operaciones locales del repositorio.

Objetivos:

1. Mantener Issues completas, trazables y asociadas al GitHub Project personal del propietario.
2. Crear una rama por Issue desde la última versión de `origin/develop`.
3. Implementar y comprobar únicamente el alcance aprobado.
4. Preparar commits claros, revisar los cambios y publicar la rama.
5. Crear Pull Requests hacia `develop`, asociarlos inequívocamente a su Issue y al Project.
6. Usar GitHub Actions para ejecutar CI y automatizaciones repetibles.
7. Cerrar la Issue **cuando su Pull Request se haya fusionado correctamente en `develop`**.
8. Mantener `main` como rama estable y reservar su actualización para el flujo de integración `develop → main`.

La automatización nunca debe eliminar la revisión humana ni saltarse las normas de `AGENTS.md`.

## 2. Jerarquía de instrucciones y reglas inalterables

Antes de actuar, consultar las instrucciones aplicables. El orden de autoridad es:

1. Instrucciones del sistema y del entorno.
2. `AGENTS.md` del repositorio.
3. Decisiones acordadas y documentadas en `docs/DECISIONES.md`.
4. Alcance y criterios de aceptación de la Issue aprobada.
5. Esta skill y sus recomendaciones.

Si existe una contradicción, prevalece la fuente de mayor prioridad. No resolver contradicciones organizativas por iniciativa propia: detener el paso afectado, explicar el conflicto y solicitar una decisión.

Reglas específicas conocidas de CUIDALIA:

- `develop` es la rama de integración.
- `main` es la rama estable.
- Las ramas de trabajo nacen de `develop`.
- Convención conocida: `feature/<numero-issue>-<slug-en-ingles>`.
- Los Pull Requests de funcionalidad tienen como destino `develop`.
- La integración de `develop` en `main` es un Pull Request independiente.
- Una Issue se cierra cuando el PR que la resuelve se fusiona en `develop`.
- Una Issue y su trabajo deben permanecer trazables durante todo el flujo.
- No hacer push directamente a `develop` ni a `main`.
- No crear ramas, etiquetas, campos, estados, scripts, dependencias o workflows nuevos sin la aprobación requerida por `AGENTS.md`.
- No ampliar el MVP ni incorporar funcionalidades fuera del alcance aceptado.

### 2.1. Acciones que requieren autorización explícita

[AGENTS.md, §10](../../../AGENTS.md#10-git-y-github) es la fuente de verdad para autorizar operaciones Git. La aprobación del plan de implementación cubre los commits locales en los términos de esa sección, no las operaciones que requieren autorización separada.

Requieren petición y confirmación explícitas, según `AGENTS.md`:

- Crear, editar o cerrar Issues.
- Crear, editar o eliminar campos, etiquetas, plantillas o elementos del Project.
- Crear o modificar ramas cuando el procedimiento del equipo así lo requiera.
- Ejecutar `git push`, un merge, un rebase o una modificación del historial existente.
- Crear o modificar un Pull Request.
- Aprobar, cerrar o fusionar Pull Requests.
- Modificar reglas de protección, secretos, variables, permisos o configuración de Actions.
- Crear, modificar o eliminar workflows y ficheros de configuración del repositorio.
- Cambiar scripts, dependencias, estructura, versiones o configuración del proyecto.
- Borrar, migrar o sobrescribir datos.

Una autorización puede cubrir un conjunto de operaciones si el usuario las enumera de forma inequívoca. Ejemplo de autorización suficientemente concreta:

> Para la Issue #123, además del plan de implementación aprobado, autorizo crear la rama indicada, hacer push de esa rama y abrir el PR hacia develop. No autorizo aprobar ni fusionar el PR.

No interpretar frases genéricas como «hazlo todo» como autorización para aprobar o fusionar. La aprobación y la fusión permanecen bajo control humano salvo petición explícita posterior y compatible con `AGENTS.md`.

## 3. Herramientas y límites

### 3.1. GitHub CLI es la interfaz remota obligatoria

Usar `gh` para:

- Consultar repositorios, Issues, Pull Requests y Projects.
- Crear y editar Issues y Pull Requests cuando exista autorización.
- Añadir Issues y PR al Project y modificar sus campos.
- Consultar y gestionar workflows y ejecuciones de Actions.
- Consultar, configurar y verificar variables y secretos de Actions.
- Consultar reglas de repositorio y protección cuando la versión instalada lo permita.
- Ejecutar llamadas GraphQL mediante `gh api graphql` únicamente cuando no exista un subcomando `gh` adecuado.

No sustituir estas operaciones por navegación web manual, peticiones `curl`, scripts HTTP propios ni conectores externos. No instalar extensiones de `gh` sin aprobación.

### 3.2. Git sigue siendo necesario

`gh` no sustituye a Git para las operaciones del repositorio local. Usar `git` para:

- Consultar estado, ramas, diferencias e historial.
- Actualizar referencias remotas.
- Crear y cambiar ramas locales.
- Preparar el área de staging y crear commits.
- Publicar ramas mediante `git push`.

Por tanto, el flujo usa **`git` para el trabajo local y `gh` para GitHub**. No afirmar que un commit o push local se realiza mediante `gh`.

### 3.3. Principios de ejecución

- Preferir comandos no interactivos con argumentos explícitos cuando la operación ya esté autorizada.
- Antes de una operación con efectos remotos, comprobar repositorio, usuario, rama, Issue/PR y destino.
- No ejecutar comandos destructivos o ambiguos.
- No usar `git push --force`, `git reset --hard`, `git clean -fd`, `git branch -D` ni reescritura de historial sin autorización específica y explicación del impacto.
- No ejecutar comandos concatenados que oculten fallos. Comprobar el código de salida de cada paso.
- No asumir que un comando que devuelve código cero ha actualizado también el Project: verificar el resultado.
- Hacer las operaciones idempotentes siempre que sea posible: consultar antes de crear o añadir, y comprobar el estado antes de actualizar o cerrar.
- No imprimir tokens, secretos ni variables sensibles. No pedir al usuario que pegue tokens en el chat.

## 4. Comprobación inicial obligatoria

Antes de cualquier operación GitHub, identificar el repositorio y el estado real. No inferir propietario, nombre de repositorio, rama predeterminada, número de Project o campos por el nombre de una carpeta local.

Ejecutar y analizar, según proceda:

```bash
git rev-parse --show-toplevel
git status --short --branch
git branch --show-current
git remote -v
gh --version
gh auth status
gh repo view --json nameWithOwner,url,defaultBranchRef,isPrivate
```

Comprobar:

1. Que el directorio actual es la raíz del repositorio esperado.
2. Que `origin` corresponde al repositorio de CUIDALIA.
3. Que el usuario autenticado con `gh` tiene acceso al repositorio correcto.
4. Que no hay cambios locales ajenos a la tarea.
5. Que la rama actual es la esperada y no se está trabajando accidentalmente en `main` o `develop`.
6. Que `gh` tiene permisos suficientes para la operación solicitada.

Si hay cambios locales no relacionados, no cambiarlos de rama, guardarlos, descartarlos ni incluirlos en el commit. Informar y pedir instrucciones.

Si falta autenticación, indicar al usuario que complete `gh auth login`. No solicitar ni almacenar credenciales en el repositorio.

## 5. GitHub Projects: cuenta personal

El GitHub Project de CUIDALIA está asociado a una **cuenta personal**, no a una organización. La skill debe descubrir el Project existente y trabajar sobre él; nunca crear otro por deducción.

### 5.1. Descubrir el Project

Usar:

```bash
gh project list --owner @me --format json
gh project view <NUMERO> --owner @me --format json
gh project field-list <NUMERO> --owner @me --format json
gh project item-list <NUMERO> --owner @me --format json --limit 1000
```

Seleccionar el Project vinculado al repositorio y confirmado por el usuario. Si aparecen varios candidatos, si no se identifica el repositorio vinculado o si no se conoce el número correcto, detenerse y preguntar. No usar el primer resultado arbitrariamente.

### 5.2. Autenticación y permisos

Para operaciones locales de `gh project`, comprobar los permisos con `gh auth status`. El subcomando `gh project` requiere el scope `project`. Cuando proceda, el usuario puede ampliar los permisos de su sesión mediante:

```bash
gh auth refresh --scopes project
```

No ejecutar este cambio de permisos sin informar al usuario.

Para workflows que actualicen un Project personal desde GitHub Actions:

- Usar `GITHUB_TOKEN` para operaciones que pertenecen al repositorio, como cerrar una Issue, con permisos mínimos.
- Usar un secreto de Actions llamado `CUIDALIA_PROJECT_TOKEN` para actualizar el Project personal.
- El token de Projects debe ser un **Personal Access Token (classic)** con el scope `project`. Los fine-grained PAT no admiten actualmente el acceso a Projects propiedad de una cuenta personal.
- Añadir el scope `repo` al PAT classic solo si el acceso a los elementos del repositorio privado lo requiere; no conceder scopes adicionales por comodidad.
- No guardar el token en `.env`, `.env.example`, `AGENTS.md`, archivos de configuración, argumentos visibles, logs o commits.
- No crear ni reemplazar el secreto sin autorización explícita.

El usuario puede añadirlo de forma interactiva con GitHub CLI, sin escribir el valor en un archivo:

```bash
gh secret set CUIDALIA_PROJECT_TOKEN --repo OWNER/REPO
```

`gh` solicitará el valor. No incluir nunca el token literal en el historial del shell ni en una conversación.

### 5.3. Variables de configuración de Actions

Cuando el equipo apruebe la automatización, mantener como variables de repositorio los identificadores y nombres no secretos que necesiten los workflows:

| Variable | Contenido |
|---|---|
| `CUIDALIA_PROJECT_OWNER` | Login exacto de la cuenta personal propietaria del Project |
| `CUIDALIA_PROJECT_NUMBER` | Número del Project |
| `CUIDALIA_PROJECT_STATUS_FIELD` | Nombre exacto del campo de estado |
| `CUIDALIA_STATUS_READY` | Opción exacta para trabajo preparado |
| `CUIDALIA_STATUS_IN_PROGRESS` | Opción exacta para trabajo iniciado |
| `CUIDALIA_STATUS_IN_REVIEW` | Opción exacta para trabajo en revisión |
| `CUIDALIA_STATUS_DONE` | Opción exacta para trabajo finalizado |

Descubrir los valores con `gh project view` y `gh project field-list`; no suponer que el campo se llama `Status` o que las opciones están escritas de una forma concreta.

Configurar variables únicamente después de confirmar los valores y recibir autorización:

```bash
gh variable set CUIDALIA_PROJECT_OWNER --repo OWNER/REPO
gh variable set CUIDALIA_PROJECT_NUMBER --repo OWNER/REPO
gh variable set CUIDALIA_PROJECT_STATUS_FIELD --repo OWNER/REPO
gh variable set CUIDALIA_STATUS_READY --repo OWNER/REPO
gh variable set CUIDALIA_STATUS_IN_PROGRESS --repo OWNER/REPO
gh variable set CUIDALIA_STATUS_IN_REVIEW --repo OWNER/REPO
gh variable set CUIDALIA_STATUS_DONE --repo OWNER/REPO
```

No crear campos u opciones automáticamente si faltan. Documentar la ausencia y solicitar aprobación para modificar el Project.

### 5.4. Añadir y actualizar elementos

Antes de añadir una Issue o PR, consultar los elementos del Project y verificar que no esté añadido ya.

Ejemplos de comandos:

```bash
gh project item-add <NUMERO> --owner <OWNER> --url <URL_ISSUE_O_PR>
gh project item-edit <NUMERO> --owner <OWNER> --url <URL_ISSUE_O_PR> --field "<CAMPO_ESTADO>" --value "<OPCION_ESTADO>"
```

Usar el nombre exacto del campo y de la opción obtenidos del Project. Para Issues o PR existentes, no crear un segundo elemento ni convertirlos en borradores.

Correspondencia operativa recomendada, **sujeta a los nombres reales y a la configuración acordada del Project**:

| Momento | Estado deseado |
|---|---|
| Issue pendiente de definición o priorización | Backlog, si existe |
| Issue aceptada y lista para comenzar | Ready, si existe |
| Comienza el trabajo en la rama | In progress, si existe |
| PR abierto y pendiente de revisión | In review, si existe |
| PR fusionado en `develop` e Issue cerrada | Done, si existe |

No inventar nuevos estados ni modificar la configuración del tablero para hacer coincidir esta tabla.

## 6. Gestión de Issues

### 6.1. Consultar una Issue

Antes de implementar, consultar la Issue con `gh`:

```bash
gh issue view <NUMERO> --repo OWNER/REPO
```

Validar:

- Estado abierto y no duplicado.
- Título suficientemente descriptivo.
- Contexto y problema que se resuelve.
- Criterios de aceptación verificables.
- Alcance y exclusiones.
- Etiqueta de sprint (`sprint-N`) y demás etiquetas existentes que correspondan.
- Asignación y prioridad, si el equipo las utiliza.
- Ausencia de contradicciones con `AGENTS.md`, el MVP o `docs/DECISIONES.md`.
- Inclusión en el GitHub Project.

Si la Issue no define suficientemente el comportamiento, no inventar requisitos. Presentar `[PREGUNTA]`, `[ALTERNATIVAS]`, `[DECISIÓN]` y `[PLAN]` según `metodo-dawfs`, y esperar la aprobación indicada por esa skill.

### 6.2. Crear una Issue

Antes de crearla:

1. Buscar posibles duplicados con `gh issue list` y consultar los candidatos.
2. Seleccionar la plantilla apropiada del repositorio.
3. Completar contexto, alcance, criterios de aceptación, exclusiones y notas técnicas necesarias.
4. Usar solo etiquetas y asignaciones existentes y aprobadas.
5. Solicitar la aprobación exigida por `AGENTS.md`.
6. Crear con `gh issue create` después de recibirla.
7. Añadirla al Project si no se incorpora por una automatización nativa.
8. Comprobar que el elemento está en el tablero y que sus campos son correctos.

No crear Issues como sustituto de una conversación de planificación ni dividir tareas sin autorización del equipo.

### 6.3. Actualizar una Issue

Usar `gh issue edit` o `gh issue comment` según corresponda. Antes de modificar:

- Consultar el contenido actual.
- Conservar el historial y contexto útil.
- Explicar qué campos se van a alterar.
- No reescribir criterios de aceptación aprobados unilateralmente.
- No cambiar el sprint, prioridad, responsable o estado de cierre sin autorización.

## 7. Inicio del trabajo y creación de rama

### 7.1. Condiciones previas

No empezar la implementación hasta que:

- La Issue esté identificada y aceptada.
- El alcance esté claro y aprobado.
- Se haya leído `AGENTS.md`.
- Se haya cargado `.opencode/skills/metodo-dawfs/SKILL.md` siguiendo las instrucciones de `AGENTS.md`.
- Se hayan revisado las decisiones relacionadas en `docs/DECISIONES.md`.
- Se haya comprobado que no hay trabajo local ajeno que pueda verse afectado.

Cuando la tarea implique seguridad, cargar también la skill `security-best-practices` conforme a `AGENTS.md` y a su regla de activación.

### 7.2. Actualizar la referencia de `develop`

Comprobar primero el estado de Git. Si el árbol de trabajo no está limpio, detenerse y no ocultar ni descartar cambios.

Actualizar las referencias remotas:

```bash
git fetch origin --prune
```

Crear la rama directamente desde `origin/develop`, no desde una rama local potencialmente desactualizada:

```bash
git switch --create feature/<NUMERO>-<slug-en-ingles> origin/develop
```

Antes de crearla, verificar que:

- El nombre cumple la convención del repositorio.
- No existe ya una rama local o remota con el mismo nombre.
- La Issue corresponde a esa rama.
- La base es `origin/develop`.

Si la rama ya existe, consultar su estado e historial. No sobrescribirla, borrarla ni reutilizarla para otra Issue sin autorización.

Tras iniciar el trabajo, actualizar el elemento de la Issue en el Project a la opción equivalente a `In progress`, solo si el campo y la opción existen y el cambio está autorizado por las reglas del equipo.

## 8. Implementación y control del alcance

Durante el trabajo:

- Seguir `metodo-dawfs` paso a paso.
- Mantener una Issue por rama y un PR principal por Issue, salvo decisión explícita del equipo.
- Implementar únicamente los criterios de aceptación aprobados.
- No aprovechar la tarea para refactorizaciones generales o cambios de arquitectura no solicitados.
- No modificar scripts, dependencias, versiones, contratos API, modelos, autenticación, permisos o estructura sin la aprobación indicada en `AGENTS.md`.
- No incluir datos reales de personas atendidas, trabajadores, información sanitaria ni otros datos personales en Issues, PR, commits, logs o pruebas.
- Usar datos ficticios y mínimos.
- Ejecutar las comprobaciones pertinentes y registrar los resultados reales.
- No afirmar que una prueba ha pasado si no se ha ejecutado y comprobado su salida.
- Si una comprobación de integración queda bloqueada por una dependencia externa, aplicar la excepción de commit local de `AGENTS.md` y no dar por verificada la subtarea completa ni lista para integrar.

Al completar cada unidad, revisar `git status`, las diferencias y los criterios de aceptación. Si se detecta una necesidad fuera del alcance, documentarla y solicitar una Issue o decisión separada.

## 9. Preparación y ejecución de commits

### 9.1. Revisión previa

Antes de preparar un commit:

```bash
git status --short
git diff --check
git diff
git diff --stat
```

Revisar también los archivos nuevos y no rastreados; `git diff` por sí solo no los muestra.

### 9.2. Selección de archivos

- Añadir únicamente los cambios del incremento aprobado y preservar lo que ya estuviera en el índice y fuera ajeno al incremento. Si no puedes aislarlo sin alterarlo, no hagas el commit y consulta.
- Preferir rutas explícitas en `git add`.
- No usar `git add .` ni `git add -A` indiscriminadamente.
- Revisar el área de staging después de añadir:

```bash
git diff --cached --check
git diff --cached
```

- Verificar que no se hayan incluido `.env`, credenciales, tokens, claves privadas, volcados de datos, ficheros personales, artefactos temporales o datos personales.
- No eliminar ni revertir cambios de terceros.

### 9.3. Mensajes de commit

Usar Conventional Commits en inglés, como exige `AGENTS.md`:

```text
<tipo>(<ámbito>): <descripción breve en inglés>
```

Ejemplos orientativos:

```text
feat(auth): add coordinator login
fix(visits): prevent overlapping assignments
test(auth): cover invalid credentials
docs(api): document authentication endpoints
```

No usar mensajes genéricos como `changes`, `update` o `fix`.

### 9.4. Autorización y ejecución

Antes de ejecutar `git commit`, comprobar que el incremento está autorizado y verificado según `AGENTS.md`, sin exigir una confirmación individual si el plan ya lo cubre. Después, comprobar el hash y el mensaje creados y comunicar ambos con los resultados y limitaciones de la verificación en **[COMPROBACIÓN]**.

## 10. Push de la rama

Antes del push:

1. Verificar rama actual y remoto.
2. Verificar que el árbol y los commits corresponden a la Issue.
3. Confirmar que no se pretende publicar secretos o datos sensibles.
4. Comprobar que la rama remota no contiene trabajo inesperado.
5. Obtener la autorización explícita requerida por `AGENTS.md`.

Publicar la rama:

```bash
git push --set-upstream origin <RAMA>
```

No hacer push a `develop` ni a `main`. No utilizar `--force` ni `--force-with-lease` como solución automática a un rechazo. Ante divergencias, consultar el estado remoto y explicar las alternativas antes de modificar el historial.

## 11. Creación del Pull Request

### 11.1. Validaciones previas

Antes de crear el PR:

- Confirmar que la rama de origen es la rama de la Issue.
- Confirmar que el destino es `develop`.
- Verificar que no existe ya un PR abierto para esa rama.
- Revisar el diff completo entre la rama y `develop`.
- Comprobar criterios de aceptación y pruebas.
- Comprobar que no hay cambios fuera del alcance.
- Verificar que el repositorio contiene la plantilla de PR vigente.

### 11.2. Relación inequívoca con la Issue

Cada PR de trabajo debe incluir un único bloque estructurado con la Issue que resuelve:

```markdown
## Issue vinculada
#123
```

Sustituir `123` por el número real. Si hay más de una Issue o la relación no es inequívoca, detenerse y pedir aclaración.

**No usar `Closes #123`, `Fixes #123` ni `Resolves #123` en los PR hacia `develop`.** GitHub interpreta los cierres automáticos de esas palabras clave cuando el PR se fusiona en la rama predeterminada. Como los PR de CUIDALIA se dirigen a `develop`, esas palabras clave no garantizan el cierre al fusionar en esa rama.

El bloque `## Issue vinculada` será la referencia estructurada que procesará el workflow específico de cierre de CUIDALIA.

### 11.3. Contenido mínimo del PR

La descripción debe contener:

```markdown
## Resumen
Qué se ha implementado y por qué.

## Issue vinculada
#123

## Criterios de aceptación
- [ ] Criterio 1
- [ ] Criterio 2

## Comprobaciones
- [ ] Tests ejecutados
- [ ] Lint ejecutado
- [ ] Revisión del diff realizada
- [ ] Revisión de seguridad realizada, cuando corresponda
- [ ] Documentación actualizada, si procede

## Cambios de datos o API
Indicar si se han modificado modelos, endpoints, contratos o migraciones.

## Riesgos y observaciones
Limitaciones, decisiones pendientes o aspectos que debe revisar el equipo.
```

No marcar comprobaciones como realizadas sin evidencia.

### 11.4. Crear el PR con `gh`

Después de la autorización explícita:

```bash
gh pr create \
  --repo OWNER/REPO \
  --base develop \
  --head <RAMA> \
  --title "<TITULO>" \
  --body-file <ARCHIVO_BODY_PR>
```

Usar la plantilla del repositorio cuando proceda y no sobrescribirla con un formato distinto. No crear un PR duplicado.

Tras crearlo:

- Consultarlo con `gh pr view`.
- Verificar base `develop`, rama origen, título y cuerpo.
- Añadir el PR al GitHub Project si corresponde y si aún no existe allí.
- Actualizar el elemento de la Issue y/o el PR al estado equivalente a `In review`, según el modelo real del tablero.
- Informar del número y URL del PR.

No marcar el PR como aprobado ni listo para fusionar por el mero hecho de haberlo creado.

## 12. Revisión del PR y resolución de comprobaciones

Usar GitHub CLI para consultar el estado:

```bash
gh pr view <NUMERO> --repo OWNER/REPO
gh pr diff <NUMERO> --repo OWNER/REPO
gh pr checks <NUMERO> --repo OWNER/REPO
gh run list --repo OWNER/REPO
```

Si es necesario esperar a comprobaciones:

```bash
gh pr checks <NUMERO> --repo OWNER/REPO --watch
```

Ante fallos:

1. Identificar el workflow, job y paso fallido.
2. Consultar la ejecución con `gh run view` y sus logs.
3. Determinar si el fallo se debe al código, al entorno, a permisos, a configuración o a un servicio externo.
4. Corregir únicamente dentro del alcance aprobado.
5. Volver a ejecutar las comprobaciones.
6. No ocultar fallos ni marcar el PR como listo mientras haya checks obligatorios fallidos o pendientes.

No solicitar aprobación automática ni usar `gh pr review --approve` para aprobar el propio trabajo. Las revisiones humanas deben seguir siendo humanas.

## 13. Cierre de Issues al fusionar en `develop`

### 13.1. Regla funcional

La Issue se cierra **solo cuando se confirma que el PR vinculado se ha fusionado en `develop`**. Abrir, aprobar, cerrar sin fusionar o fusionar hacia otra rama no cierra la Issue.

### 13.2. Limitación de las palabras clave nativas

No depender de `Closes #N` para PR dirigidos a `develop`: las palabras clave de cierre automático de GitHub se aplican a PR cuyo destino es la rama predeterminada. Consultar la documentación oficial si cambia la configuración del repositorio.

### 13.3. Workflow obligatorio de cierre

La automatización del repositorio debe incluir un workflow, por ejemplo:

```text
.github/workflows/close-issue-on-develop-merge.yml
```

Su contrato funcional es:

- Evento: `pull_request` con actividad `closed`.
- Condición: `github.event.pull_request.merged == true`.
- Condición: `github.event.pull_request.base.ref == 'develop'`.
- Leer el bloque `## Issue vinculada` del cuerpo del PR.
- Exigir exactamente una referencia válida a una Issue del mismo repositorio.
- Validar que el número existe y que la Issue está abierta.
- Cerrar la Issue mediante `gh issue close <NUMERO> --reason completed`.
- Añadir un comentario que identifique el PR fusionado y la rama destino.
- Actualizar el elemento de esa Issue en el Project al estado equivalente a `Done`, usando `gh project item-edit`.
- Registrar en los logs únicamente números, URLs y estados no sensibles.
- Ser idempotente: si la Issue ya está cerrada, no intentar cerrarla otra vez; verificar el resultado y finalizar correctamente.
- Si falta la referencia, hay varias referencias posibles, la Issue no existe o falla la autenticación, no cerrar otra Issue por aproximación. Fallar de forma visible y explicar el motivo.

El workflow debe usar GitHub CLI en sus pasos de interacción con GitHub. `gh` está disponible en los runners hospedados por GitHub; cada paso que invoque `gh` debe recibir un `GH_TOKEN` con los permisos necesarios.

Permisos mínimos orientativos para el job de cierre:

```yaml
permissions:
  contents: read
  pull-requests: read
  issues: write
```

Usar `GH_TOKEN: ${{ github.token }}` o `GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}` para cerrar la Issue. Para actualizar el Project personal, usar `GH_TOKEN: ${{ secrets.CUIDALIA_PROJECT_TOKEN }}` en un paso separado. No conceder `write-all`.

No usar `pull_request_target` para procesar código o contenido de PR no confiable. El workflow debe validar el texto de la Issue como datos, nunca ejecutarlo como shell ni interpolarlo sin sanitización.

**Importante:** el workflow que cierra la Issue debe actualizar el Project en el mismo flujo de ejecución. Los eventos generados por `GITHUB_TOKEN` no disparan de forma general nuevas ejecuciones de Actions; no depender de que un evento `issues.closed` generado por ese token inicie otro workflow.

### 13.4. Verificación después de la fusión

Después de la fusión:

```bash
gh pr view <NUMERO_PR> --repo OWNER/REPO
 gh issue view <NUMERO_ISSUE> --repo OWNER/REPO
 gh project item-list <NUMERO_PROJECT> --owner <OWNER> --format json --limit 1000
```

Comprobar:

- El PR está cerrado y tiene `mergedAt`.
- Su rama base era `develop`.
- La Issue vinculada está cerrada.
- El motivo de cierre es finalización del trabajo, no `not planned` ni duplicado.
- El elemento de la Issue está en el estado final correcto del Project.

Si el workflow falla tras fusionar el PR, no reabrir ni alterar la rama. Diagnosticar y ejecutar la recuperación manual con `gh issue close` y `gh project item-edit` solo con la autorización necesaria, dejando un comentario o evidencia de la recuperación.

## 14. Flujo de integración `develop → main`

La integración en `main` es un flujo distinto al PR de una Issue:

1. Comprobar que `develop` contiene el trabajo que se pretende publicar.
2. Consultar los PR, checks y estado de la rama.
3. Crear un PR cuyo origen sea `develop` y cuyo destino sea `main`.
4. Resumir el conjunto de cambios y la versión o hito que se publica.
5. Exigir las comprobaciones y revisiones establecidas por el equipo.
6. No cerrar de nuevo las Issues que ya se cerraron al fusionar sus PR en `develop`.
7. No fusionar ni publicar sin autorización expresa.

No crear tags, releases, despliegues o versionado automático hasta que el equipo defina esa política.

## 15. GitHub Actions: diseño y mantenimiento

La skill debe ayudar a diseñar, crear, revisar y operar Actions, pero no modificar workflows sin la autorización exigida por `AGENTS.md`.

### 15.1. Workflows objetivo

Estructura objetivo, sujeta a aprobación y al estado real del repositorio:

```text
.github/
├── ISSUE_TEMPLATE/
│   ├── feature.yml
│   ├── bug.yml
│   └── task.yml
├── PULL_REQUEST_TEMPLATE.md
└── workflows/
    ├── ci.yml
    ├── close-issue-on-develop-merge.yml
    ├── project-status-on-pr.yml
    └── security.yml
```

No crear todos los archivos de una vez si no son necesarios. Evitar duplicar funciones cubiertas por las automatizaciones nativas de GitHub Projects.

### 15.2. `ci.yml` — Integración continua

Objetivo: comprobar cada Pull Request hacia `develop` y las integraciones relevantes en `main`.

- Ejecutar backend y frontend en jobs independientes cuando sea razonable.
- Usar Node.js 24, acorde al stack aprobado de CUIDALIA.
- Usar `npm ci` en `server/` y `client/`, respetando sus lockfiles.
- Ejecutar únicamente scripts que existan en cada `package.json` y estén aprobados.
- Ejecutar lint, tests y build cuando estén configurados.
- No inventar scripts ni modificar `package.json` para hacer pasar CI sin autorización.
- No ocultar la ausencia de tests, lint o build: informar y proponer la configuración pendiente.
- Usar `actions/checkout` y `actions/setup-node` con versiones fijadas a SHA completo cuando se incorporen al workflow.
- Usar permisos mínimos, normalmente `contents: read`.
- Configurar `concurrency` para evitar ejecuciones redundantes sin cancelar una ejecución importante de forma inesperada.
- Mantener nombres de jobs de checks únicos y estables si se van a exigir en branch protection.

Las pruebas del backend deben respetar la configuración de base de datos de test aislada del proyecto. No apuntar jamás a datos de desarrollo o producción. No añadir servicios MongoDB en contenedor, dependencias de Mongo en memoria ni nueva infraestructura de test sin la aprobación prevista por `AGENTS.md`.

### 15.3. `project-status-on-pr.yml` — Estados del Project

Cuando el equipo lo apruebe, puede automatizar transiciones en el Project personal:

- PR abierto o convertido a ready for review → estado equivalente a `In review`.
- PR cerrado sin merge → no marcar la Issue como `Done`; devolverla al estado acordado o dejarla para decisión humana.
- PR fusionado en `develop` → el workflow `close-issue-on-develop-merge.yml` cierra la Issue y actualiza el Project a `Done`.

Comprobar el estado actual antes de modificarlo. No duplicar elementos del Project.

### 15.4. `security.yml` — Seguridad

Diseñar las comprobaciones de acuerdo con el stack y las skills de seguridad aprobadas:

- Revisión de dependencias y vulnerabilidades conocidas.
- Dependency Review para cambios de dependencias en PR, si está disponible para el repositorio y el plan.
- Escaneo estático cuando esté justificado y aprobado.
- Detección de secretos si está disponible y configurada.
- Permisos mínimos y acciones fijadas a SHA completo.

No hacer que un nuevo control bloquee merges sin acordar primero umbrales, falsos positivos, responsables y procedimiento de excepción.

### 15.5. Dependabot

Dependabot puede configurarse para actualizar dependencias npm de `client/` y `server/` y versiones de GitHub Actions. Antes de crear o modificar `.github/dependabot.yml`:

- Comprobar los lockfiles y el estado de los paquetes.
- Acordar frecuencia, agrupación y límite de PR.
- No fusionar automáticamente actualizaciones.
- Ejecutar CI en cada PR de Dependabot.

### 15.6. Seguridad de Actions

Todos los workflows deben:

- Declarar `permissions` explícitos y mínimos.
- Evitar `permissions: write-all`.
- Fijar las Actions externas a SHA completo, con comentario de la versión legible.
- No ejecutar contenido de Issues, PR, ramas o commits como comandos.
- No interpolar directamente texto controlado por usuarios en scripts shell.
- Usar variables para valores públicos y secretos solo para credenciales.
- No imprimir `GH_TOKEN`, PAT, claves ni contenido secreto.
- No exponer secretos a código de forks o PR no confiables.
- Evitar `pull_request_target` salvo necesidad excepcional, revisión de seguridad y aprobación explícita.
- Aplicar límites razonables de tiempo y concurrencia.
- No realizar despliegues, merges ni operaciones destructivas desde CI sin una política aprobada.

## 16. Configuración y operación de workflows con `gh`

Usar GitHub CLI para inspeccionar y operar Actions:

```bash
gh workflow list --repo OWNER/REPO
gh workflow view <WORKFLOW> --repo OWNER/REPO
gh run list --repo OWNER/REPO
gh run view <RUN_ID> --repo OWNER/REPO
gh run view <RUN_ID> --repo OWNER/REPO --log-failed
gh run watch <RUN_ID> --repo OWNER/REPO
gh run rerun <RUN_ID> --repo OWNER/REPO
gh run cancel <RUN_ID> --repo OWNER/REPO
```

Repetir o cancelar ejecuciones solo cuando se haya comprobado su causa y exista autorización si la operación tiene impacto. No volver a ejecutar un workflow fallido sin entender el fallo.

Para configurar secretos y variables, usar `gh secret` y `gh variable`. No leer el valor de secretos ni intentar extraerlos de GitHub.

Para disparar manualmente un workflow, usar `gh workflow run` solo si tiene `workflow_dispatch` y el usuario ha autorizado la operación.

## 17. Protección de ramas y reglas del repositorio

Las ramas `develop` y `main` deben protegerse mediante la configuración disponible en el repositorio.

Objetivos recomendados:

- Exigir PR para integrar cambios.
- Exigir los checks de CI relevantes.
- Resolver conversaciones de revisión antes de fusionar, si el equipo lo acuerda.
- Evitar force pushes y eliminación de ramas protegidas.
- Impedir pushes directos de trabajo a `develop` y `main`.
- Mantener revisión humana antes de fusionar.
- No permitir saltarse las reglas por defecto.

Consultar el estado con las capacidades de `gh ruleset`, `gh api` o los comandos de `gh` disponibles en la versión instalada. No modificar branch protection, rulesets ni permisos sin autorización expresa. No dar por configurada una protección solo porque la skill la recomiende: verificarla y reportar su estado real.

## 18. Recuperación de errores y excepciones

### Autenticación insuficiente

- Ejecutar `gh auth status`.
- Identificar si falta acceso al repositorio o el scope `project`.
- Indicar el comando de autorización adecuado, por ejemplo `gh auth refresh --scopes project`.
- No pedir ni copiar tokens al chat.

### Project no encontrado o ambiguo

- Listar Projects personales con `gh project list --owner @me`.
- Consultar vinculación y campos.
- Si hay más de un candidato, pedir que el usuario identifique el correcto.
- No crear un nuevo Project como solución automática.

### Campo u opción de estado inexistente

- Consultar `gh project field-list`.
- No crear ni renombrar campos u opciones.
- Dejar constancia del bloqueo y pedir aprobación para cambiar la configuración.

### Issue sin relación inequívoca en el PR

- No cerrar ninguna Issue.
- No inferir el número a partir del título, rama o texto libre si el bloque obligatorio falta o es ambiguo.
- Informar del PR y solicitar corrección o decisión del responsable.

### CI fallida

- Consultar `gh run view` y logs relevantes.
- Separar fallo de código, infraestructura, permisos y configuración.
- No desactivar el check ni rebajar umbrales para conseguir un resultado verde sin aprobación.

### Push rechazado o ramas divergentes

- No forzar el push.
- Inspeccionar `git status`, `git log` y el estado remoto.
- Explicar opciones y solicitar autorización antes de rebase, reset o resolución que pueda reescribir historia.

### Merge realizado pero Issue no cerrada

- Confirmar `mergedAt`, rama base y referencia del PR.
- Comprobar el workflow de cierre y sus logs.
- Si se requiere recuperación, verificar que la Issue correcta es la vinculada y cerrarla con `gh issue close` solo con la autorización aplicable.
- Actualizar el Project con `gh project item-edit` y verificarlo.
- No cerrar otras Issues relacionadas por aproximación.

## 19. Criterios de finalización de una Issue

Una Issue no está terminada por el mero hecho de que el código se haya modificado o de que exista un PR.

Para considerar completado el flujo:

- [ ] La Issue estaba aceptada y su alcance se respetó.
- [ ] La rama se creó desde `origin/develop` con la convención acordada.
- [ ] Las comprobaciones aplicables se ejecutaron y sus resultados están documentados.
- [ ] Los commits contienen solo cambios de la Issue y no incluyen secretos ni datos personales.
- [ ] La rama se publicó después de la autorización necesaria.
- [ ] El PR apunta a `develop` y contiene la referencia estructurada a la Issue.
- [ ] Los checks requeridos han pasado.
- [ ] La revisión humana se realizó según las reglas del equipo.
- [ ] El PR se fusionó en `develop`.
- [ ] El workflow cerró la Issue correcta tras el merge.
- [ ] El Project refleja el estado final acordado.
- [ ] La evidencia y documentación necesarias se actualizaron.

Si el PR sigue abierto, la Issue sigue abierta. Si el PR se cerró sin merge, la Issue no debe cerrarse como completada.

## 20. Formato de respuesta al usuario

Al iniciar una tarea, resumir:

- Repositorio, Issue y rama detectados.
- Estado actual de la Issue y del Project.
- Alcance y criterios de aceptación.
- Acciones que se proponen ejecutar.
- Operaciones que requieren autorización.

Durante el trabajo, informar de bloqueos reales y decisiones pendientes; no emitir mensajes de progreso vacíos.

Al finalizar, informar de:

- Issue y estado.
- Rama y commits realizados.
- Pruebas y comprobaciones ejecutadas, con resultado real.
- Push realizado o pendiente.
- URL y estado del PR.
- Estado de GitHub Actions.
- Estado del elemento del Project.
- Si la Issue se cerró, indicar que se cerró por el merge del PR en `develop`.
- Cualquier limitación o tarea pendiente.

Nunca afirmar que se ha creado, publicado, fusionado, cerrado o actualizado algo si no se ha verificado en GitHub.

## 21. Referencias oficiales

Consultar estas referencias cuando haya dudas sobre comandos, permisos o cambios de comportamiento. La documentación oficial prevalece sobre ejemplos antiguos de esta skill.

- GitHub CLI — `gh project`: https://cli.github.com/manual/gh_project
- GitHub CLI — `gh project item-add`: https://cli.github.com/manual/gh_project_item-add
- GitHub CLI — `gh project item-edit`: https://cli.github.com/manual/gh_project_item-edit
- GitHub CLI — `gh issue close`: https://cli.github.com/manual/gh_issue_close
- GitHub CLI — `gh pr create`: https://cli.github.com/manual/gh_pr_create
- GitHub CLI — `gh workflow` y `gh run`: https://cli.github.com/manual/gh
- GitHub Docs — vincular un PR a una Issue y palabras clave de cierre: https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/linking-a-pull-request-to-an-issue
- GitHub Docs — usar GitHub CLI en Actions: https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-github-cli
- GitHub Docs — `GITHUB_TOKEN` y eventos de Actions: https://docs.github.com/en/actions/concepts/security/github_token
- GitHub Docs — administrar Projects mediante la API: https://docs.github.com/en/issues/planning-and-tracking-with-projects/automating-your-project/using-the-api-to-manage-projects
- GitHub Docs — permisos y limitaciones de tokens personales: https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens
- GitHub Docs — protección de ramas: https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches

---

**Regla final:** automatizar las tareas repetitivas y verificables con `gh` y GitHub Actions, pero conservar la autoridad humana sobre los cambios de alcance, permisos, secretos, commits, publicaciones, revisiones y fusiones. La automatización debe hacer cumplir el proceso acordado, nunca sustituir las decisiones del equipo.
