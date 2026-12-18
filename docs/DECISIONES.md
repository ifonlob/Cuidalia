# Decisiones del equipo

## 2026-11-30 · #99 · Conexión a MongoDB y composición del servidor

Se acordó concentrar el ciclo de vida de Mongoose en `server/src/config/db.js`, que expone `connectDB(uri)`, `disconnectDB()` y `checkDbHealth()`. `app.js` configura Express sin conectar ni abrir puerto `server.js` valida `MONGODB_URI`, conecta y solo después escucha. El controlador de salud consume `checkDbHealth()` y no importa Mongoose, de modo que las pruebas pueden verificar el 200 con conexión real y el 503 sin conexión abierta, sin mocks. Se descartaron acoplar el controlador a Mongoose y una fábrica de app con inyección por añadir acoplamiento o complejidad innecesaria para esta issue.

Ayuda de la IA: comparó las tres alternativas con los dos escenarios de prueba exigidos y revisó el arranque sin exponer la URI.

## 2026-12-01 · #113 · Comprobación de salud en la portada

Alejandro eligió consultar `GET /api/health` con `fetch` nativo dentro de un `useEffect` de `App.jsx`, con el estado inicializado en `«Consultando la API…»` y un `AbortController` en la limpieza del efecto para evitar el doble montaje de `StrictMode`. Se descartaron un servicio HTTP separado y un hook propio porque la issue solo necesita una llamada, el cliente aún no tiene estructura de servicios y crear carpetas nuevas requiere aprobación. Los mensajes visibles terminan en punto y cualquier respuesta distinta de `200`/`503` o con JSON inválido se muestra como `«No se ha podido consultar la API.»`.

Ayuda de la IA: comparó las tres ubicaciones posibles con su coste de estructura y con el comportamiento de `StrictMode` revisó el mapeo de respuestas contra los criterios de la issue.

## 2026-12-06 · #102 · RF-01 · Inicio de sesión, sesiones y autorización por rol

**Objetivo:** permitir que los usuarios con los roles `coordinador` y `cuidador` inicien sesión, utilicen las opciones que les corresponden y accedan únicamente a sus recursos autorizados. La autorización se comprobará en el backend.

Este registro establece las decisiones que vamos a aplicar a RF-01 y sus consecuencias para frontend, backend, datos y pruebas.

### Alcance de RF-01

Incluimos inicio y cierre de sesión, recuperación de la sesión tras recargar, renovación de credenciales, protección de rutas, autorización por rol y pertenencia, cuentas ficticias de demostración y controles de seguridad asociados.

Dejamos fuera el registro público, la recuperación de contraseña por correo, el rol familiar, MFA y la gestión completa de usuarios. Tampoco añadimos pantallas de administración de empresas, compatibilidad avanzada ni funcionalidades de otros requisitos.

### Resumen de decisiones

| ID  | Decisión                                                                              |
| --- | ------------------------------------------------------------------------------------- |
| D1  | Access JWT, refresh opaco rotatorio y sesión revocable persistida en MongoDB.         |
| D2  | Access de 15 minutos y sesión de siete días como máximo absoluto desde el login.      |
| D3  | Renovación automática centralizada, con concurrencia controlada y un único reintento. |
| D4  | Access en memoria y refresh exclusivamente en cookie `HttpOnly`.                      |
| D5  | Token CSRF sincronizado con la sesión y protección explícita del login.               |
| D6  | Acceso mediante `/api` bajo el mismo origen; el MVP no necesita CORS.                  |
| D7  | Límites temporales independientes por cuenta y por IP.                                |
| D8  | User mínimo, email globalmente único, bcrypt y sesiones separadas del usuario.        |
| D9  | Una empresa de demostración con pertenencia explícita mediante `companyId`.           |
| D10 | Revocación de la sesión en servidor y comprobación de su estado al autorizar.         |
| D11 | Zod en backend y React Hook Form con Zod en frontend.                                 |
| D12 | Helmet en la API y CSP donde se sirve el HTML del frontend.                           |

### D1. Estrategia de autenticación y modelo de sesión

#### Decisión

Utilizaremos un access token JWT de corta duración y un refresh token opaco, aleatorio y rotatorio. El access se enviará mediante `Authorization: Bearer …` el refresh permanecerá en una cookie `HttpOnly`.

Guardaremos el estado de cada sesión en MongoDB mediante un modelo separado, `AuthSession`. Su identificador aparecerá en el claim `sid` del access. El JWT también incluirá `sub`, `iat`, `exp`, `iss` y `aud`. Utilizaremos HS256 con un secreto criptográficamente aleatorio de al menos 32 bytes, exclusivo del servidor, y verificaremos explícitamente algoritmo, firma, emisor, destinatario y expiración.

Generaremos el refresh con 32 bytes aleatorios criptográficamente seguros. Persistiremos su huella SHA-256, no el token en claro. Conservaremos una relación verificable entre los refresh emitidos, su estado de uso y la sesión a la que pertenecen.

La renovación consumirá el token anterior una sola vez. La actualización debe ser condicional y atómica respecto a ese consumo y respetar el estado de revocación y caducidad. La reutilización confirmada de un refresh consumido de una sesión activa revoca esa sesión, sin afectar a las demás. Un valor aleatorio inválido no basta para revocar una sesión.

#### Por qué la hemos elegido

Hemos elegido separar el access y el refresh porque queremos distinguir la credencial utilizada en las peticiones normales de la credencial que permite mantener la sesión. Hemos mantenido JWT para seguir el planteamiento técnico del proyecto y aprender su creación y verificación, pero hemos preferido un refresh opaco porque no necesitamos que transporte información.

Hemos elegido guardar sesiones porque queremos poder revocarlas, detectar reutilización y definir un logout verificable. Consideramos asumible ese estado para el tamaño del MVP. También hemos valorado una única sesión opaca en cookie, que sería más sencilla, pero hemos conservado la línea JWT del reparto de trabajo. Reconocemos que nuestra solución tiene estado: utilizar JWT no convierte por sí solo el sistema en stateless.

#### Consecuencias y comprobación pendiente

El modelo de sesión y la trazabilidad de rotaciones serán un entregable explícito de Pablo e Irene. Guardar únicamente el hash actual no permite prometer detección de reutilización de todos los refresh anteriores.

El [acuerdo de persistencia](#persistencia-de-rf-01--102-y-122) fija la estructura para el consumo atómico. Probaremos firma y claims inválidos, token caducado, renovación correcta, consumo concurrente y reutilización. No utilizaremos `decode` como comprobación de autenticidad.

### D2. Expiración y duración máxima

#### Decisión

El access tendrá una duración de **hasta 15 minutos**: `exp = min(ahora + 15 minutos, fechaExpiracionSesion)`, expresada en segundos Unix sin redondear al alza. La sesión tendrá una duración máxima absoluta de **siete días desde el login**. Cada refresh rotado tendrá como fecha máxima de expiración la de esa sesión.

La rotación no reiniciará los siete días. La cookie tendrá como máximo el tiempo restante hasta la expiración de la sesión. El backend comprobará esa fecha tanto al renovar como al autorizar las peticiones protegidas.

El índice TTL acordado en el [mapa de datos](MAPA_DE_DATOS.md#authsession) limpiará los documentos caducados, pero no sustituirá la comprobación de expiración en la aplicación.

#### Por qué la hemos elegido

Hemos elegido quince minutos para limitar la vida de cada access sin obligarnos a pedir credenciales con demasiada frecuencia mientras se utiliza la aplicación. Hemos elegido siete días como duración máxima para la demo con datos ficticios porque queremos comprobar una experiencia de sesión persistente razonable.

Hemos fijado un límite absoluto porque no queremos que cada renovación mantenga indefinidamente una sesión sin un nuevo login. Entendemos que estos tiempos son una decisión de producto, no una regla universal de seguridad. Antes de utilizar la aplicación en puestos compartidos o con otros riesgos, revisaremos la duración y la necesidad de un cierre por inactividad.

#### Consecuencias y comprobación pendiente

Las pruebas cubrirán los límites temporales y una renovación próxima al séptimo día. Comprobaremos que un documento caducado sigue siendo rechazado aunque el proceso TTL todavía no lo haya eliminado. No añadiremos una prórroga deslizante de sesión en RF-01.

### D3. Renovación automática y recuperación de la sesión

#### Decisión

Centralizaremos las peticiones en una instancia Axios dedicada a la API de Cuidalia. En una petición protegida, solo `401` con `error.code: ACCESS_TOKEN_EXPIRED` permite renovar y reintentar la petición original **una sola vez**. Si otra petición ya renovó ese access, se reutiliza el nuevo access de la misma sesión en vez de iniciar otra rotación. La recuperación inicial tras recargar es independiente del interceptor.

Las peticiones concurrentes de una pestaña compartirán la misma promesa de renovación. Coordinaremos entre pestañas las operaciones sobre la cookie compartida con Web Locks y notificaremos cambios de autenticación con BroadcastChannel, según el [contrato HTTP de RF-01](RF-01-CONTRATO-HTTP.md#cliente-y-coordinación).

El arranque del frontend tendrá un estado `checking`. Tras recargar, recuperará el CSRF y solicitará un access antes de decidir si muestra la zona privada o el login.

No se renovará ante `403`, credenciales de login incorrectas ni errores del propio endpoint de refresh. Un fallo de red o `503` se distinguirá de una sesión inválida. Evitaremos interceptores duplicados y respuestas tardías que restablezcan el estado después del logout.

#### Por qué la hemos elegido

Hemos elegido la renovación automática porque queremos que la caducidad corta del access sea compatible con una navegación fluida. Hemos centralizado este comportamiento para que cada componente no tenga que resolver por su cuenta la autenticación y los reintentos.

Hemos incluido el control de concurrencia porque varias consultas pueden caducar a la vez, y una rotación estricta puede interpretar una segunda renovación como reutilización. También hemos incluido la recuperación inicial para que una recarga no expulse al usuario mientras estamos comprobando su sesión. Consideramos parte del comportamiento correcto distinguir un fallo temporal de conexión de la necesidad real de volver a identificarse.

#### Consecuencias y comprobación pendiente

FE-2 incluirá arranque, renovación, concurrencia, limpieza de interceptores y coordinación con logout. Probaremos varias peticiones simultáneas, dos pestañas, un refresh rechazado y una respuesta que llegue después del cierre. Los rechazos de autenticación deben ocurrir antes de ejecutar la operación de negocio, evitando efectos duplicados al reintentar.

### D4. Almacenamiento del access token

#### Decisión

Mantendremos el access únicamente en memoria, con una única fuente de verdad para el estado de autenticación. `AuthContext` expondrá el usuario público, el estado de sesión y las acciones necesarias.

No persistiremos access ni refresh en `localStorage`, `sessionStorage` o IndexedDB. El refresh se entregará exclusivamente mediante cookie `HttpOnly`, nunca en el cuerpo JSON del login o de la renovación.

#### Por qué la hemos elegido

Hemos elegido memoria para reducir la persistencia de credenciales accesibles a JavaScript y evitar que el access quede almacenado después de terminar su uso. Hemos aceptado que desaparezca al recargar porque el flujo de recuperación de sesión de D3 resuelve ese comportamiento.

No consideramos que esta decisión nos haga inmunes a XSS. Sabemos que un script malicioso activo puede interferir con las peticiones o actuar en nombre del usuario. Por eso hemos combinado el almacenamiento con prevención de XSS, cabeceras, expiración y revocación. También queremos que el frontend utilice el rol para presentar la navegación, sin convertir ese estado en la autoridad que concede permisos.

#### Consecuencias y comprobación pendiente

Comprobaremos que no se escriben tokens en almacenamiento persistente, registros o URLs. La limpieza de sesión eliminará el access, el usuario y los datos privados mantenidos en memoria. Una recarga deberá recuperar la sesión sin almacenar el access en disco.

### D5. Protección frente a CSRF

#### Decisión

Utilizaremos un **synchronizer token**: un token CSRF aleatorio asociado a `AuthSession`, entregado por JSON y enviado en `X-CSRF-Token` cuando se renueve o cierre la sesión.

El login correcto devolverá el CSRF y `sessionId` junto al access y al usuario público. Después de una recarga, `GET /api/auth/csrf` recuperará el CSRF y `sessionId` de una sesión activa mediante la cookie. Este endpoint no exigirá access, no rotará credenciales y responderá con `Cache-Control: no-store`. El CSRF se mantendrá estable durante esa sesión.

`POST /api/auth/refresh` y `POST /api/auth/logout` exigirán origen permitido. Antes de modificar una sesión activa comprobada mediante la cookie, validarán también el CSRF de esa sesión. D10 recoge el cierre idempotente cuando no hay sesión activa y el rechazo sin mutación cuando la cookie identifica otra sesión.

El login exigirá JSON, la cabecera obligatoria `X-Cuidalia-Client: web` y un `Origin` permitido. Rechazará origen ausente, `null` o ajeno. Compararemos el origen con el origen público configurado del frontend, no con el `Host` interno de Express detrás del proxy.

Las rutas de negocio se autenticarán exclusivamente con bearer. No aceptarán automáticamente la cookie de refresh como alternativa al access, y los métodos GET no producirán cambios de negocio.

#### Por qué la hemos elegido

Hemos elegido un token sincronizado porque ya vamos a persistir sesiones y podemos vincular la comprobación a ese estado. Queremos una defensa cuyo funcionamiento podamos seguir desde el frontend hasta el servidor y probar de forma explícita.

Hemos considerado double-submit, pero no necesitamos introducir otra cookie legible por JavaScript para este flujo. Si cambiáramos a ese patrón, utilizaríamos una variante firmada y ligada a la sesión. Hemos protegido también el login para no dejar una entrada distinta fuera del diseño. No tratamos la cabecera personalizada como un secreto ni consideramos suficientes por sí solos `SameSite` o las cabeceras CORS.

#### Consecuencias y comprobación pendiente

BE-7 incluirá emisión, recuperación y validación del CSRF, además de la defensa del login. Las pruebas reproducirán las cabeceras requeridas y comprobarán tokens ausentes, incorrectos o de otra sesión. La recuperación inicial no debe introducir una dependencia circular que exija access para obtener el CSRF necesario para renovarlo.

### D6. CORS, cookies y topología de despliegue

#### Decisión

Utilizaremos rutas relativas `/api/…` y mantendremos frontend y API bajo el mismo origen visto por el navegador, tanto en desarrollo como en producción. El proxy de Vite ya cubre desarrollo; en producción comprobaremos que el origen público de Vercel reenvía `/api` a Render por HTTPS. El proxy de Vite no se aplica automáticamente al despliegue.

La cookie de refresh tendrá:

| Atributo   | Configuración                                                             |
| ---------- | ------------------------------------------------------------------------- |
| `HttpOnly` | Activado.                                                                 |
| `Secure`   | Activado en producción con HTTPS configuración local compatible con HTTP. |
| `SameSite` | `Lax`.                                                                    |
| `Path`     | `/api/auth`.                                                              |
| `Domain`   | Omitido.                                                                  |
| Caducidad  | Como máximo, la fecha de expiración absoluta de la sesión.                |

El MVP no necesita CORS para este flujo. Una futura separación de orígenes exigiría una nueva decisión antes de habilitar una allowlist exacta por entorno, credenciales y las cabeceras necesarias; nunca se usaría `*` ni se reflejaría cualquier origen recibido.

El acceso directo desde un frontend `*.vercel.app` a una API `*.onrender.com` es entre sitios distintos y no encaja con esta cookie `Lax`. Mantener ese acceso obligaría a revisar la decisión, las cookies de terceros y su funcionamiento real.

#### Por qué la hemos elegido

Hemos elegido un mismo origen porque queremos reducir diferencias entre desarrollo y producción y simplificar la configuración de cookies. Hemos aprovechado el proxy existente para conservar un contrato estable de URLs, pero hemos hecho explícito el trabajo de producción para no dar por resuelto un comportamiento que todavía debe configurarse.

Hemos preferido esta topología a depender de cookies entre sitios distintos porque queremos un flujo predecible en los navegadores de la demo. Si necesitamos CORS, lo limitaremos a nuestros orígenes. Entendemos que CORS controla el acceso del navegador a respuestas y no sustituye la autenticación, la autorización ni la protección CSRF.

#### Consecuencias y comprobación pendiente

Al inicio del Sprint 2, Alejandro y el equipo validarán el proxy de producción como tarea explícita de #102. En un navegador real y con HTTPS verificarán el origen público de `/api`, la transmisión de las cabeceras requeridas y la emisión, rotación y eliminación de la cookie `HttpOnly`, `Secure`, `SameSite=Lax` y `Path=/api/auth`. La evidencia final de login, recarga, refresh y logout se completará cuando estén disponibles esos endpoints. Supertest no sustituye esta comprobación.

### D7. Limitación de intentos de login

#### Decisión

Aplicaremos controles temporales independientes con valores iniciales que deberán probarse:

| Control                        | Umbral inicial                           |
| ------------------------------ | ---------------------------------------- |
| Email normalizado              | 10 fallos en 15 minutos.                 |
| IP                             | 50 solicitudes de login en 15 minutos.   |
| Respuesta al superar un límite | `429`, mensaje genérico y `Retry-After`. |

El control por email se aplicará tanto a identificadores existentes como inexistentes. No utilizaremos únicamente una clave combinada `IP:email` ni bloqueos permanentes.

Conservaremos un tratamiento adecuado de IPv6 y configuraremos `trust proxy` según los proxies reales. Para una única instancia de demo, podremos utilizar contadores en memoria, documentando su reinicio con el proceso. Varias instancias requerirían un almacén compartido.

#### Por qué la hemos elegido

Hemos elegido separar cuenta e IP porque queremos limitar tanto los ataques a una cuenta desde varias direcciones como los intentos dirigidos a muchas cuentas desde una misma dirección. Hemos optado por bloqueos temporales para reducir el abuso sin crear un bloqueo permanente que otra persona pueda provocar.

Hemos fijado umbrales iniciales moderados porque varios miembros del equipo podemos compartir la IP del instituto. Queremos ajustar los límites con esa situación real, no copiarlos sin comprobarlos. Hemos mantenido la solución de demo sencilla y no hemos añadido Redis únicamente para RF-01.

#### Consecuencias y comprobación pendiente

Probaremos `429`, recuperación tras la ventana, mensajes uniformes y varias cuentas desde una misma IP. Verificaremos que la configuración del proxy no agrupa incorrectamente a todos los usuarios ni permite suplantar su IP mediante cabeceras no confiables.

### D8. Modelo mínimo de User y contraseñas

#### Decisión

Utilizaremos identificadores en inglés y conservaremos los valores funcionales de rol establecidos en el proyecto:

| Campo                    | Función                             |
| ------------------------ | ----------------------------------- |
| `_id`                    | Identificador del usuario.          |
| `name`                   | Nombre mostrado.                    |
| `email`                  | Identificador de login normalizado. |
| `passwordHash`           | Hash de contraseña.                 |
| `role`                   | Enum `coordinador` o `cuidador`.    |
| `companyId`              | Empresa asignada por el servidor.   |
| `isActive`               | Estado de acceso de la cuenta.      |
| `createdAt`, `updatedAt` | Fechas de creación y modificación.  |

El email será globalmente único y se normalizará de forma consistente en seeds y login. Pospondremos `phone` y los campos de `caregiverProfile` hasta que una funcionalidad los necesite.

Mantendremos bcrypt, con coste inicial 12 sujeto a medición. Rechazaremos contraseñas que excedan 72 bytes UTF-8 sin truncarlas y no aplicaremos `trim`, minúsculas ni otras transformaciones a la contraseña. La creación del hash tendrá una única responsabilidad clara.

Construiremos un objeto público explícito para las respuestas. No devolveremos el documento de usuario completo ni hashes, refresh o metadatos internos. Las sesiones permanecerán separadas en `AuthSession`.

#### Por qué la hemos elegido

Hemos elegido un modelo pequeño porque queremos cubrir la autenticación sin anticipar perfiles y pantallas que no forman parte de RF-01. Hemos incluido empresa y estado activo porque nos permiten aplicar las reglas de acceso y rechazar una cuenta desactivada sin borrar sus relaciones.

Hemos elegido email único global porque nuestro formulario identifica a la persona con email y contraseña y no incluye selección de empresa. Hemos mantenido bcrypt por coherencia con la propuesta técnica, teniendo en cuenta sus límites y midiendo su coste. Hemos separado las sesiones porque una cuenta puede utilizarse desde varios navegadores y su ciclo de vida es diferente al de sus credenciales temporales.

#### Consecuencias y comprobación pendiente

`unique: true` declara un índice, no un validador de Mongoose. Probaremos duplicados con el índice ya creado, verificación correcta del hash, cuenta inactiva y ausencia de campos privados en respuestas. Los datos serán ficticios. Los campos públicos conservarán los mismos nombres en API, frontend y fixtures.

### D9. Empresa de demostración y pertenencia de recursos

#### Decisión

La demo representará una sola empresa, identificada de forma estable mediante `companyId`. El servidor asignará esa pertenencia en los datos iniciales. No implementaremos altas de empresas, selector de empresa ni administración multiempresa.

El coordinador accederá a recursos de su empresa. El cuidador accederá a los recursos de su empresa que, además, estén asignados a su usuario o dirigidos a él. El backend obtendrá identidad, rol y empresa del usuario autenticado no aceptará que el cliente determine su pertenencia.

Las consultas y modificaciones incorporarán las restricciones pertinentes. Una operación prohibida para el rol responderá `403`. Cuando el rol permite operar sobre ese tipo de recurso, un recurso ajeno y uno inexistente devolverán el mismo `404`, tanto en lectura como en modificación por identificador. Se devuelve `409` por un estado incompatible solo después de comprobar la pertenencia. Esto se aplica a la consulta y a la aceptación de propuestas en #107.

#### Por qué la hemos elegido

Hemos elegido una empresa porque queremos mantener la demo centrada en el recorrido de sustitución. Hemos conservado `companyId` explícito porque nos ayuda a expresar el ámbito de coordinación desde el principio y a evitar consultas que mezclen datos sin comprobar pertenencia.

Queremos distinguir dos preguntas: qué operación permite el rol y sobre qué recurso concreto puede actuar esa persona. Hemos elegido comprobar ambas en el servidor porque ocultar botones o filtrar resultados en React no protege los datos de la API. Podemos utilizar otra empresa únicamente en fixtures para comprobar el aislamiento sin desarrollar un producto multiempresa.

#### Consecuencias y comprobación pendiente

Las pruebas incluirán dos cuidadores de la misma empresa y recursos que no puedan consultar entre sí. También comprobaremos que coordinación no cruza el límite de empresa. Aplicaremos las restricciones a lecturas y modificaciones cuando se incorporen los endpoints de cada requisito.

### D10. Cierre de sesión y revocación

#### Decisión

`POST /api/auth/logout` solo revocará la sesión activa indicada por el cliente si la cookie identifica esa misma sesión y los controles son válidos. Después eliminará la cookie con el mismo nombre y alcance y devolverá `204 No Content`.

El middleware de autenticación comprobará en cada petición protegida:

1. Firma, algoritmo y claims obligatorios del access. Comprobará `exp` por separado según la precedencia de D11.
2. Existencia, vigencia y ausencia de revocación de la sesión `sid`.
3. Correspondencia entre la sesión y el usuario `sub`.
4. Existencia y estado activo del usuario.
5. Autorización actual por rol y pertenencia antes de la operación.

Así, las peticiones posteriores a una revocación confirmada rechazarán los access de esa sesión. No mantendremos además una blocklist individual de cada access.

El logout no exigirá un access vigente. Tras validar el origen y el cuerpo, con cookie ausente, desconocida o vinculada a una sesión ya cerrada, caducada o eliminada, limpiará la cookie y devolverá `204`. Si la cookie identifica otra sesión activa, devolverá `409 SESSION_MISMATCH` antes de validar su CSRF y no tocará ninguna sesión ni cookie. Solo si la sesión activa coincide se exige su CSRF; si falla, se devuelve `403` sin revocar ni borrar la cookie.

#### Por qué la hemos elegido

Hemos elegido revocar en el servidor porque queremos que cerrar sesión signifique que sus credenciales dejan de dar acceso a la API. Borrar únicamente la cookie no invalida una copia que otra persona conserve, y revocar solo el refresh tampoco elimina la validez criptográfica de un access ya emitido.

Hemos elegido comprobar `sid` porque la sesión ya existe para controlar la renovación. Consideramos asumible la consulta adicional y preferimos una regla que podamos demostrar: tras revocar una sesión, sus credenciales anteriores se rechazan. Hemos evitado una segunda lista de access revocados porque duplicaría el mecanismo de control.

#### Consecuencias y comprobación pendiente

FE-4 limpiará access, usuario y datos privados, y evitará que un refresh tardío restaure el estado. Si falla la comunicación, no presentaremos la revocación remota como confirmada. Probaremos access y refresh antiguos después del logout, cierre repetido y cierre con access caducado.

### D11. Validación y contrato de errores

#### Decisión

Validaremos cuerpos, parámetros y query strings en el backend mediante Zod. En el frontend utilizaremos React Hook Form con Zod para facilitar la entrada y mostrar errores.

El login aceptará únicamente `email` y `password`, ambos strings y con tamaños limitados. Rechazaremos estructuras inesperadas y utilizaremos el resultado validado del esquema. Construiremos consultas con los campos permitidos, sin pasar objetos recibidos directamente a MongoDB.

Mantendremos este contrato:

| Situación                               | Respuesta                                        |
| --------------------------------------- | ------------------------------------------------ |
| Cuerpo, tipos o campos incorrectos      | `400` y errores de validación seguros.           |
| Credenciales incorrectas                | `401 INVALID_CREDENTIALS` y mensaje genérico.    |
| Sesión o credencial no válida           | `401` y código estable según la aclaración de D11. |
| Operación prohibida para el rol         | `403`.                                           |
| CSRF incorrecto                         | `403` con código distinguible para el cliente.   |
| Recurso inexistente o ajeno por ID     | `404`, idéntico para ambos casos.                 |
| Recurso autorizado en estado incompatible | `409`, después de comprobar pertenencia.     |
| Logout dirigido a otra sesión activa | `409 SESSION_MISMATCH`, sin mutación ni datos de la otra sesión. |
| Límite de intentos superado             | `429`.                                           |
| Fallo inesperado                        | Error controlado sin stack ni detalles internos. |

El login mantendrá un mensaje uniforme para cuenta inexistente, contraseña incorrecta y cuenta desactivada. Evitaremos diferencias grandes de tiempo, incluyendo una comparación con un hash ficticio cuando no exista la cuenta. Los errores temporales de disponibilidad no se tratarán como credenciales inválidas.

#### Por qué la hemos elegido

Hemos elegido validar en ambos lados porque queremos ayudar al usuario sin depender de su navegador para proteger la API. Hemos utilizado la misma herramienta de esquemas para mantener criterios comprensibles, pero hemos evitado crear un paquete compartido o reorganizar el proyecto solo por dos campos.

Hemos definido los errores antes de integrar porque frontend y backend necesitan distinguir entrada incorrecta, sesión caducada, permiso insuficiente y fallo temporal. Queremos ofrecer mensajes útiles sin revelar qué cuentas existen ni detalles internos. También sabemos que validar el formato de un identificador no autoriza a consultar su recurso.

#### Consecuencias y comprobación pendiente

Utilizaremos `register` para inputs HTML normales cuando sea suficiente. Probaremos entradas malformadas, objetos donde se esperan strings y los errores definidos. Las políticas de creación de contraseñas no se aplicarán al login de forma que impidan utilizar credenciales válidas existentes.

### D12. Helmet, cabeceras y CSP

#### Decisión

Aplicaremos Helmet en Express y configuraremos sus cabeceras según el entorno. Revisaremos protección frente a interpretación incorrecta de contenido, inserción en marcos y política de recursos.

La CSP de la aplicación se enviará donde se sirve el HTML de React. Limitaremos scripts y conexiones a los orígenes necesarios, utilizaremos `object-src 'none'` y `frame-ancestors 'none'`, y ajustaremos imágenes, fuentes y estilos a los recursos reales.

La configuración de desarrollo contemplará Vite y su recarga, sin debilitar la política de producción para hacer funcionar el entorno local.

#### Por qué la hemos elegido

Hemos elegido Helmet porque nos permite establecer una base consistente de cabeceras y revisar su configuración desde el inicio. Hemos tratado por separado la API y el documento HTML porque queremos proteger la página real que ejecuta el navegador una CSP enviada únicamente con respuestas JSON de Express no configura automáticamente una página alojada en otro servicio.

Hemos preferido una política ajustada a nuestros recursos porque queremos detectar dependencias y permisos innecesarios. No consideramos Helmet una sustitución de la validación, autorización o prevención de XSS. Queremos comprobar tanto la presencia de las cabeceras como su efecto sobre la aplicación desplegada.

#### Consecuencias y comprobación pendiente

Probaremos el build de producción en navegador: login, recarga, refresh, logout y carga de recursos. Supertest verificará respuestas y cabeceras del servidor, pero complementaremos esa suite con una comprobación real de cookies, CORS y CSP.

### Contrato mínimo de endpoints

El [contrato HTTP de RF-01](RF-01-CONTRATO-HTTP.md#endpoints) es la referencia de rutas, peticiones, respuestas, cookies y pruebas de integración. El frontend utiliza las respuestas para presentar la navegación; los permisos se comprueban en el servidor antes de cada operación protegida.

### Dependencias y organización

Añadiremos únicamente las dependencias necesarias para el diseño: las bibliotecas previstas de JWT, bcrypt, cookies, validación, limitación y cabeceras en el servidor; Axios, navegación y formularios en el cliente. No añadiremos `cors` al flujo de mismo origen del MVP.

Comprobaremos versiones compatibles con Node.js 24 y con los paquetes existentes al implementar, y actualizaremos el lockfile de cada proyecto. No copiaremos versiones mayores antiguas del documento de reparto sin verificarlas.

No añadiremos TanStack Query, date-fns o Lucide únicamente para implementar login. Los scripts actuales ya utilizan las opciones nativas de Node para cargar el entorno y vigilar cambios RF-01 no justifica duplicarlas con dotenv o nodemon. Mantendremos JavaScript con módulos ES y los proyectos independientes `client/` y `server/`.

### Criterios de comprobación pendientes

La implementación deberá aportar evidencia de los siguientes comportamientos:

- Login válido para ambos roles y navegación correspondiente.
- Credenciales incorrectas con respuesta genérica.
- Rechazo de tokens con firma, algoritmo, emisor, destinatario o expiración incorrectos.
- Rechazo de sesión revocada, caducada o no correspondiente al usuario.
- `403` para operaciones de otro rol.
- Aislamiento entre dos cuidadores y entre empresas en fixtures.
- Recuperación de una sesión al recargar sin persistir el access.
- Renovación correcta y rechazo de reutilización conforme a D1.
- Concurrencia en una pestaña y coordinación entre pestañas.
- Rechazo de access y refresh anteriores tras logout confirmado.
- Logout repetido y logout con access caducado.
- Rechazo de CSRF ausente, incorrecto o perteneciente a otra sesión.
- Rechazo del login que incumpla origen, JSON o cabecera obligatoria.
- Activación y recuperación de los límites de login.
- Ausencia de contraseñas, hashes, secretos internos y refresh tokens en respuestas JSON access y CSRF únicamente en las respuestas del flujo de autenticación autorizado ninguna credencial en registros.
- Funcionamiento real de cookies y cabeceras en el entorno de despliegue.

Utilizaremos Vitest y Supertest para el servidor y Vitest con Testing Library para el cliente. Las comprobaciones emplearán datos ficticios y una base de pruebas aislada. La prueba de navegador complementará las suites y no se sustituirá por comprobar únicamente los encabezados HTTP.

### Referencias técnicas

Estas fuentes respaldan los mecanismos y sus limitaciones los tiempos, umbrales y elecciones concretas anteriores son decisiones de diseño de Cuidalia.

- [Issue #102: RF-01](https://github.com/ifonlob/Cuidalia/issues/102).
- [Propuesta técnica del proyecto](https://github.com/ifonlob/Cuidalia/blob/main/docs/propuesta/02-viabilidad-tecnica.md).
- [Mapa de datos del MVP](https://github.com/ifonlob/Cuidalia/blob/main/docs/MAPA_DE_DATOS.md).
- [OWASP: REST Security](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html).
- [OWASP: Session Management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html).
- [RFC 9700: seguridad y rotación de refresh tokens](https://www.rfc-editor.org/rfc/rfc9700.html).
- [jsonwebtoken: firma y verificación](https://github.com/auth0/node-jsonwebtoken).
- [Node.js: generación criptográfica de valores aleatorios](https://nodejs.org/api/crypto.html).
- [Axios: interceptores](https://axios-http.com/docs/interceptors).
- [MDN: Web Locks](https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API).
- [OWASP: HTML5 Security](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html).
- [OWASP: prevención de CSRF](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html).
- [MDN: Set-Cookie](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie).
- [MDN: CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS).
- [OWASP: Authentication](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html).
- [express-rate-limit: configuración](https://express-rate-limit.mintlify.app/reference/configuration).
- [Express: aplicaciones detrás de proxies](https://expressjs.com/en/guide/behind-proxies/).
- [OWASP: almacenamiento de contraseñas](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html).
- [Mongoose: validación e índices únicos](https://mongoosejs.com/docs/validation.html).
- [MongoDB: índices TTL](https://www.mongodb.com/docs/manual/core/index-ttl/).
- [OWASP: Authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html).
- [Zod: validación de datos](https://zod.dev/basics).
- [React Hook Form: formularios y resolvers](https://react-hook-form.com/docs/useform).
- [Helmet: cabeceras de seguridad](https://helmet.js.org/).
- [MDN: Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP).

**Ayuda de la IA:** analizó la issue, la documentación y el estado del repositorio contrastó los mecanismos de seguridad con documentación primaria comparó alternativas y redactó este registro a partir de las decisiones de diseño acordadas por el equipo.

## Aclaración aprobada · #102 y #107 · Autorización y ciclo de sesión

Esta entrada concreta D1–D3, D5–D6 y D9–D11 sin sustituir el diseño original. La elección de `404` para recursos ajenos evita que una persona con el rol correcto distinga un recurso ajeno de uno inexistente. Para la demo se mantienen el JWT de acceso y la sesión revocable en MongoDB, una sola empresa y `/api` bajo el mismo origen. Una segunda empresa se usa solo en pruebas de aislamiento.

### Códigos `401` y precedencia (D11)

Adoptamos el [formato y los códigos del contrato HTTP](RF-01-CONTRATO-HTTP.md#errores-de-la-api). Este acuerdo sustituye el formato anterior con `status` en el JSON de error general; `/api/health` conserva su contrato particular. Distinguimos `ACCESS_TOKEN_INVALID`, para JWT inválido, de `SESSION_INVALID`, para una sesión o un usuario no válidos tras verificar el JWT, sin exponer cuál fue la causa interna.

En bearer, se verifica primero criptográficamente el JWT y se validan todos sus claims obligatorios (`exp` debe ser válido como dato, aunque su vencimiento se evalúe al final). Nunca se consulta la sesión usando `sid` o `sub` de un JWT no verificado. Tras comprobar el vínculo sesión–usuario, se comprueba primero la caducidad absoluta de sesión, después su revocación y el estado activo del usuario, y solo entonces el vencimiento del access. Si expiraron sesión y access, la respuesta es `SESSION_EXPIRED` mientras la sesión aún exista. La limpieza TTL no es una comprobación de autorización. Un fallo de base de datos no se convierte en un `401`.

### Pérdida de respuesta y concurrencia (D1, D3, D5 y D10)

- **Rotación en MongoDB:** en una sola actualización condicional, y solo sobre la misma sesión no revocada, no caducada, con la huella vigente esperada y por debajo del límite, se marca esa huella como consumida y se registra la nueva. La revocación hace una transición atómica e irreversible sobre esa misma sesión. No hay *upsert*, reactivación ni comprobación previa seguida de una escritura incondicional. Si la revocación se confirma primero, la renovación no puede escribir; si la rotación se confirma primero, el logout revoca la misma sesión, y las credenciales recién emitidas tampoco sirven en peticiones posteriores a la revocación. El [acuerdo de persistencia](#persistencia-de-rf-01--102-y-122) fija el historial incrustado y su límite.
- **Rotación confirmada, respuesta perdida:** no hay periodo de gracia ni reenvío del refresh nuevo. Si una nueva petición de renovación supera los [controles de refresh](RF-01-CONTRATO-HTTP.md#orden-de-controles-de-refresh) y presenta la huella consumida, se revoca la sesión y se devuelve `401 REFRESH_TOKEN_REUSED`. Una huella consumida que aún pueda vincularse a una sesión activa permite recuperar el CSRF o cerrar sesión con los controles de D5/D10; no vuelve a ser válida para emitir un access. `GET /api/auth/csrf` no modifica el estado. Una huella desconocida no obtiene CSRF ni afecta a ninguna sesión.
- **Cliente:** el fallo de red por sí solo no confirma una sesión inválida y no dispara otro refresh automático. Ante `REFRESH_TOKEN_REUSED`, el cliente elimina la sesión y los datos privados en memoria, vuelve al login y muestra «No se ha podido recuperar la sesión. Vuelve a iniciar sesión». Al iniciar el logout, deja de aceptar resultados y reintentos de la generación de sesión que está cerrando; descarta respuestas tardías aunque incluyan un access. La coordinación entre pestañas de D3 cubrirá también el cierre: las demás pestañas invalidarán esa generación y limpiarán el estado sin compartir credenciales. Un `Set-Cookie` tardío nunca podrá reactivar una sesión revocada. Si el servidor no confirma el logout, el cliente no lo presenta como revocación remota confirmada.

### Comprobaciones añadidas

- Con reloj controlado, tanto al emitir inicialmente como al renovar, el JWT nunca supera el límite de sesión. Renovar cuando queda un minuto produce un access con `exp` en ese minuto; el refresh nuevo y su cookie no prorrogan los siete días. En el límite ambos quedan rechazados aunque el TTL no haya borrado la sesión.
- Probar `SESSION_EXPIRED` con un JWT de firma válida y ambos plazos agotados; un JWT no verificado no puede provocar una consulta por sus claims. El interceptor renueva solo ante `ACCESS_TOKEN_EXPIRED`; no lo hace con sesión expirada, revocada o con `403`.
- Simular rotación confirmada con respuesta perdida, nueva presentación del refresh consumido, revocación y regreso al login. Probar también el caso tras recargar, con recuperación de CSRF, y verificar que una huella desconocida o huérfana no produce revocaciones.
- Probar ambos órdenes de confirmación entre refresh y logout, incluido el cierre con la cookie anterior si la rotación ya ocurrió. Comprobar que ninguna respuesta tardía restaura la sesión en esa pestaña ni en otra. Probar logout repetido o sin sesión (`204`) y logout de sesión activa con CSRF ausente o inválido (`403`, sin cambios).
- En #107, comparar cuerpo y estado de las respuestas para propuesta ajena e inexistente al consultar o aceptar por ID; ambas dan `404`, sin cambios en la propuesta ni en la visita. Una propuesta propia no pendiente devuelve `409` al intentar aceptarla.

**Ayuda de la IA:** contrastó el contrato de diseño con la propuesta y las issues y documentó las decisiones aprobadas y sus pruebas previstas.

## Persistencia de RF-01 · #102 y #122

El equipo mantiene `User` mínimo y `AuthSession` separada de `User`: cada usuario puede tener varias sesiones con ciclos de vida independientes. Se usa `ObjectId` internamente y strings para identificadores en HTTP y en los claims `sub` y `sid`. El email se normaliza con `trim().toLowerCase()` sin reglas por proveedor. Es único globalmente porque el login no pide empresa. El hash de contraseña se genera explícitamente mediante una utilidad compartida, no en `pre('save')`, para evitar volver a aplicar bcrypt a un hash. Los detalles del esquema y las proyecciones están en el [mapa de datos](MAPA_DE_DATOS.md#modelos-de-rf-01).

La huella SHA-256 vigente y las huellas consumidas se guardan en la misma `AuthSession`: esto permite cambiar ambas y comprobar la vigencia en una sola escritura condicional, sin una colección adicional ni transacciones entre documentos. El CSRF se guarda recuperable, estable durante la sesión y excluido por defecto, porque el arranque tras recargar necesita devolver el mismo valor por el flujo autorizado. El refresh original nunca se persiste.

Se permiten exactamente **2.048 rotaciones exitosas** por sesión; emitir el refresh inicial no cuenta como rotación. La siguiente renovación válida que presenta la huella vigente revoca la sesión sin emitir otro access ni refresh. Tanto la comprobación del límite como la rotación o la revocación que corresponda se garantizan mediante escrituras condicionales atómicas. No se recorta el historial. El límite es configurable: 672 renovaciones representan una referencia de uso continuo cada quince minutos durante siete días, no un máximo real de peticiones. El margen cubre recargas y uso en varias pestañas sin permitir un historial ilimitado.

Pablo se ocupa de esquemas, índices, seeds, operaciones atómicas y pruebas de persistencia. Irene se ocupa de validación, JWT/refresh, endpoints, autorización y traducción de los resultados a HTTP. Ambos acuerdan las utilidades criptográficas para evitar duplicidades. Véase el [contrato interno de persistencia](RF-01-PERSISTENCIA.md).

El límite del historial no es un *rate limit*. El [acuerdo HTTP](#contrato-http-de-rf-01--102) fija el código público y el orden de los controles de refresh sin modificar la política de login de D7 ni el modelo de persistencia.

**Ayuda de la IA:** consolidó los acuerdos aprobados, actualizó las referencias al diseño físico y separó el contrato interno de las decisiones HTTP pendientes.

## Contrato HTTP de RF-01 · #102

Centralizamos Axios en `/api` bajo el mismo origen y definimos un usuario público explícito. Así evitamos que React dependa del host interno, de documentos Mongoose o de los claims del JWT para decidir permisos. Adoptamos `{ error: { code, message, details? } }`, salvo en `/api/health`, porque el estado ya está en HTTP y el cliente necesita un código estable, no interpretar mensajes. Separamos JWT inválido de sesión inválida verificada y mantenemos la precedencia de D11 para no renovar sesiones caducadas o revocadas.

Mantenemos el `GET /csrf` de solo lectura para huella vigente o consumida de una sesión activa. Elegimos recuperar el CSRF también tras perder la respuesta de refresh para que el siguiente POST protegido pueda confirmar la reutilización. Limitamos por IP antes de buscar la sesión y contamos contra su cuota solo después de comprobar CSRF: protegemos el backend sin permitir que una petición con CSRF inválido agote la cuota de otra sesión. Un `429` no rota ni revoca. Reservamos `SESSION_ROTATION_LIMIT_REACHED` para la revocación confirmada por el límite absoluto de rotaciones.

Vinculamos el cierre pendiente a `sessionId` y exigimos que coincida con la sesión de la cookie. Si no coincide y esa sesión está activa, devolvemos `409 SESSION_MISMATCH` antes de CSRF, sin revocar ni modificar la cookie: un `204` podría interpretarse como una revocación confirmada que no podemos garantizar. El cliente descarta solo el cierre antiguo y vuelve a comprobar la sesión actual. Serializamos las operaciones sobre la cookie con Web Locks y notificamos cambios con BroadcastChannel para que dos pestañas no confundan una rotación estricta con una reutilización ni sobrescriban la cookie tras un cambio de cuenta. Documentamos la incompatibilidad en navegadores sin estas capacidades, en vez de renovar sin coordinación.

Los detalles y las pruebas previstas quedan en [RF-01-CONTRATO-HTTP.md](RF-01-CONTRATO-HTTP.md). No damos por implementados los endpoints ni por validado el proxy de producción.

**Ayuda de la IA:** contrastó el contrato de Dani con la persistencia y documentó las decisiones confirmadas en las rondas de revisión.

### Núcleo JWT compartido · #128

Compartimos la configuración, la verificación y la emisión del access entre BE-2, BE-3 y BE-4 para evitar duplicar la lógica criptográfica y no hacer que una subtarea dependa de que las otras estén terminadas. Mantenemos HS256 con `JWT_SECRET` en Base64 estándar y al menos 32 bytes aleatorios decodificados; el emisor y la audiencia son `cuidalia-api`. Al emitir, calculamos `exp` según D2 sin redondear al alza y no firmamos si la sesión ha vencido o si `exp` no es estrictamente posterior a `iat`. La verificación criptográfica y estructural no decide la caducidad efectiva: BE-3 aplica la precedencia del contrato HTTP.

Fijamos HS256, `iss` y `aud` como `cuidalia-api` y el máximo de 900 segundos en una política interna común. Del entorno solo cargamos el secreto; las utilidades no aceptan cambios de política del llamador.

### Identidad interna y autorización por rol (BE-3)

Separamos el usuario de la sesión. Tras completar la autenticación, asignamos a `req.user` solo `{ id, name, email, role, companyId }` a partir de la identidad comprobada en persistencia. Así podemos autorizar las operaciones y construir `UserPublic` para `/me` sin volver a consultar. En `req.auth` dejamos solo `{ sessionId }`, sin duplicar la identidad ni adjuntar credenciales o documentos de MongoDB.

Comprobamos el rol exclusivamente en `req.user.role`. Denegamos el acceso si falta la identidad y rechazamos al configurar la ruta una lista de roles vacía. La pertenencia se comprobará con consultas restringidas en cada operación de dominio, no en el middleware de rol. Reservamos `503` para fallos temporales de infraestructura reconocidos; los errores inesperados se tratan como `500` sin exponer detalles internos.

Después de leer el usuario volvemos a evaluar la caducidad de la sesión con el `expiresAt` ya leído y la hora actual, sin otra consulta. Si vence mientras esperamos la lectura, mantenemos la precedencia de `SESSION_EXPIRED` sobre los estados de usuario y access.

Las pruebas con MongoDB aislado confirmaron que `findSessionById` y `findUserById` propagan `MongoNotConnectedError` al cerrar la conexión. BE-3 lo devuelve como `503 SERVICE_UNAVAILABLE`, igual que BE-2. Los errores inesperados siguen siendo `500`; no se clasifican por sus metadatos HTTP ni por pertenecer genéricamente a Mongoose.

## 2026-12-06 · #136 · RF-01 · Persistencia de `User` y `AuthSession`

Pablo concentra los esquemas en `server/src/models/` y las operaciones concretas en `server/src/services/users.js` y `server/src/services/sessions.js`, sin repositorio genérico ni dependencia de Express. Las utilidades `normalizeEmail`, `isValidPasswordLength` y `verifyPassword` conservan exactamente la implementación de BE-2; `password.js` añade `hashPassword` con bcrypt coste 12 y rechazo de contraseñas de más de 72 bytes UTF-8 sin truncarlas.

Las operaciones construyen documentos desde campos permitidos y devuelven objetos planos con proyección explícita. `createSession` devuelve `_id`, `userId` y el `expiresAt` exacto solicitado. `findSessionById` devuelve `revokedAt: null` cuando la sesión está activa, para que BE-3 lo distinga de una revocada. `findSessionByRefreshHash` devuelve `match: 'current' | 'consumed'` y oculta `csrfToken` salvo `includeCsrf: true`. `rotateRefreshToken` devuelve `rotated`, `rotation_limited` o `not_applied` con un motivo distinguible; `revokeSession` devuelve `revoked` o `not_revoked` con motivo. Los errores de MongoDB se propagan sin convertirlos en ausencias.

Las pruebas de integración usan bases locales aisladas con prefijo `cuidalia_test_136_`, creadas y eliminadas solo por la suite. La URI base se toma de `MONGODB_TEST_URI` (por defecto `mongodb://127.0.0.1:27017`) y nunca de `MONGODB_URI`. El seed se ejecuta con `node --env-file-if-exists=.env src/seeds/run.js`, no añade scripts a `package.json` y es idempotente por email sin sobrescribir cuentas existentes.

La integración con `feat/be-2` exigirá resolver el conflicto de los tres ficheros de utilidades: se conserva esta versión, idéntica en normalización y longitud y superconjunto en `password.js`. Con `feat/be-3` solo se comparten las firmas de `findSessionById` y `findUserById`.

**Ayuda de la IA:** contrastó las firmas consumidas por BE-2 y BE-3, el mapa de datos y el contrato de persistencia; comparó embed/reference e índices y revisó las proyecciones y los límites de bcrypt.

## 2026-12-08 · #102 · QA-1 · Aislamiento entre cuidadores

Para cerrar QA-1 sin adelantar #107, se acordó añadir una prueba de contrato en `server/tests/resource-isolation.test.js` con dos empresas y usuarios ficticios, montando una ruta de prueba dentro del propio test con los middlewares reales `createAuthenticate` y `requireRole`. La consulta restringida replica el patrón de D9: el cuidador solo accede a recursos de su empresa asignados a él; el coordinador accede a los de su empresa; un recurso de otro cuidador, de otra empresa o inexistente produce el mismo `404 RESOURCE_NOT_FOUND`, sin revelar su existencia. No se crean rutas, modelos ni servicios de producción. La prueba demuestra la composición esperada y se complementará con las pruebas de endpoints reales de #103–#107.

Ayuda de la IA: contrastó el patrón con D9, revisó los middlewares reales y comprobó que la prueba usa solo datos ficticios y no amplía el MVP.

## 2026-12-11 · #103 · S3-01 · Periodo de consulta de Cuadrantes

Irene y Daniel acordaron que Cuadrantes abre en la semana actual en `Europe/Madrid`, del lunes a las 00:00 al lunes siguiente a las 00:00 (fin exclusivo), porque facilita la planificación semanal de coordinación. El frontend calcula ambos límites en el calendario de Madrid y envía `from` y `to` como instantes ISO 8601 en UTC (`Z`), en vez de enviar fechas de calendario, para que la API reciba límites inequívocos. Los instantes se guardan en UTC y la interfaz muestra los horarios en `Europe/Madrid`, con independencia de la zona del navegador.

Se incluyen los turnos que solapan total o parcialmente el periodo (`startAt < to` y `endAt > from`): un turno que empezó la noche anterior y sigue dentro del primer día aparece; si termina justo en `from`, no. La ruta y el DTO no se cierran con esta decisión. Véase el [borrador del contrato HTTP de RF-02](RF-02-CONTRATO-HTTP.md).

Ayuda de la IA: comparó fechas de calendario con instantes UTC y documentó ejemplos de medianoche, límites exclusivos y cambio de hora.

## 2026-12-11 · #103 · RF-02 · Persistencia de `Visit`

Alejandro eligió guardar `companyId` en cada `Visit`, junto con `startAt` y `endAt` como `Date` validados (`endAt > startAt`), referencias a `AssistedPerson` y al cuidador `User`, y un `status` inicial mínimo (`scheduled`), porque la consulta del cuadrante filtra por la empresa del coordinador y un periodo ordenando por `startAt`, y ese índice compuesto lo resuelve directamente. Descartó derivar la empresa desde `AssistedPerson` porque complicaría la consulta principal, y descartó guardar `affected` en S3 porque su representación corresponde a la decisión de Sprint 4. La coherencia de empresa entre visita, persona atendida y cuidador deberá garantizarse en la capa de persistencia, porque MongoDB no impone claves ajenas.

Ayuda de la IA: contrastó la propuesta con `MAPA_DE_DATOS.md`, la consulta de #103 y las referencias de diseño de esquemas e índices.

## 2026-12-11 · #103 · S3-01 · Contrato HTTP de consulta de Cuadrantes

Daniel eligió `GET /api/visits` con respuesta `{ "visits": [...] }` (lista vacía incluida como `{ "visits": [] }`). Cada visita expone `id`, `startAt`, `endAt`, `assistedPerson`, `caregiver` y `status: "scheduled"`, sin `companyId` ni documentos Mongoose. Si `populate` no encuentra una referencia válida de la misma empresa, el nombre se devuelve en `null` para no filtrar datos de otra empresa ni romper la consulta. El periodo máximo es de **32 días medidos por diferencia de instantes** (`to - from <= 32 × 24 × 60 × 60 × 1000 ms`) para cubrir meses completos con cambio de hora. El `400 VALIDATION_ERROR` con `details: [{ field, message }]` lo emite directamente el middleware de validación de visits, tras autenticación y autorización.

Ayuda de la IA: contrastó el DTO y los `null` con lo ya implementado en `listVisitsByCompanyInPeriod`, calculó el efecto del cambio de hora sobre el límite de 31 días y dejó el contrato listo para revisión de FE, BD y QA.

## 2026-12-12 · #103 · #159 · Enmienda del DTO de Cuadrantes: identificador del cuidador

Irene propuso desde la integración frontend de Cuadrantes (#164) incluir `caregiver.id` en el DTO de visitas, porque el frontend necesita agrupar las filas por cuidador sin usar el nombre como identidad. Daniel aceptó la enmienda mínima: `caregiver` pasa a ser `{ id, name }` solo cuando la consulta encuentra una referencia válida de la misma empresa con rol `cuidador`; en caso contrario sigue devolviendo `null`, sin exponer identificadores ajenos ni `companyId`. `assistedPerson` no cambia.

Ayuda de la IA: comprobó que el `populate` ya seleccionaba el `_id` del cuidador y limitó el cambio a la proyección de persistencia, al DTO HTTP, al contrato y a las pruebas que fijaban la forma anterior.

## 2026-12-11 · Plan de nueve sprints y rotación

El plan se revisó e integró en `develop` mediante la [PR #151](https://github.com/ifonlob/Cuidalia/pull/151). Conserva el reparto histórico de S1–S2 y organiza el traspaso de responsabilidades técnicas desde S3. Las asignaciones de [RF-02](PLANIFICACION_SPRINTS.md#seguimiento-de-rf-02-para-el-corte) ponen en práctica el primer cambio: Irene (FE), Daniel (BE), Pablo (QA) y Alejandro (BD). Las fechas y cargas de S4–S9 son la referencia de planificación; cada sprint confirma el compromiso según la capacidad real.

## 2026-12-13 · Conciliación para el corte del 16 de diciembre

- **Traspaso y dependencias.** El cierre administrativo de #102 y #146 se distingue de la aceptación completa de RF-01. El [informe de QA-1](RF-01-QA-1.md#pendiente-y-límites) conserva la UI y el proxy HTTPS pendientes con referentes y siguientes pasos. Pueden avanzar contratos, API y componentes independientes de S3; la puerta de salida de RF-02 requiere navegación y QA real. El traslado definitivo de pendientes se registra en las issues afectadas cuando se acuerde.
- **Estimación económica.** Las 367 horas del [plan integrado](PLANIFICACION_SPRINTS.md#2-calendario-general) sustituyen las 480 de la propuesta de seis iteraciones como base de cálculo. El [presupuesto](presupuesto.md) presenta una valoración académica con tarifas de referencia; un cambio de calendario o de esfuerzo obliga a recalcularla y las horas reales se registran aparte.
- **Revisión cruzada y CI.** [El contrato](CONTRATO.md#flujo-de-pull-requests-pr) aplica la prohibición de autoaprobar a las PR de Irene: revisa y aprueba otro integrante competente. La posible rotación de la revisión designada de las demás PR requiere confirmación del equipo. Las pruebas publicadas son locales hasta que se implante [#101](https://github.com/ifonlob/Cuidalia/issues/101); el criterio de CI queda pendiente.
- **Usabilidad.** El [protocolo propuesto](propuesta/03-objetivos-y-alcance.md#protocolo-de-medición-propuesto-para-sprint-8) registra clics, pasos funcionales y tiempo por separado. Queda por ratificar en [#108](https://github.com/ifonlob/Cuidalia/issues/108) antes de medir. No hay resultados de ese recorrido en este corte.

## 2026-12-15 · #165 · S3-13 · Plan de pruebas de RF-02

Pablo eligió un documento propio, [RF-02-PLAN-DE-PRUEBAS.md](RF-02-PLAN-DE-PRUEBAS.md), con una matriz de identificadores estables `QA-RF02-NN` agrupada por bloques y columnas ID, bloque, capa, seed, entrada, resultado esperado, issue y estado, para separar la preparación (#165) de la ejecución (#166/#167) y del cierre (#168). Descartó ampliar el informe de QA-1 y dejar la matriz dentro de la issue. El vocabulario de estado es cerrado: `Listo`, `Bloqueado`, `OK`, `Fallo` y `N/A`; #165 solo usa `Listo` y `Bloqueado`, con el motivo, y los resultados se registran en las issues de ejecución. Los casos que el seed no produce (desempate por `_id` con el mismo `startAt`, referencias que devuelven `null`, límite de 32 días y semana de cambio de hora de marzo de 2026) se verifican con fixture test-only, sin relajar `createVisit`; la semana del 21 al 27 de diciembre de 2026 queda fijada como periodo vacío de referencia.

Ayuda de la IA: contrastó las 11 comprobaciones del contrato con los datos reales de `server/src/seeds/quadrants.js`, localizó el periodo vacío y los casos no sembrables, comprobó que la semana del 14 al 20 de diciembre no sirve como vacío y comparó los formatos de informe existentes.

## 2026-12-15 · #166 · QA de API y permisos de RF-02

Para #166 se crea una suite QA independiente en `server/tests/` que cubre los bloques A–D y F de `docs/RF-02-PLAN-DE-PRUEBAS.md` contra la API real con MongoDB aislado mediante `test-database.js`, sin modificar `server/src/`. Los resultados por identificador se registran en `docs/RF-02-QA-API.md` y se resume la evidencia en la issue #166. Se descartan las comprobaciones manuales no versionadas y reutilizar las suites de #160 como evidencia, porque el plan exige independencia y reproducibilidad. Si la API devuelve `500` en lugar de `503` ante indisponibilidad de MongoDB, se registra como fallo/defecto sin tocar `server/src/`.

Ayuda de la IA: contrastó la propuesta con el criterio de independencia, revisó el aislamiento de `test-database.js` y comprobó el tratamiento actual de errores de Mongo en el controlador de visitas.

## 2026-12-15 · #168 · S3-16 · Cierre de RF-02 por bloqueo documentado

Pablo decidió cerrar el ciclo de RF-02 registrando la puerta de salida como bloqueada en [RF-02-CIERRE.md](RF-02-CIERRE.md), en lugar de forzar la aceptación de #103 antes del corte del 16/12/2026, porque #187 (login y navegación) no ha empezado, #101 (CI) sigue abierta, el PR #188 no estaba integrado y los 10 casos de interfaz no son ejecutables. Descartó dar #103 por aceptada con evidencias de rama y descartó fusionar el PR pendiente sin revisión humana para llegar al corte. El cierre documenta el resultado de los 51 identificadores, los bloqueos con responsable y siguiente paso, y el traspaso a S4. DEF-01 se registra como corregido e integrado en `develop` mediante el PR #189 (`41ae78d`), con la evidencia de QA pendiente: hay que re-ejecutar `QA-RF02-23`, actualizar `RF-02-QA-API.md` y verificar el cierre de #185.

Ayuda de la IA: contrastó el estado real de issues y PR con `gh`, revisó el diff de #189 contra el driver de MongoDB, detectó que la fusión del PR invalidaba el estado de DEF-01 previsto y comprobó que los recuentos de la matriz suman los 51 identificadores.

## 2026-12-15 · #167 · S3-15 · Evidencia parcial de QA UI de RF-02

Para #167 se crea una suite QA independiente de componente en `client/src/features/schedules/rf02-qa-ui.test.jsx` con Vitest y Testing Library sobre `SchedulesPage`, sin modificar `client/src/` de producción ni crear montajes temporales. Cubre QA-RF02-35 a QA-RF02-41 y la parte semántica de QA-RF02-42 con datos ficticios y una `visitsApi` controlada; los resultados se registran en `docs/RF-02-QA-UI.md`. La matriz conserva QA-RF02-35 a QA-RF02-44 en `Bloqueado` porque la aceptación exige navegador real desde la entrada normal y `client/src/App.jsx` todavía no tiene login, router ni navegación a Cuadrantes; QA-RF02-38 queda además condicionado por #185. Se descarta el montaje aislado en navegador porque no prueba la entrada real y exige código temporal. El bloqueo de `App.jsx` se registra en la issue de frontend #187.

Ayuda de la IA: contrastó la matriz con `SchedulesPage` y sus pruebas existentes, separó la evidencia de componente de la aceptación en navegador y comprobó que no se ampliara el alcance ni se tocara producción.

## 2026-12-18 · #101 · Integración continua del frontend y del backend

Para #101 se eligió GitHub Actions con un workflow `.github/workflows/ci.yml` que se ejecuta en los Pull Requests dirigidos a `develop`. Se acordó usar Node.js 24 desde `.nvmrc` y `npm ci` con los lockfiles existentes en dos jobs independientes: `client` ejecuta `npm run lint`, `npm test` y `npm run build`; `server` ejecuta `npm run lint` y `npm test`. Los pasos tienen nombre explícito y sin `continue-on-error` para que un fallo detenga el job y deje el check en rojo.

Como la suite del servidor usa MongoDB real aislado y el runner no lo incluye, se aprobó como excepción usar un contenedor efímero `mongo:8` como `services` únicamente en el job `server`, con `MONGODB_TEST_URI=mongodb://127.0.0.1:27017`. No se añade Docker a la aplicación ni infraestructura persistente, y las pruebas siguen usando sus bases aisladas con el prefijo de siempre. El workflow declara `permissions: contents: read`, no usa secretos ni `pull_request_target`, y fija `actions/checkout` y `actions/setup-node` a SHA completo.

Los checks propuestos para exigir en la protección de `develop` son `client` y `server`; no se modifica la protección de ramas hasta contar con autorización expresa del equipo.

Ayuda de la IA: revisó los scripts reales y los lockfiles de ambos proyectos, comprobó qué suites del servidor necesitan MongoDB, preparó el servicio efímero de CI y verificó los SHA de las acciones usadas.

## 2026-12-18 · S4-01 · RF-03 · Persistencia de bajas (`CaregiverAbsence`)

Irene, con revisión de Daniel, eligió en el objetivo de S4-01 representar las bajas de cuidadores como una colección independiente (`CaregiverAbsence`), con `companyId`, `caregiverId`, `recordedById`, `startAt` y `endAt` y timestamps, porque su ciclo de vida y su consulta (bajas de un cuidador por empresa e instante) son propios y no deben acoplar el documento `Visit` ni el perfil `User`. Descartó incrustar las bajas en `User`: la lista por cuidador puede crecer sin límite y la consulta de afectados necesita leerlas por empresa, cuidador e inicio.

El intervalo es semiabierto `[startAt, endAt)` en UTC (Europe/Madrid queda como zona de presentación), con `endAt` estrictamente posterior a `startAt` validado en el esquema, al estilo de `Visit`. No se guarda diagnóstico ni información clínica. El índice `{ companyId: 1, caregiverId: 1, startAt: 1 }` es no único y sin TTL: el ejemplo B1 admite bajas solapadas y el histórico se conserva para requisitos posteriores.

MongoDB no impone claves ajenas, así que `createAbsence` (`server/src/services/absences.js`) comprueba antes de escribir que el cuidador existe, es `cuidador`, está activo y pertenece a la empresa, y que el autor existe, es `coordinador`, está activo y pertenece a esa empresa; `companyId` y `recordedById` deben llegar del contexto de identidad verificado, no del cliente. Los rechazos de dominio llevan `code` (`REFERENCE_NOT_FOUND`, `REFERENCE_COMPANY_MISMATCH`, `INVALID_CAREGIVER_ROLE`, `INACTIVE_CAREGIVER`, `INVALID_AUTHOR_ROLE`, `INACTIVE_AUTHOR`) sin escritura; un fallo de MongoDB se propaga sin traducirse. La comprobación previa no es una transacción: una desactivación concurrente entre lectura y escritura puede dejar pasar una baja, limitación que deberán asumir o revalidar las operaciones futuras. El contrato completo para S4-02 y S4-11 está en [RF-03-PERSISTENCIA.md](RF-03-PERSISTENCIA.md).

Ayuda de la IA: aplicó el diseño autorizado en el objetivo de S4-01 al estilo de `Visit` y `createVisit`, verificó con MongoDB real el esquema, las referencias y el índice (suite `absence-persistence.test.js`) y redactó el contrato de persistencia y este registro.

## 2026-12-18 · S4-02 · RF-03 · Consulta de visitas afectadas por bajas

Irene, con revisión de Daniel, eligió implementar la consulta de afectados como `listVisitsAffectedByAbsences(companyId, caregiverId)` en `server/src/services/absences.js`, reutilizando las garantías de S4-01 y la proyección de `listVisitsByCompanyInPeriod` (RF-02). La operación lee primero las bajas del cuidador en la empresa —apoyada por el índice `{ companyId, caregiverId, startAt }`— y después consulta en una sola operación las visitas del cuidador en esa empresa que solapan alguna baja (`startAt < endAt` de la baja y `endAt > startAt` de la baja), con intervalos semiabiertos: las visitas adyacentes de B1 (`V2a`, que termina en el inicio de la baja, y `V3`, que empieza en su fin) quedan fuera y `V1` queda dentro. Al ser una única consulta sobre `Visit` con un `$or` de intervalos, una visita afectada por dos bajas solapadas se devuelve una sola vez, sin necesidad de deduplicar en memoria. Un cuidador sin bajas devuelve lista vacía y un fallo de MongoDB se propaga sin disfrazarse de lista vacía; si una visita incoherente referenciara un cuidador de otra empresa, su nombre se anula (`null`), con la misma defensa que RF-02. Quedan fuera el endpoint y el DTO HTTP (S4-10/S4-11) y la opción de filtro en Cuadrantes (S4-12).

Ayuda de la IA: aplicó el criterio de solape semiabierto de RF-02 al ejemplo B1, escribió primero las pruebas de límites, ámbito y deduplicación contra MongoDB real aislado y documentó este contrato; los casos límite del incremento 2 pasaron en la primera ejecución porque el diseño de una sola consulta ya los garantizaba, y quedaron como regresión.

## 2026-12-18 · S4-03 · RF-03 · Paquete de datos B1 repetible

Irene, con revisión de Daniel, eligió implementar el paquete de datos de S4-03 como `seedAbsences()` en `server/src/seeds/absences.js`, siguiendo el patrón de `demoUsers.js` y `quadrants.js`: se apoya en `seedQuadrants()` para usuarios, segunda empresa y personas, y siembra la matriz B1 (baja de Ana en la empresa demo con V1 afectada y V2a/V3 adyacentes no afectadas; copia de la baja en la segunda empresa para Carmen) con *find-or-create* por clave natural, escribiendo través de `createAbsence` y `createVisit` para no saltarse las garantías de S4-01 y S4-02. Descartó un script de borrado previo y recreación: destruir datos para resembrar no es repetible de forma segura contra una base equivocada, mientras que el *find-or-create* es un no-op en la segunda ejecución. El comando es el existente `node --env-file-if-exists=.env src/seeds/run.js` (desde `server/`), ejecutado de uno en uno; dos ejecuciones concurrentes podrían duplicar alguna pieza porque la clave natural no tiene índice único, limitación aceptada y documentada. La limpieza consiste en eliminar únicamente la base aislada creada para la prueba (la suite usa `cuidalia_test_136_*` y las borra al terminar); nunca se siembra ni se limpia una base compartida o de producción. La repetibilidad (mismos IDs en dos ejecuciones) está verificada en `tests/seed-absences.test.js`.

Ayuda de la IA: reutilizó el patrón *ensure* de los seeds de S3, conectó el paquete al comando de seed existente sin añadir scripts npm y documentó matriz, limpieza y limitación de concurrencia.

## 2026-12-18 · S4-04 · Cierre del traspaso S1-S3/RF-03

Irene, con revisión de Daniel, contrastó las issues #102, #103, #152, #158–#160, #164–#168, #181 y #101 con GitHub y con el historial local de `origin/develop`: todas figuran CLOSED y los PR #181/#188 MERGED con base `develop`. Ese cierre administrativo no equivale a aceptación plena (el cierre de RF-02, #168, documentó el bloqueo de su puerta de salida), y la navegación login→Cuadrantes de #187 llegó después, fusionada en `develop` (PR #196) pero no presente en la base de `feat/bajas-intervalos`. La reproducción ejecutable del traspaso quedó en `server/tests/s4-handover.test.js`: login real por HTTP de ambos roles y de las dos empresas, cuadrante restringido a coordinación, error genérico ante contraseña errónea e cuenta inactiva, y consulta directa de afectados de RF-03 con el paquete B1, sin tocar el Project. El paquete B1 de S4-03 sigue sin entregar a Daniel porque la rama no está publicada; se documenta como pendiente con responsable (Irene publica, Daniel consume y levanta el acta S4-06), junto con la verificación de CI de #101 (distinta de la suite local) y el proxy HTTPS de RF-01. El detalle por issue y la matriz rol×empresa están en [S4-04-CIERRE-TRASPASO.md](S4-04-CIERRE-TRASPASO.md).

Ayuda de la IA: contrastó el estado de GitHub con los merges locales sin inferir número de issues adyacentes, escribió la reproducción del traspaso contra la app real y redactó el cierre distinguiendo evidencia, cierre administrativo y pendientes.

## 2026-12-18 · S4-05 · Entrada accesible y publicación de la rama

Irene, con revisión de Pablo, integró `origin/develop` en `feat/bajas-intervalos` mediante merge autorizado (commit `1d21a43`, sin conflictos ni rebase, conservando los cambios locales ajenos), publicó la rama y abrió la Draft PR #324 hacia `develop` con el bloque estructurado de la issue #209 de S4-01; las subtareas #210–#212 incluidas en la rama se citan en el cuerpo para cierre manual tras el merge. Para S4-05 reutilizó `LoginPage` y el cliente común de #187 sin crear otro cliente: el formulario ya anunciaba el error con `role="alert"`, pero solo la contraseña llevaba `aria-describedby`, así que ahora ambos campos describen el error (con su prueba); se añadieron las comprobaciones que faltaban de bloqueo temporal (429), recorrido con foco en orden lógico y ausencia de credenciales en consola o en el mensaje. Como no existía ningún control de cierre en la interfaz aunque `auth.logout()` ya estaba implementado y probado en el manager, se añadió un botón accesible «Cerrar sesión» en la cabecera de `SchedulesPage`, visible solo con sesión autenticada, con su prueba de delegación. Se descartó añadir `@testing-library/user-event` para simular Tab: sin aprobación de dependencias, el orden de foco se comprueba con `focus()`/`activeElement` y `tabIndex` natural. La aceptación de Daniel sobre el paquete B1 sigue pendiente de su reproducción (S4-06); la publicación solo deja la referencia accesible en la PR #324.

Ayuda de la IA: ejecutó el merge conservando los commits incrementales y los cambios ajenos, verificó ambas suites tras integrar (con `npm ci` en el cliente), publicó la rama y abrió la Draft PR, y completó las comprobaciones de S4-05 que faltaban sobre el LoginPage de #187.
