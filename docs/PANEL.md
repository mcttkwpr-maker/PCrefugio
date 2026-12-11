# Panel de inscripciones y mensajes

**https://pcrefugio.pages.dev/admin/inscripciones**

El panel permite ver y administrar las inscripciones a eventos/talleres y los mensajes del formulario de contacto sin usar la consola de Cloudflare.

## Acceso

El panel pide una **clave de administración**. Esa clave es el secreto `ADMIN_PANEL_TOKEN` del proyecto de Pages.

- Se guarda en `sessionStorage`, no en una cookie permanente.
- Al cerrar la pestaña o pulsar **Salir**, se borra.
- No está en el repositorio ni en el HTML.
- No compartas la clave por correo ni en capturas.

Para cambiarla:

```bash
npx wrangler pages secret put ADMIN_PANEL_TOKEN --project-name pcrefugio
```

Después de cambiarla, todas las sesiones anteriores dejan de funcionar.

## Funciones

- **Inscripciones:** fecha, actividad, persona, correo, teléfono, notas y estado.
- **Filtros:** por actividad y estado.
- **Cancelar / reactivar / confirmar** una inscripción.
- **Mensajes:** fecha, persona, contacto, interés, mensaje y página de origen.
- **Marcar leído / nuevo** un mensaje.
- **Exportar CSV** de lo que esté filtrado.
- Conteos de confirmadas, canceladas y mensajes nuevos.

## Seguridad

- La página y las APIs están marcadas `noindex`.
- Las respuestas de la API usan `Cache-Control: no-store`.
- La API exige `Authorization: Bearer <clave>`.
- Los datos siguen en D1; el panel no los copia a Git.
- El token es una clave compartida, no cuentas individuales. Para un equipo grande o requisitos más estrictos, se puede proteger `/admin/*` con **Cloudflare Access** y correo/OTP.

## Límites actuales

- No hay cuentas separadas por persona; es una clave compartida.
- No hay envío de correos desde el panel.
- No hay lista de espera automática ni cancelación por el participante.
- La exportación es CSV en el navegador; para respaldos grandes usar la consola de D1.
