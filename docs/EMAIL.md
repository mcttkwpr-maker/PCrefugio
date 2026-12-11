# Correo de mensajes e inscripciones

El sitio envía un aviso interno cuando se guarda un mensaje de contacto o una inscripción. Usa **Cloudflare Email Service**, sin depender de Resend.

## Estado

- Código implementado en `functions/_lib/email.ts`.
- El formulario guarda en D1 primero. Si el correo falla, el mensaje **no se pierde**.
- Sin `EMAIL_API_TOKEN`, los formularios siguen funcionando y simplemente no se envía correo.
- Falta activar Email Service y crear el token.

## Limitación del plan gratuito

Con **Workers Free**, Email Sending solo puede enviar a **direcciones de destino verificadas**. Para avisos al correo del colectivo es suficiente:

`elrefugiopracticacolectiva@gmail.com`

Para enviar confirmaciones a cualquier participante haría falta el plan Workers Paid o un proveedor como Resend. Por ahora el código envía **solo el aviso al administrador**.

## Activación

### 1. Activar el dominio para envío

En Cloudflare:

**Compute → Email Service → Email Sending → Onboard Domain**

Selecciona `practicacolectivaelrefugio.com`.

Cloudflare agregará automáticamente los registros de rebote, SPF y DKIM en el subdominio `cf-bounce`. El DMARC existente se conserva.

### 2. Verificar el correo del colectivo

**Compute → Email Service → Email Routing → Destination Addresses**

Agrega y verifica:

`elrefugiopracticacolectiva@gmail.com`

Abre el correo de verificación que envía Cloudflare.

### 3. Crear un API token

En Cloudflare:

**Manage Account → API Tokens → Create Token → Custom token**

Permisos sugeridos:

- **Account → Email Sending → Edit** (o el permiso de envío disponible en tu cuenta).
- **Account → D1 → Read**, solo si usarás el mismo token para los respaldos.

Recursos: la cuenta `a261a5753fa779de45cd4b2ca3780617`.

Copia el token una sola vez.

### 4. Guardar el token en Pages

```bash
npx wrangler pages secret put EMAIL_API_TOKEN --project-name pcrefugio
```

También puedes agregarlo en **Pages → pcrefugio → Settings → Variables and Secrets**.

### 5. Variables opcionales

El código ya trae valores por defecto:

- `NOTIFY_EMAIL`: `elrefugiopracticacolectiva@gmail.com`
- `EMAIL_FROM`: `notificaciones@practicacolectivaelrefugio.com`
- `EMAIL_ACCOUNT_ID`: la cuenta del proyecto

Si quieres cambiar el destinatario o el remitente, agrégalas como variables en Pages.

### 6. Probar

Después de guardar el token y verificar el destino:

1. Envía un mensaje desde `/contacto`.
2. Revisa el correo del colectivo.
3. Confirma que el mensaje también aparece en el panel.

## Qué incluye el correo

### Mensaje de contacto

- Nombre
- Correo
- Teléfono
- Interés
- Mensaje
- Página de origen
- Evento o taller relacionado, si aplica

### Inscripción

- Actividad
- Tipo
- Nombre
- Correo
- Teléfono
- Notas
- Estado

El asunto lleva el prefijo `[El Refugio]`.

## Seguridad

- El token va en un secreto de Pages, nunca en el repositorio.
- El correo se envía después de guardar en D1 y antes de terminar la función con `waitUntil`.
- Si Cloudflare rechaza el envío, el error queda en los logs de Pages; no se muestra al visitante.
- No se envía confirmación automática al participante en el plan gratuito.

## Si no llega el correo

1. Revisa que el dominio esté **Onboarded** en Email Sending.
2. Verifica que el Gmail esté como **Destination Address**.
3. Confirma que `EMAIL_API_TOKEN` existe en producción.
4. Revisa **Pages → Functions → Logs**.
5. Revisa **Email Service → Activity Log**.
6. Si el token no tiene el permiso de envío, vuelve a crearlo.
