# Decisiones del equipo

## 2026-11-30 · #99 · Conexión a MongoDB y composición del servidor

Se acordó concentrar el ciclo de vida de Mongoose en `server/src/config/db.js`, que expone `connectDB(uri)`, `disconnectDB()` y `checkDbHealth()`. `app.js` configura Express sin conectar ni abrir puerto; `server.js` valida `MONGODB_URI`, conecta y solo después escucha. El controlador de salud consume `checkDbHealth()` y no importa Mongoose, de modo que las pruebas pueden verificar el 200 con conexión real y el 503 sin conexión abierta, sin mocks. Se descartaron acoplar el controlador a Mongoose y una fábrica de app con inyección por añadir acoplamiento o complejidad innecesaria para esta issue.

Ayuda de la IA: comparó las tres alternativas con los dos escenarios de prueba exigidos y revisó el arranque sin exponer la URI.
