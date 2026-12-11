# Formularios y D1

El formulario de contacto guarda los mensajes en **Cloudflare D1**, no en el repositorio.

## Cómo funciona

- Endpoint: `POST /api/contacto` (`functions/api/contacto.ts`).
- Base: `el-refugio-db`, tabla `contact_messages`.
- Validación en servidor: nombre, correo, consentimiento, longitudes máximas.
- Honeypot (`website`) contra bots.
- Límite: 5 mensajes por IP cada 10 minutos (IP guardada solo como hash).
- Origen permitido: `pcrefugio.pages.dev`, subdominios de preview, el dominio personalizado y `localhost`.
- Si D1 no responde, el formulario abre el correo como respaldo.

También existe la tabla `registrations` preparada para inscripciones a eventos y talleres, con restricción de duplicados por actividad y correo.

## Ver los mensajes

### Desde Cloudflare

**Workers & Pages → D1 → el-refugio-db → Console** y ejecutar:

```sql
SELECT id, created_at, name, email, phone, interest, message, page, event_slug, workshop_slug
FROM contact_messages
ORDER BY created_at DESC;
```

Cloudflare permite exportar los resultados a CSV desde la misma consola.

### Desde la terminal

```bash
npx wrangler d1 execute el-refugio-db --remote --command \
  "SELECT id, created_at, name, email, phone, interest, message FROM contact_messages ORDER BY created_at DESC"
```

Para exportar la tabla completa:

```bash
npx wrangler d1 execute el-refugio-db --remote --json --command \
  "SELECT * FROM contact_messages" > contact_messages.json
```

## Retención y privacidad

- No guardar datos personales en Git.
- Definir una política de retención; por ejemplo, borrar mensajes de más de un año:

```sql
DELETE FROM contact_messages WHERE created_at < datetime('now', '-1 year');
```

- No compartir exports con terceros.
- El aviso de privacidad debe explicar dónde se guardan los datos y cómo pedir su eliminación.

## Turnstile (opcional)

La función ya soporta Turnstile si se configuran estas variables en Cloudflare Pages:

- `PUBLIC_TURNSTILE_SITE_KEY`: se usa para mostrar el widget.
- `TURNSTILE_SECRET_KEY`: se usa para verificarlo en el servidor.

Si solo se configura el secreto sin la clave pública, los envíos fallarán. Actualmente la protección activa es honeypot + límite por IP + validación de origen.

## Correo de notificación

Hoy los mensajes **no se envían por correo**; quedan en D1. Para recibir un aviso por cada mensaje se puede integrar Resend (u otro proveedor) con una API key y un dominio verificado. Es la siguiente mejora recomendada.

## Inscripciones

La tabla `registrations` está lista, pero el formulario público de inscripción a eventos/talleres todavía no está conectado. Cuando se implemente, debe validar cupos y duplicados en la misma transacción.
