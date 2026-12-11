import { notifyAdmin, type EmailEnv } from '../_lib/email';

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  run(): Promise<{ success: boolean }>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface Env extends EmailEnv {
  DB?: D1Database;
  TURNSTILE_SECRET_KEY?: string;
  FORM_SALT?: string;
}

interface Context {
  request: Request;
  env: Env;
  waitUntil?: (promise: Promise<unknown>) => void;
}

const MAX = {
  name: 120,
  email: 200,
  phone: 40,
  interest: 120,
  message: 2000,
  page: 200,
  activity: 160,
  userAgent: 300,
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

export const onRequestPost = async ({ request, env, waitUntil }: Context): Promise<Response> => {
  if (!env.DB) {
    return json(
      { ok: false, message: 'El servicio de mensajes todavía no está configurado.' },
      503,
    );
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

  // Campo trampa: si viene lleno, es un bot. Respondemos como si todo hubiera ido bien.
  if (field(form, 'website', 200)) {
    return json({ ok: true }, 200);
  }

  const name = field(form, 'nombre', MAX.name);
  const email = field(form, 'email', MAX.email).toLowerCase();
  const phone = field(form, 'telefono', MAX.phone);
  const interest = field(form, 'interes', MAX.interest);
  const message = field(form, 'mensaje', MAX.message);
  const page = field(form, 'pagina', MAX.page);
  const eventSlug = field(form, 'evento', MAX.activity);
  const workshopSlug = field(form, 'taller', MAX.activity);
  const consent = ['on', 'true', '1'].includes(field(form, 'privacidad', 10).toLowerCase());

  if (name.length < 2) {
    return json({ ok: false, message: 'Escribe tu nombre.' }, 400);
  }
  if (!isEmail(email)) {
    return json({ ok: false, message: 'Escribe un correo electrónico válido.' }, 400);
  }
  if (!consent) {
    return json({ ok: false, message: 'Debes autorizar el contacto para enviar el mensaje.' }, 400);
  }

  if (env.TURNSTILE_SECRET_KEY) {
    const token = field(form, 'cf-turnstile-response', 4096);
    if (!token) {
      return json({ ok: false, message: 'Completa la verificación de seguridad.' }, 400);
    }
    const verify = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({
        secret: env.TURNSTILE_SECRET_KEY,
        response: token,
        remoteip: request.headers.get('CF-Connecting-IP') ?? '',
      }),
    });
    const outcome = (await verify.json()) as { success?: boolean };
    if (!outcome.success) {
      return json({ ok: false, message: 'La verificación de seguridad falló. Intenta de nuevo.' }, 400);
    }
  }

  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  const ipHash = await hash(`${env.FORM_SALT ?? 'el-refugio'}:${ip}`);

  const recent = await env.DB.prepare(
    `SELECT COUNT(*) AS count
       FROM contact_messages
      WHERE ip_hash = ?
        AND created_at >= datetime('now', '-10 minutes')`,
  )
    .bind(ipHash)
    .first<{ count: number }>();

  if ((recent?.count ?? 0) >= 5) {
    return json(
      { ok: false, message: 'Recibimos varios mensajes seguidos. Espera unos minutos e intenta de nuevo.' },
      429,
    );
  }

  const userAgent = (request.headers.get('User-Agent') ?? '').slice(0, MAX.userAgent);

  const result = await env.DB.prepare(
    `INSERT INTO contact_messages
       (name, email, phone, interest, message, page, event_slug, workshop_slug, consent, ip_hash, user_agent)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(
      name,
      email,
      phone || null,
      interest || null,
      message || null,
      page || null,
      eventSlug || null,
      workshopSlug || null,
      consent ? 1 : 0,
      ipHash,
      userAgent || null,
    )
    .run();

  if (!result.success) {
    return json({ ok: false, message: 'No pudimos guardar el mensaje. Intenta de nuevo.' }, 500);
  }

  const notification = notifyAdmin(env, `Nuevo mensaje de ${name}`, [
    { label: 'Nombre', value: name },
    { label: 'Correo', value: email },
    { label: 'Teléfono', value: phone },
    { label: 'Interés', value: interest },
    { label: 'Mensaje', value: message },
    { label: 'Página', value: page },
    { label: 'Evento', value: eventSlug },
    { label: 'Taller', value: workshopSlug },
  ]);

  if (waitUntil) {
    waitUntil(notification);
  } else {
    await notification;
  }

  return json({ ok: true, message: '¡Gracias! Recibimos tu mensaje.' }, 201);
};

export const onRequestGet = (): Response =>
  json({ ok: false, message: 'Método no permitido.' }, 405);

export const onRequestOptions = (): Response =>
  new Response(null, { status: 204, headers: { Allow: 'POST' } });
