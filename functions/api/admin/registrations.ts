import { authorized, allowedOrigin, json, type Env, unauthorized } from '../../_lib/admin';

interface Context {
  request: Request;
  env: Env;
}

interface RegistrationRow {
  id: number;
  created_at: string;
  activity_type: string;
  activity_slug: string;
  name: string;
  email: string;
  phone: string | null;
  notes: string | null;
  status: string;
}

export const onRequestGet = async ({ request, env }: Context): Promise<Response> => {
  if (!(await authorized(request, env)) || !env.DB) return unauthorized();

  const origin = request.headers.get('Origin');
  if (origin && !allowedOrigin(origin)) return json({ ok: false, message: 'Origen no permitido.' }, 403);

  const url = new URL(request.url);
  const type = url.searchParams.get('tipo');
  const slug = url.searchParams.get('actividad');
  const status = url.searchParams.get('estado');

  const conditions: string[] = [];
  const values: unknown[] = [];
  if (type === 'event' || type === 'workshop') {
    conditions.push('activity_type = ?');
    values.push(type);
  }
  if (slug) {
    conditions.push('activity_slug = ?');
    values.push(slug);
  }
  if (status && ['confirmed', 'cancelled', 'waitlist'].includes(status)) {
    conditions.push('status = ?');
    values.push(status);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const statement = env.DB.prepare(
    `SELECT id, created_at, activity_type, activity_slug, name, email, phone, notes, status
       FROM registrations
       ${where}
       ORDER BY created_at DESC
       LIMIT 1000`,
  ).bind(...values);

  const result = await statement.all<RegistrationRow>();
  return json({ ok: true, registrations: result.results });
};

export const onRequestPatch = async ({ request, env }: Context): Promise<Response> => {
  if (!(await authorized(request, env)) || !env.DB) return unauthorized();

  const origin = request.headers.get('Origin');
  if (origin && !allowedOrigin(origin)) return json({ ok: false, message: 'Origen no permitido.' }, 403);

  let body: { id?: unknown; status?: unknown };
  try {
    body = (await request.json()) as { id?: unknown; status?: unknown };
  } catch {
    return json({ ok: false, message: 'Datos no válidos.' }, 400);
  }

  const id = Number(body.id);
  const status = typeof body.status === 'string' ? body.status : '';
  if (!Number.isInteger(id) || id <= 0) {
    return json({ ok: false, message: 'Inscripción no válida.' }, 400);
  }
  if (!['confirmed', 'cancelled', 'waitlist'].includes(status)) {
    return json({ ok: false, message: 'Estado no válido.' }, 400);
  }

  const result = await env.DB.prepare('UPDATE registrations SET status = ? WHERE id = ?')
    .bind(status, id)
    .run();

  if ((result.meta?.changes ?? 0) === 0) {
    return json({ ok: false, message: 'No encontramos esa inscripción.' }, 404);
  }

  return json({ ok: true });
};

export const onRequestOptions = (): Response =>
  new Response(null, { status: 204, headers: { Allow: 'GET, PATCH' } });
