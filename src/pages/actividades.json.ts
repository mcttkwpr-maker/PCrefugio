import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

export const GET: APIRoute = async () => {
  const [events, workshops] = await Promise.all([
    getCollection('events', ({ data }) => !data.draft),
    getCollection('workshops', ({ data }) => !data.draft),
  ]);

  const activities = [
    ...events.map((event) => ({
      type: 'event',
      slug: event.id,
      title: event.data.title,
      capacity: event.data.capacity ?? null,
      registration: event.data.registration,
      status: event.data.status,
      start: event.data.start.toISOString(),
    })),
    ...workshops.map((workshop) => ({
      type: 'workshop',
      slug: workshop.id,
      title: workshop.data.title,
      capacity: workshop.data.capacity ?? null,
      registration: workshop.data.registration,
      status: workshop.data.status,
      start: workshop.data.start?.toISOString() ?? null,
    })),
  ];

  return new Response(JSON.stringify({ activities }), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=60',
    },
  });
};
