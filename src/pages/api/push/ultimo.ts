import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';

export const prerender = false;

// El push viaja sin payload (evita el cifrado aes128gcm): el service worker
// consulta aquí el último evento para componer la notificación.
export const GET: APIRoute = async () => {
  const data = (await env.KV.get('ultimo-push')) ?? '{"titulo":"Trujillo 2026","cuerpo":"Hay novedades del viaje","url":"/"}';
  return new Response(data, { headers: { 'content-type': 'application/json' } });
};
