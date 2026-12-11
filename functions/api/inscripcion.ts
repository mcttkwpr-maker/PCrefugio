import { notifyAdmin, type EmailEnv } from '../_lib/email';

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  run(): Promise<{ success: boolean; meta?: { changes?: number } }>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface Fetcher {
  fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;
}

interface Env extends EmailEnv {
  DB?: D1Database;
  ASSETS?: Fetcher;
  TURNSTILE_SECRET_KEY?: string;
  FORM_SALT?: string;
}

interface Context {
  request: Request;
  env: Env;
  waitUntil?: (promise: Promise<unknown>) => void;
}

interface Activity {
  type: 'event' | 'workshop';
  slug: string;
  title: string;
  capacity: number | null;
  registration: 'none' | 'internal' | 'external';
  status: string;
  start: string | null;
}

const MAX = {
  name: 120,
  email: 200,
  phone: 40,
  notes: 1000,
  activity: 160,
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function field(form: FormData, name: string, max: number): string {
  const value = form.get(name);
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

async function hash(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function allowedOrigin(origin: string): boolean {
  return (
    /^https:\/\/([a-z0-9-]+\.)?pcrefugio\.pages\.dev$/.test(origin) ||
    /^https:\/\/(www\.)?practicacolectivaelrefugio\.com$/.test(origin) ||
    /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
  );
}

async function verifyTurnstile(request: Request, env: Env, token: string): Promise<boolean> {
  if (!env.TURNSTILE_SECRET_KEY) return true;
  if (!token) return false;

  const verify = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: new URLSearchParams({
      secret: env.TURNSTILE_SECRET_KEY,
      response: token,
      remoteip: request.headers.get('CF-Connecting-IP') ?? '',
    }),
  });
  const outcome = (await verify.json()) as { success?: boolean };
  return Boolean(outcome.success);
}

export const onRequestPost = async ({ request, env, waitUntil }: Context): Promise<Response> => {
  if (!env.DB || !env.ASSETS) {
    return json({ ok: false, message: 'El sistema de inscripciones no está configurado.' }, 503);
  }

  const origin = request.headers.get('Origin');
  if (origin && !allowedOrigin(origin)) {
    return json({ ok: false, message: 'Origen no permitido.' }, 403);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json({ ok: false, message: 'No pudimos leer el formulario.' }, 400);
  }

  if (field(form, 'website', 200)) {
    return json({ ok: true }, 200);
  }

  const type = field(form, 'tipo', 20);
  const slug = field(form, 'actividad', MAX.activity);
  const name = field(form, 'nombre', MAX.name);
  const email = field(form, 'email', MAX.email).toLowerCase();
  const phone = field(form, 'telefono', MAX.phone);
  const notes = field(form, 'notas', MAX.notes);
  const consent = ['on', 'true', '1'].includes(field(form, 'privacidad', 10).toLowerCase());

  if (type !== 'event' && type !== 'workshop') {
    return json({ ok: false, message: 'Actividad no válida.' }, 400);
  }
  if (!slug) {
    return json({ ok: false, message: 'Actividad no válida.' }, 400);
  }
  if (name.length < 2) {
    return json({ ok: false, message: 'Escribe tu nombre.' }, 400);
  }
  if (!isEmail(email)) {
    return json({ ok: false, message: 'Escribe un correo electrónico válido.' }, 400);
  }
  if (!consent) {
    return json({ ok: false, message: 'Debes autorizar el uso de tus datos para inscribirte.' }, 400);
  }

  const turnstileToken = field(form, 'cf-turnstile-response', 4096);
  if (!(await verifyTurnstile(request, env, turnstileToken))) {
    return json({ ok: false, message: 'Completa la verificación de seguridad.' }, 400);
  }

  const manifestResponse = await env.ASSETS.fetch(new URL('/actividades.json', request.url));
  if (!manifestResponse.ok) {
    return json({ ok: false, message: 'No pudimos verificar la actividad.' }, 503);
  }
  const manifest = (await manifestResponse.json()) as { activities?: Activity[] };
  const activity = manifest.activities?.find((item) => item.type === type && item.slug === slug);

  if (!activity) {
    return json({ ok: false, message: 'La actividad no existe o ya no está disponible.' }, 404);
  }
  if (activity.registration !== 'internal') {
    return json({ ok: false, message: 'Esta actividad no tiene inscripción interna.' }, 400);
  }
  if (activity.start && new Date(activity.start).getTime() < Date.now() - 6 * 60 * 60 * 1000) {
    return json({ ok: false, message: 'La actividad ya pasó.' }, 409);
  }
  if (type === 'event' && activity.status !== 'scheduled') {
    return json({ ok: false, message: 'La inscripción para este evento está cerrada.' }, 409);
  }
  if (type === 'workshop' && !['open', 'upcoming'].includes(activity.status)) {
    return json({ ok: false, message: 'La inscripción para este taller está cerrada.' }, 409);
  }

  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  const ipHash = await hash(`${env.FORM_SALT ?? 'el-refugio'}:${ip}`);

  const recent = await env.DB.prepare(
    `SELECT COUNT(*) AS count
       FROM registrations
      WHERE ip_hash = ?
        AND created_at >= datetime('now', '-10 minutes')`,
  )
    .bind(ipHash)
    .first<{ count: number }>();

  if ((recent?.count ?? 0) >= 5) {
    return json(
      { ok: false, message: 'Recibimos varias inscripciones seguidas. Espera unos minutos e intenta de nuevo.' },
      429,
    );
  }

  const existing = await env.DB.prepare(
    `SELECT id FROM registrations
      WHERE activity_type = ? AND activity_slug = ? AND email = ?
      LIMIT 1`,
  )
    .bind(type, slug, email)
    .first<{ id: number }>();

  if (existing) {
    return json(
      { ok: false, message: 'Ya tenemos una inscripción con ese correo para esta actividad.' },
      409,
    );
  }

  if (activity.capacity) {
    const total = await env.DB.prepare(
      `SELECT COUNT(*) AS count
         FROM registrations
        WHERE activity_type = ? AND activity_slug = ? AND status = 'confirmed'`,
    )
      .bind(type, slug)
      .first<{ count: number }>();

    if ((total?.count ?? 0) >= activity.capacity) {
      return json({ ok: false, message: 'Los cupos para esta actividad ya están llenos.' }, 409);
    }
  }

  try {
    await env.DB.prepare(
      `INSERT INTO registrations
         (activity_type, activity_slug, name, email, phone, notes, consent, status, ip_hash)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'confirmed', ?)`,
    )
      .bind(type, slug, name, email, phone || null, notes || null, consent ? 1 : 0, ipHash)
      .run();
  } catch (error) {
    if (String(error).toLowerCase().includes('unique')) {
      return json(
        { ok: false, message: 'Ya tenemos una inscripción con ese correo para esta actividad.' },
        409,
      );
    }
    throw error;
  }

  const notification = notifyAdmin(env, `Nueva inscripción: ${activity.title}`, [
    { label: 'Actividad', value: activity.title },
    { label: 'Tipo', value: type === 'event' ? 'Evento' : 'Taller' },
    { label: 'Nombre', value: name },
    { label: 'Correo', value: email },
    { label: 'Teléfono', value: phone },
    { label: 'Notas', value: notes },
    { label: 'Estado', value: 'Confirmada' },
  ]);

  if (waitUntil) {
    waitUntil(notification);
  } else {
    await notification;
  }

  return json(
    {
      ok: true,
      message: `¡Inscripción confirmada para ${activity.title}! Te esperamos.`,
    },
    201,
  );
};

export const onRequestGet = (): Response =>
  json({ ok: false, message: 'Método no permitido.' }, 405);

export const onRequestOptions = (): Response =>
  new Response(null, { status: 204, headers: { Allow: 'POST' } });
