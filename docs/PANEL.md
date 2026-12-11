# Panel de inscripciones y mensajes

**Dentro del CMS:** entra a `/admin/` y abre **Inscripciones** en la barra superior.

**URL directa:** https://pcrefugio.pages.dev/admin/inscripciones

## Acceso con cuentas del CMS

El panel usa la **sesión de Sveltia CMS Additions**:

- Si ya iniciaste sesión en el CMS con una cuenta **admin**, el panel se abre solo.
- Si entras directo a la URL, el panel te ofrece **Iniciar sesión en el CMS**.
- Las cuentas **editor** y **viewer** no pueden ver inscripciones ni mensajes.
- El panel lee la sesión que el CMS guarda en el navegador y la envía al servidor; el servidor la valida contra Sveltia CMS Additions y comprueba el rol `admin`.
- El panel no guarda la sesión del CMS en el servidor.

### Página dentro del CMS

El CMS registra una página personalizada llamada **Inscripciones** mediante `CMS.registerCustomPage()` en `public/admin/index.html`. Se muestra en la barra superior en escritorio y en el menú en móvil, y carga el panel dentro de un iframe del mismo origen.

## Clave de emergencia

Además de las cuentas del CMS, el panel acepta una **clave de emergencia** independiente (`ADMIN_PANEL_TOKEN`). Úsala solo si el CMS o Sveltia Additions no están disponibles.

- Se guarda en `sessionStorage`, no en una cookie permanente.
- Al cerrar la pestaña o pulsar **Salir**, se borra.
- No está en el repositorio ni en el HTML.

Para cambiarla:

```bash
npx wrangler pages secret put ADMIN_PANEL_TOKEN --project-name pcrefugio
```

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
- La API exige `Authorization: Bearer <sesión del CMS o clave de emergencia>`.
- El servidor valida la sesión del CMS contra `/v1/auth/session` de Sveltia Additions y exige rol `admin`.
- El iframe del CMS solo se permite desde el mismo origen (`X-Frame-Options: SAMEORIGIN`).
- Los datos siguen en D1; el panel no los copia a Git.
- Para un equipo grande o requisitos más estrictos, se puede añadir **Cloudflare Access** delante de `/admin/*`.

## Límites actuales

- No hay envío de correos desde el panel.
- No hay lista de espera automática ni cancelación por el participante.
- No hay historial de quién cambió cada estado.
- La exportación es CSV en el navegador; para respaldos grandes usar la consola de D1.

## Si el panel no se abre con tu cuenta

1. Comprueba que tu cuenta del CMS tiene rol **admin**.
2. Cierra sesión y vuelve a entrar en `/admin/`.
3. Abre **Inscripciones** desde la barra del CMS.
4. Si sigue fallando, usa la clave de emergencia y revisa los logs de Pages.
