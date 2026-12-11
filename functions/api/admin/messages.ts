import { authorized, allowedOrigin, json, type Env, unauthorized } from '../../_lib/admin';

interface Context {
  request: Request;
  env: Env;
}

interface MessageRow {
  id: number;
  created_at: string;
  name: string;
  email: string;
  phone: string | null;
  interest: string | null;
  message: string | null;
  page: string | null;
  event_slug: string | null;
  workshop_slug: string | null;
  status: string;
}

export const onRequestGet = async ({ request, env }: Context): Promise<Response> => {
  if (!(await authorized(request, env)) || !env.DB) return unauthorized();

  const origin = request.headers.get('Origin');
  if (origin && !allowedOrigin(origin)) return json({ ok: false, message: 'Origen no permitido.' }, 403);

  const status = new URL(request.url).searchParams.get('estado');
  const conditions: string[] = [];
  const values: unknown[] = [];
  if (status && ['new', 'read', 'archived'].includes(status)) {
    conditions.push('status = ?');
    values.push(status);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const statement = env.DB.prepare(
    `SELECT id, created_at, name, email, phone, interest, message, page, event_slug, workshop_slug, status
       FROM contact_messages
       ${where}
       ORDER BY created_at DESC
       LIMIT 1000`,
  ).bind(...values);

  const result = await statement.all<MessageRow>();
  return json({ ok: true, messages: result.results });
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
    return json({ ok: false, message: 'Mensaje no válido.' }, 400);
  }
  if (!['new', 'read', 'archived'].includes(status)) {
    return json({ ok: false, message: 'Estado no válido.' }, 400);
  }

  const result = await env.DB.prepare('UPDATE contact_messages SET status = ? WHERE id = ?')
    .bind(status, id)
    .run();

  if ((result.meta?.changes ?? 0) === 0) {
    return json({ ok: false, message: 'No encontramos ese mensaje.' }, 404);
  }

  return json({ ok: true });
};

export const onRequestOptions = (): Response =>
  new Response(null, { status: 204, headers: { Allow: 'GET, PATCH' } });
