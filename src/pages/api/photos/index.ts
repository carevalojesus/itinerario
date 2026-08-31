import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';

export const prerender = false;

const MAX_BYTES = 8 * 1024 * 1024;

export const GET: APIRoute = async ({ url }) => {
  const parada = url.searchParams.get('parada');
  if (parada !== null && !/^[a-z0-9-]{1,50}$/.test(parada)) return Response.json([]);
  // ponytail: sin parada lista todo el viaje, tope 1000 fotos — paginar si algún día se pasa
  const lista = await env.FOTOS.list({
    prefix: parada ? `${parada}/` : undefined,
    limit: 1000,
    include: ['customMetadata'],
  });
  return Response.json(
    lista.objects.map((o) => {
      let autor = '';
      try {
        autor = decodeURIComponent(o.customMetadata?.autor ?? '');
      } catch {}
      return { key: o.key, autor };
    }),
  );
};

export const POST: APIRoute = async ({ request, url }) => {
  if (request.headers.get('x-pin') !== env.PIN)
    return new Response('PIN incorrecto', { status: 401 });

  const parada = url.searchParams.get('parada') ?? '';
  if (!/^[a-z0-9-]{1,50}$/.test(parada)) return new Response('parada inválida', { status: 400 });

  const tipo = request.headers.get('content-type') ?? '';
  if (!tipo.startsWith('image/')) return new Response('solo imágenes', { status: 400 });
  if (Number(request.headers.get('content-length')) > MAX_BYTES)
    return new Response('foto muy pesada (máx 8 MB)', { status: 413 });

  const autorCodificado = (request.headers.get('x-autor') ?? '').slice(0, 120);
  let autor = '';
  try {
    autor = decodeURIComponent(autorCodificado);
  } catch {}

  const key = `${parada}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;
  await env.FOTOS.put(key, request.body, {
    httpMetadata: { contentType: tipo },
    customMetadata: { autor: autorCodificado },
  });
  await env.VIAJE.getByName('trujillo').avisarFoto(parada, key, autor);
  return Response.json({ key });
};
