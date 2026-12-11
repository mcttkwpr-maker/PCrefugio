export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  run(): Promise<{ success: boolean; meta?: { changes?: number } }>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

export interface Env {
  DB?: D1Database;
  ADMIN_PANEL_TOKEN?: string;
  ADDITIONS_URL?: string;
}

const DEFAULT_ADDITIONS_URL = 'https://elrefugio-cms-auth.pinolero-tic.workers.dev';

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}

function sameSecret(value: string, expected: string): boolean {
  if (value.length !== expected.length) return false;
  let difference = 0;
  for (let index = 0; index < value.length; index += 1) {
    difference |= value.charCodeAt(index) ^ expected.charCodeAt(index);
  }
  return difference === 0;
}

/**
 * Accept either the emergency panel token or a Sveltia CMS Additions session token
 * belonging to an admin user. The CMS session is validated server-side; the browser
 * only supplies the token.
 */
export async function authorized(request: Request, env: Env): Promise<boolean> {
  const header = request.headers.get('Authorization') ?? '';
  if (!header.startsWith('Bearer ')) return false;
  const token = header.slice(7).trim();
  if (!token) return false;

  if (env.ADMIN_PANEL_TOKEN && sameSecret(token, env.ADMIN_PANEL_TOKEN)) return true;

  const baseUrl = (env.ADDITIONS_URL || DEFAULT_ADDITIONS_URL).replace(/\/$/, '');

  try {
    const response = await fetch(`${baseUrl}/v1/auth/session`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    });
    if (!response.ok) return false;
    const data = (await response.json()) as { user?: { role?: string } };
    return data.user?.role === 'admin';
  } catch {
    return false;
  }
}

export function allowedOrigin(origin: string): boolean {
  return (
    /^https:\/\/([a-z0-9-]+\.)?pcrefugio\.pages\.dev$/.test(origin) ||
    /^https:\/\/(www\.)?practicacolectivaelrefugio\.com$/.test(origin) ||
    /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
  );
}

export function unauthorized(): Response {
  return json({ ok: false, message: 'No autorizado.' }, 401);
}
