# QA-1 · Aislamiento, revocación y concurrencia

Parte de la tarea [#146](https://github.com/ifonlob/Cuidalia/issues/146), dentro de [#102](https://github.com/ifonlob/Cuidalia/issues/102). Este documento recoge la Parte 1 automatizada y deja preparada la verificación en navegador de la Parte 2.

## Alcance y criterio

La Parte 1 cubre con pruebas automatizadas:

- Aislamiento de sesión, rol y `companyId` con dos empresas y dos cuidadores de la misma empresa.
- `404` idéntico para un recurso de otro cuidador, de otra empresa o inexistente.
- `403` cuando el rol no permite la operación.
- Revocación efectiva tras logout, incluso con access caducado o ausente.
- Coordinación de dos pestañas con Web Locks y BroadcastChannel.

Se acordó que dos pestañas pueden rotar de forma secuencial con la cookie nueva, porque cada pestaña mantiene su access en memoria. Lo que no puede ocurrir es que ambas usen la misma huella a la vez ni que se produzca `REFRESH_TOKEN_REUSED`. BroadcastChannel no comparte access, CSRF ni refresh.

La prueba de aislamiento es un contrato test-only: no crea rutas, modelos ni servicios de producción. Los endpoints reales de #103–#107 deberán incorporar sus propias pruebas de pertenencia.

## Pruebas automatizadas

| Archivo | Qué demuestra |
| --- | --- |
| `server/tests/resource-isolation.test.js` | Dos empresas, dos cuidadores de la misma empresa, coordinadores y recursos ficticios. El propietario accede; otro cuidador, otra empresa o un recurso inexistente reciben el mismo `404 RESOURCE_NOT_FOUND`; el rol no permitido recibe `403`. |
| `server/tests/auth-lifecycle.persistence.test.js` | Logout con access ausente o caducado: `204`, cookie eliminada, access y refresh antiguos rechazados con `SESSION_REVOKED`; la segunda sesión del mismo usuario sigue activa. |
| `client/src/features/auth/twoTabs.test.js` | Con lock compartido, dos pestañas presentan `refresh-0` y `refresh-1` de forma secuencial, sin reutilización. Sin lock, ambas presentan `refresh-0`, se detecta reutilización y la sesión se revoca. El logout de una pestaña limpia la otra sin compartir credenciales. |

## Resultados de la Parte 1

```bash
cd server
npm test
npm run lint

cd client
npm test
npm run lint
```

- `server/`: 45 archivos y 470 pruebas en verde; lint sin errores.
- `client/`: 8 archivos y 57 pruebas en verde; lint sin errores.
- `git diff --check`: sin problemas.
- CI: el repositorio todavía no tiene workflows (#101); estas comprobaciones son locales.

## Verificación en navegador real · Parte 2

Pendiente de FE-1 (UI de login) y de un entorno HTTPS con proxy.

### Entorno

- [ ] Navegador y versión, sistema operativo, URL HTTPS, commit y origen público de `/api`.
- [ ] Datos y credenciales ficticias; dos cuentas, coordinador y cuidador.

### Login y navegación

- [ ] Login de coordinador: `200`, navegación de coordinador.
- [ ] Login de cuidador: `200`, navegación de cuidador y sin opciones de coordinación.
- [ ] Credenciales incorrectas: `401 INVALID_CREDENTIALS` uniforme.
- [ ] Logout: `204`, cookie eliminada y vuelta al login.

### Recarga y renovación

- [ ] Recarga: `GET /auth/csrf` → `POST /auth/refresh` → `GET /auth/me`; la sesión se recupera.
- [ ] No hay access ni CSRF en `localStorage`, `sessionStorage` ni IndexedDB; solo `{ sessionId }` del cierre pendiente.
- [ ] Access caducado: un único refresh y un único reintento, sin bucle.
- [ ] `403` y los `401` distintos de `ACCESS_TOKEN_EXPIRED` no disparan refresh.
- [ ] Logout con access caducado: revoca la sesión y elimina la cookie.

### Dos pestañas

- [ ] Login y recarga en dos pestañas; las renovaciones se serializan y no aparece `REFRESH_TOKEN_REUSED`.
- [ ] El logout de una pestaña limpia la sesión de la otra.
- [ ] Un cambio de cuenta no restaura credenciales de la cuenta anterior.

### Proxy y cookie

- [ ] `/api` se llama en el mismo origen público de React.
- [ ] El proxy reenvía `Origin`, `Authorization`, `Cookie`, `X-CSRF-Token` y `X-Cuidalia-Client` cuando corresponden.
- [ ] `Set-Cookie` llega al navegador.
- [ ] La cookie es `HttpOnly; Secure; SameSite=Lax; Path=/api/auth`, sin `Domain`.
- [ ] Las cabeceras del build de producción, incluida la CSP, no rompen la aplicación.

### Casos negativos

- [ ] `403` por rol.
- [ ] `404` idéntico para recurso ajeno e inexistente.
- [ ] `401` por sesión revocada o caducada.
- [ ] `503` o fallo de red no se trata como sesión inválida.

### Evidencia

- [ ] Capturas o DevTools redactados, sin credenciales ni datos personales.
- [ ] Resultado por punto y observaciones.

## Pendiente y límites

- FE-1 para la UI de login y la navegación por rol.
- Despliegue HTTPS y configuración del proxy.
- #107 para sustituir o complementar la prueba sintética por endpoints reales.
- #101 para automatizar estas comprobaciones en CI.
