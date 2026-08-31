import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  let body: { endpoint?: unknown; autor?: unknown };
  try {
    body = await request.json();
  } catch {
    return new Response('JSON inválido', { status: 400 });
  }
  const { endpoint, autor } = body;
  if (
    typeof endpoint !== 'string' || !endpoint.startsWith('https://') || endpoint.length > 1000 ||
    typeof autor !== 'string' || autor.length < 1 || autor.length > 30
  )
    return new Response('petición inválida', { status: 400 });

  const hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(endpoint)))]
    .slice(0, 12)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  await env.KV.put(`push:${hash}`, JSON.stringify({ endpoint, autor }));
  return Response.json({ ok: true });
};
