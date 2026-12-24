import { marked } from 'marked';
import type { CollectionEntry } from 'astro:content';

export const TIME_ZONE = 'America/Puerto_Rico';

export const PAGE_HEADER_EYEBROWS: Record<string, string> = {
  colectivo: 'El Colectivo / Vega Alta',
  semillero: 'Práctica Colectiva El Refugio',
  contacto: 'Contacto / Vega Alta, Puerto Rico',
};

export function getPageHeaderEyebrow(pageId: string, fallback = 'Práctica Colectiva El Refugio'): string {
  return PAGE_HEADER_EYEBROWS[pageId] ?? fallback;
}

export type Settings = CollectionEntry<'settings'>['data'];

export function renderMarkdown(markdown?: string): string {
  if (!markdown) return '';
  return marked.parse(markdown, { async: false }) as string;
}

export function formatDate(
  value: Date | string,
  options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' },
): string {
  const date = value instanceof Date ? value : new Date(value);
  return new Intl.DateTimeFormat('es-PR', {
    timeZone: TIME_ZONE,
    ...options,
  }).format(date);
}

export function formatTime(value: Date | string): string {
  return formatDate(value, { hour: 'numeric', minute: '2-digit', hour12: true });
}

export function formatDay(value: Date | string): string {
  return formatDate(value, { day: '2-digit' });
}

export function formatMonth(value: Date | string): string {
  return formatDate(value, { month: 'short' }).replace('.', '').toUpperCase();
}

export function formatDateTime(value: Date | string): string {
  return `${formatDate(value)} · ${formatTime(value)}`;
}

export function isUpcoming(value: Date | string): boolean {
  const date = value instanceof Date ? value : new Date(value);
  return date.getTime() >= Date.now() - 12 * 60 * 60 * 1000;
}

export function isPast(value: Date | string): boolean {
  return !isUpcoming(value);
}

export function isWorkshopRegistrationOpen(data: {
  status: string;
  start?: Date;
  end?: Date;
}): boolean {
  if (!['open', 'upcoming'].includes(data.status)) return false;
  const now = Date.now() - 6 * 60 * 60 * 1000;
  if (data.end) return data.end.getTime() > now;
  return !data.start || data.start.getTime() > now;
}

export function normalizePath(path: string): string {
  let normalized = path.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
  if (normalized.length > 1) normalized = normalized.replace(/\/$/, '');
  return normalized || '/';
}

export function absoluteUrl(path: string, site: URL | undefined): string {
  if (path.startsWith('http')) return path;
  return new URL(path, site ?? new URL('https://practicacolectivaelrefugio.com')).toString();
}
