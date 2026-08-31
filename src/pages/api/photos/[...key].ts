import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';

export const prerender = false;

export const GET: APIRoute = async ({ params }) => {
  const obj = await env.FOTOS.get(params.key ?? '');
  if (!obj) return new Response('no encontrada', { status: 404 });
  return new Response(obj.body, {
    headers: {
      'content-type': obj.httpMetadata?.contentType ?? 'image/jpeg',
      'cache-control': 'public, max-age=31536000, immutable',
      etag: obj.httpEtag,
    },
  });
};

export const DELETE: APIRoute = async ({ params, request }) => {
  if (request.headers.get('x-pin') !== env.PIN)
    return new Response('PIN incorrecto', { status: 401 });
  const key = params.key ?? '';
  const obj = await env.FOTOS.head(key);
  if (!obj) return new Response('no encontrada', { status: 404 });

  let autor = '';
  try {
    autor = decodeURIComponent(obj.customMetadata?.autor ?? '');
  } catch {}
  let quien = '';
  try {
    quien = decodeURIComponent(request.headers.get('x-autor') ?? '');
  } catch {}
  if (!autor || autor !== quien)
    return new Response('solo quien la subió puede borrarla', { status: 403 });

  await env.FOTOS.delete(key);
  await env.VIAJE.getByName('trujillo').avisarFotoBorrada(key);
  return Response.json({ ok: true });
};
