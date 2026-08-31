import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';

export const prerender = false;

export const GET: APIRoute = async () => {
  const { results } = await env.DB.prepare(
    'SELECT id, nombre, apellido, nacimiento FROM personas ORDER BY id',
  ).all();
  return Response.json(results, {
    headers: { 'cache-control': 'public, max-age=3600' },
  });
};
