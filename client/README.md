# Cuidalia · Cliente (React)

Aplicación web de CUIDALIA construida con React 19, Vite 8, Tailwind CSS 4 y Axios.

## Scripts

```bash
npm ci
npm run dev
npm test
npm run lint
npm run build
```

`npm run dev` arranca Vite en `http://localhost:5173`. El proxy de `/api` apunta a `http://127.0.0.1:3000`.

## Estructura

```text
client/
├── src/
│   ├── services/
│   │   ├── httpClient.js   # Axios, bearer, refresh compartido y un reintento
│   │   └── authApi.js      # login, csrf, refresh, me y logout
│   ├── features/auth/
│   │   ├── authManager.js  # estados, arranque, logout y generación
│   │   ├── AuthProvider.jsx
│   │   ├── authContext.js
│   │   ├── useAuth.js
│   │   ├── coordination.js # Web Locks y BroadcastChannel
│   │   └── pendingLogout.js
│   ├── App.jsx             # portada y estado de /api/health
│   └── main.jsx
└── ...
```

## Sesión

- El arranque recupera CSRF, comprueba un cierre pendiente, renueva el access y consulta `/auth/me`.
- El access, el CSRF y el `sessionId` solo se mantienen en memoria.
- La única persistencia es `{ sessionId }` del cierre pendiente en `sessionStorage`.
- Web Locks serializa login, arranque, refresh y logout; BroadcastChannel notifica cambios sin compartir credenciales.
- Sin Web Locks o BroadcastChannel, la sesión queda `unavailable` y no se renueva automáticamente.

La pantalla de login, la navegación y las rutas protegidas pertenecen a FE-1. Los endpoints reales de login, logout, `me` y refresh dependen de sus tareas de backend.

## Pruebas

`npm test` usa Vitest, jsdom y Testing Library. Las pruebas de sesión usan adaptadores falsos de Axios, Web Locks y BroadcastChannel; no llaman a la API real.

```bash
npm test
npm run lint
npm run build
```
