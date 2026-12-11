# Inscripciones a eventos y talleres

## Cómo funciona

Un evento o taller muestra el formulario de inscripción cuando cumple estas condiciones:

- `registration: internal` en el CMS.
- Evento con estado **Programado** y fecha futura.
- Taller con estado **Abierto** o **Próximamente** y fecha futura (o sin fecha).

Si la actividad ya pasó o está cerrada, se muestra “La inscripción para esta actividad está cerrada”. Si la inscripción es externa, se muestra el enlace externo.

El formulario pide nombre, correo, teléfono opcional, notas, consentimiento y **Turnstile**.

## Validaciones del servidor

`POST /api/inscripcion`:

1. Verifica Turnstile.
2. Comprueba que la actividad exista en `actividades.json` y que tenga inscripción interna.
3. Rechaza actividades pasadas o cerradas.
4. Evita correos duplicados por actividad.
5. Cuenta las inscripciones confirmadas y rechaza si no hay cupos.
6. Limita a 5 inscripciones por IP cada 10 minutos.
7. Guarda en `registrations` con estado `confirmed`.

La capacidad y el estado se leen del manifiesto generado por el sitio (`/actividades.json`), no de un campo oculto del formulario.

## Ver inscripciones

En Cloudflare:

**Workers & Pages → D1 → el-refugio-db → Console**

```sql
SELECT id, created_at, activity_type, activity_slug, name, email, phone, notes, status
FROM registrations
WHERE activity_type = 'event' AND activity_slug = 'nombre-del-evento'
ORDER BY created_at;
```

Para todos los talleres:

```sql
SELECT * FROM registrations
WHERE activity_type = 'workshop'
ORDER BY created_at DESC;
```

Exportación por terminal:

```bash
npx wrangler d1 execute el-refugio-db --remote --json --command \
  "SELECT * FROM registrations" > inscripciones.json
```

## Cancelar o eliminar una inscripción

```sql
UPDATE registrations SET status = 'cancelled' WHERE id = 123;
```

Para eliminar definitivamente:

```sql
DELETE FROM registrations WHERE id = 123;
```

Una inscripción cancelada no cuenta para el cupo.

## Pendientes

- **Correo de confirmación** al participante y aviso al administrador. Requiere un proveedor como Resend y un dominio verificado.
- **Panel de inscripciones** dentro del CMS o una página protegida para verlas y exportarlas sin usar la consola de Cloudflare.
- **Lista de espera** cuando se llenen los cupos.
- **Cancelación por el participante** con enlace firmado.

## Prueba realizada

Se validó con un evento temporal de capacidad 2 y las claves de prueba de Turnstile:

- Primera inscripción: 201.
- Correo duplicado: 409.
- Segunda persona: 201.
- Tercera persona sin cupo: 409.

El evento y los registros de prueba se eliminaron; las claves reales de Turnstile quedaron restauradas.
