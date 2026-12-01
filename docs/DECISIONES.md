# Decisiones del equipo

## 2026-11-30 · #99 · Conexión a MongoDB y composición del servidor

Se acordó concentrar el ciclo de vida de Mongoose en `server/src/config/db.js`, que expone `connectDB(uri)`, `disconnectDB()` y `checkDbHealth()`. `app.js` configura Express sin conectar ni abrir puerto; `server.js` valida `MONGODB_URI`, conecta y solo después escucha. El controlador de salud consume `checkDbHealth()` y no importa Mongoose, de modo que las pruebas pueden verificar el 200 con conexión real y el 503 sin conexión abierta, sin mocks. Se descartaron acoplar el controlador a Mongoose y una fábrica de app con inyección por añadir acoplamiento o complejidad innecesaria para esta issue.

Ayuda de la IA: comparó las tres alternativas con los dos escenarios de prueba exigidos y revisó el arranque sin exponer la URI.

## 2026-12-01 · #113 · Comprobación de salud en la portada

Alejandro eligió consultar `GET /api/health` con `fetch` nativo dentro de un `useEffect` de `App.jsx`, con el estado inicializado en `«Consultando la API…»` y un `AbortController` en la limpieza del efecto para evitar el doble montaje de `StrictMode`. Se descartaron un servicio HTTP separado y un hook propio porque la issue solo necesita una llamada, el cliente aún no tiene estructura de servicios y crear carpetas nuevas requiere aprobación. Los mensajes visibles terminan en punto y cualquier respuesta distinta de `200`/`503` o con JSON inválido se muestra como `«No se ha podido consultar la API.»`.

Ayuda de la IA: comparó las tres ubicaciones posibles con su coste de estructura y con el comportamiento de `StrictMode`; revisó el mapeo de respuestas contra los criterios de la issue.
