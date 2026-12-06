## Introducción

En esta fase se definen los recursos humanos, tecnológicos y organizativos necesarios para llevar a cabo el desarrollo del MVP de **Cuidalia**, estableciendo los roles técnicos de cada integrante, la asignación de responsabilidades por módulo funcional, el stack tecnológico y la metodología de trabajo en equipo.

## 1. Las personas

### Roles técnicos

| Persona                | Rol      | De qué responde                                                                                                                                                                 |
|:---------------------- |:-------- |:------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Daniel Espinosa**    | Frontend | Arquitectura del cliente en React, maquetación responsive/PWA con Tailwind CSS, enrutamiento protegido por rol (`React Router`) e integración con la API.                       |
| **Irene Foncubierta**  | Backend  | Arquitectura del servidor en Node.js y Express, lógica de negocio, autenticación JWT, seguridad (middlewares, CORS, bcrypt) e integración con OpenRouteService.                 |
| **Pablo Reyes**        | Database | Modelado de esquemas y validaciones en Mongoose, administración del clúster en MongoDB Atlas, relaciones entre colecciones y datos de prueba (seed/mocks).                      |
| **Alejandro Espinosa** | QA       | Aseguramiento de la calidad, diseño y ejecución de pruebas unitarias e integración (Vitest, Jest y Supertest), validación de flujos del MVP y revisión de estándares de código. |

### Responsables por módulo del MVP

El MVP se divide en cuatro módulos pequeños que, en conjunto, cubren el recorrido completo de una sustitución: desde el acceso de la coordinadora hasta la aceptación por parte del trabajador. Esta división organiza el trabajo del equipo, pero **no amplía el alcance funcional del MVP**.

| Módulo                                                     | Requisitos (RF)        | Alcance                                                                                                                                                                                           | Responsable            | Apoyo                  |
|:---------------------------------------------------------- |:---------------------- |:------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |:---------------------- |:---------------------- |
| **Módulo 1: Autenticación y control de acceso**            | RF-01 (*Must*)         | Inicio de sesión con credenciales, gestión de la sesión y protección del acceso a las opciones permitidas según el rol del usuario.                                                               | **Daniel Espinosa**    | **Irene Foncubierta**  |
| **Módulo 2: Cuadrantes y servicios afectados**             | RF-02 y RF-03 (*Must*) | Consulta de los turnos y servicios programados, identificación de los servicios afectados por una baja y filtrado de los mismos para localizar los que necesitan una sustitución.                 | **Pablo Reyes**        | **Daniel Espinosa**    |
| **Módulo 3: Comprobación de disponibilidad de candidatos** | RF-04 (*Must*)         | Consulta y filtrado de trabajadores candidatos, descartando a quienes estén marcados como no disponibles o tengan conflictos de horario con el servicio que se debe cubrir.                       | **Irene Foncubierta**  | **Alejandro Espinosa** |
| **Módulo 4: Asignación y aceptación de la sustitución**    | RF-05 (*Must*)         | Selección y asignación de un candidato por parte de la coordinadora, visualización de la sustitución pendiente por parte del trabajador y aceptación para actualizar el estado de la sustitución. | **Alejandro Espinosa** | **Pablo Reyes**        |

Cada integrante tiene asignada la responsabilidad principal de un módulo y participa como apoyo en otro. La persona responsable coordina el desarrollo y seguimiento de su módulo; la persona de apoyo colabora en su implementación, revisión y resolución de bloqueos.

### Comunicación

Las normas de convivencia, toma de decisiones, canales de comunicación (WhatsApp para avisos rápidos, Discord para reuniones de seguimiento y GitHub para revisiones de código y gestión de tareas) quedan recogidas en el contrato del equipo:

- **Enlace al contrato de equipo:** [Contrato de equipo (`docs/CONTRATO.md`)](../CONTRATO.md)

## 2. La tecnología

### Stack, servicios y APIs

La arquitectura del sistema, el desglose de librerías con su justificación técnica y los límites operativos de los servicios gratuitos se encuentran detallados en la fase previa:

- **Enlace permalink a la viabilidad técnica:** [Fase 2 · Viabilidad técnica (Stack, servicios y APIs: L262-L309)](https://github.com/ifonlob/Cuidalia/blob/027d2283a9534456efeb7c926bc77fd4d8b117a8/docs/propuesta/02-viabilidad-tecnica.md#L262-L309)

#### Justificación del stack y corrección de feedback (A0.4)

Siguiendo las observaciones del feedback recibido, se ha especificado el por qué de cada tecnología y las restricciones de uso gratuito:

- **Frontend:**

  - `React Router`: Permite estructurar la aplicación como SPA sin recargas de página y gestionar rutas protegidas según el rol de usuario (coordinador, cuidador o familiar).
  - `Tailwind CSS`: Agiliza la maquetación de una interfaz accesible y reactiva para dispositivos móviles y escritorio sin redundancia de estilos.
  - `Vite`: Proporciona un entorno de desarrollo ultrarrápido con Hot Module Replacement (HMR) y empaquetado optimizado para despliegue.

- **Backend:**

  - `Express`: Framework minimalista y flexible sobre Node.js para estructurar la API REST mediante middlewares, modularizando rutas y autenticación.
  - `JSON Web Tokens (JWT)`: El access se envía en la cabecera `Authorization`. La autenticación mantiene estado: cada petición protegida comprueba una `AuthSession` revocable en MongoDB y el usuario asociado. La renovación usa un refresh opaco rotatorio en una cookie `HttpOnly`.
  - `bcrypt`: Hash de contraseñas; nunca se guardan en texto claro.
  - **Proxy `/api`:** El navegador utiliza el mismo origen en desarrollo y producción. No se requiere CORS para el MVP ni se depende de cookies de terceros. Véase [el contrato de RF-01](../DECISIONES.md).

- **Base de datos (MongoDB Atlas + Mongoose):**

  - `Por qué`: Mongoose aporta tipado estricto y validaciones de esquemas en servidor sobre la base de datos documental MongoDB.
  - `Límites gratuitos`: Nivel **M0 Sandbox** en MongoDB Atlas, que incluye **512 MB de almacenamiento compartido**, suficiente para el volumen de datos de prueba del MVP.

- **Servicios externos (OpenRouteService API):**

  - `Por qué`: Geocodificación y cálculo de distancias y tiempos de desplazamiento óptimos entre los domicilios de los dependientes y la ubicación de los cuidadores.
  - `Límites gratuitos`: Plan estándar gratuito con **2.000 peticiones diarias** y un máximo de 40 peticiones por minuto para cálculo de rutas, margen que cubre con amplitud el desarrollo, los tests y la defensa del proyecto.

### Herramientas de desarrollo

| Para qué             | Herramienta              | Justificación                                                                                                                         |
|:-------------------- |:------------------------ |:------------------------------------------------------------------------------------------------------------------------------------- |
| Editor de código     | VS Code                  | Entorno compartido con configuración común mediante extensiones oficiales de ESLint y Prettier para homogeneizar el estilo de código. |
| Entorno de ejecución | Node.js v20 LTS          | Misma versión fijada para todo el equipo para evitar discrepancias de compatibilidad y dependencias.                                  |
| Pruebas de API       | Postman / Thunder Client | Petición manual a los endpoints del servidor durante el desarrollo antes de conectarlos a las vistas.                                 |
| Tests de Frontend    | Vitest                   | Framework de tests unitarios rápido e integrado nativamente con Vite para verificar componentes de React.                             |
| Tests de Backend     | Jest y Supertest         | Pruebas de integración sobre las rutas, controladores y respuestas HTTP de Express.                                                   |
| Control de versiones | Git y GitHub             | Gestión del código mediante ramas, seguimiento de issues y revisiones de Pull Requests.                                               |

## 3. La gestión

### Tablero

La coordinación visual se gestiona mediante **GitHub Projects** asociado al repositorio:

- [Tablero de gestión de Cuidalia](https://github.com/ifonlob/Cuidalia/projects)
- **Flujo de trabajo por columnas:**
  - `Backlog`: Registro de ideas, requisitos funcionales pendientes y deuda técnica.
  - `Todo / Por hacer`: Tareas seleccionadas y estimadas para el sprint o hito activo.
  - `In Progress`: Tareas que un integrante del equipo está programando o documentando.
  - `In Review`: Tareas con Pull Request abierto que requieren revisión de código por otro compañero.
  - `Done`: Tareas aprobadas e integradas formalmente en la rama `develop`.
- **Trazabilidad:** Cada elemento del tablero nace de una Issue con asignación nominal y enlaza directamente con su rama de trabajo y Pull Request.

### Ramas

Se implementa una adaptación de GitFlow:

- `main`: Rama de producción. Solo almacena versiones estables, probadas y correspondientes a entregas finales.
- `develop`: Rama base de desarrollo e integración continua donde convergen las aportaciones del equipo.
- `Ramas de tarea`: Se ramifican siempre a partir de `develop` con prefijos según su cometido (`feat/`, `fix/`, `docs/`, `chore/`).
- **Reglas de protección:**
  - Tanto `main` como `develop` están protegidas desde la configuración del repositorio.
  - Quedan prohibidos los commits directos en ambas ramas.
  - Cualquier incorporación debe realizarse a través de un Pull Request dirigido a `develop`.
  - Todo PR requiere obligatoriamente al menos una revisión y aprobación (`Approve`) por parte de otro compañero antes de permitirse el merge.
  - Ningún miembro puede autoaprobar ni fusionar su propio PR.
  - Al completar un sprint o entrega oficial, se tramita un Pull Request desde `develop` hacia `main`.

### Estructura de carpetas

El proyecto se organiza bajo la estructura de monorepositorio requerida:

```text
Cuidalia/
├── client/                     # Código fuente de la aplicación frontend (React)
│   └── README.md               # Alcance del cliente y herramientas de interfaz
├── server/                     # Servidor backend y lógica de negocio (Node.js + Express)
│   └── README.md               # Documentación de endpoints, modelos y configuración
├── docs/                       # Documentación formal del proyecto
│   ├── CONTRATO.md             # Normas de convivencia, roles y canales del equipo
│   └── propuesta/              # Fases técnicas de la propuesta
│       ├── 00-brainstorming.md
│       ├── 01-problema.md
│       ├── 02-viabilidad-tecnica.md
│       ├── 03-objetivos-y-alcance.md
│       └── 04-recursos.md
├── .gitignore                  # Exclusiones de Git (node_modules, .env, temporales)
└── README.md                   # Portada del repositorio, problema, roles, stack y enlaces
```
