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
}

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

export function authorized(request: Request, env: Env): boolean {
  if (!env.ADMIN_PANEL_TOKEN) return false;
  const header = request.headers.get('Authorization') ?? '';
  if (!header.startsWith('Bearer ')) return false;
  const token = header.slice(7).trim();
  const expected = env.ADMIN_PANEL_TOKEN;
  if (token.length !== expected.length) return false;

  let difference = 0;
  for (let index = 0; index < token.length; index += 1) {
    difference |= token.charCodeAt(index) ^ expected.charCodeAt(index);
  }
  return difference === 0;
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
