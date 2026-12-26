# Ficha del trabajador · #223

`WorkersPage` recibe `workersApi`. Al integrar #215, montar la página en
la navegación protegida de coordinación e inyectar `createWorkersApi`
con el cliente HTTP autenticado de Cuidalia. Consume el contrato
provisional de #222, incluido `includeDeactivated=true`; no calcula
caducidad ni disponibilidad horaria en el navegador.

## Evidencia y límites

- Vitest y Testing Library cubren listado, búsqueda, paginación, alta,
  edición, invitación, impedimentos de desactivación y reintento de
  carga. Las pruebas de página usan un doble explícito.
- Chromium e Impeccable, con montaje temporal y datos ficticios:
  se comprobaron las etiquetas del listado, el detalle, la confirmación
  y el aviso `409` con el impedimento visible. A 656 px se midieron
  641 px de ancho de documento, sin desbordamiento horizontal. La consola
  solo registró el favicon ausente del arnés. El montaje se retiró.
- Queda pendiente integrar #222 y #215 y ejecutar el recorrido real
  desde coordinación: alta, entrega privada de la invitación, activación
  e inicio de sesión desde un navegador limpio, y resolución de un
  conflicto de desactivación. Esta evidencia no acredita ese recorrido.
