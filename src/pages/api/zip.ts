import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';

export const prerender = false;

// ZIP sin compresión (los JPEG ya vienen comprimidos) — formato armado a mano, cero dependencias.

const TABLA = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();

function crc32(d: Uint8Array) {
  let c = 0xffffffff;
  for (let i = 0; i < d.length; i++) c = TABLA[(c ^ d[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function zipStore(archivos: { nombre: string; datos: Uint8Array }[]): Uint8Array {
  const cod = new TextEncoder();
  const partes: Uint8Array[] = [];
  const centrales: Uint8Array[] = [];
  let offset = 0;

  for (const a of archivos) {
    const nombre = cod.encode(a.nombre);
    const crc = crc32(a.datos);
    const local = new Uint8Array(30 + nombre.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, a.datos.length, true);
    lv.setUint32(22, a.datos.length, true);
    lv.setUint16(26, nombre.length, true);
    local.set(nombre, 30);
    partes.push(local, a.datos);

    const central = new Uint8Array(46 + nombre.length);
    const cv = new DataView(central.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, a.datos.length, true);
    cv.setUint32(24, a.datos.length, true);
    cv.setUint16(28, nombre.length, true);
    cv.setUint32(42, offset, true);
    central.set(nombre, 46);
    centrales.push(central);

    offset += local.length + a.datos.length;
  }

  const cdTam = centrales.reduce((s, c) => s + c.length, 0);
  const fin = new Uint8Array(22);
  const fv = new DataView(fin.buffer);
  fv.setUint32(0, 0x06054b50, true);
  fv.setUint16(8, archivos.length, true);
  fv.setUint16(10, archivos.length, true);
  fv.setUint32(12, cdTam, true);
  fv.setUint32(16, offset, true);

  const total = offset + cdTam + 22;
  const salida = new Uint8Array(total);
  let p = 0;
  for (const parte of [...partes, ...centrales, fin]) {
    salida.set(parte, p);
    p += parte.length;
  }
  return salida;
}

const EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/heic': 'heic',
};

export const GET: APIRoute = async ({ url }) => {
  const parada = url.searchParams.get('parada') ?? '';
  if (!/^[a-z0-9-]{1,50}$/.test(parada)) return new Response('parada inválida', { status: 400 });

  const lista = await env.FOTOS.list({ prefix: `${parada}/`, limit: 500 });
  if (!lista.objects.length) return new Response('sin fotos', { status: 404 });

  const archivos = [];
  let n = 0;
  for (const o of lista.objects) {
    const obj = await env.FOTOS.get(o.key);
    if (!obj) continue;
    n++;
    const ext = EXT[obj.httpMetadata?.contentType ?? ''] ?? 'jpg';
    archivos.push({
      nombre: `${parada}-${String(n).padStart(2, '0')}.${ext}`,
      datos: new Uint8Array(await obj.arrayBuffer()),
    });
  }

  return new Response(zipStore(archivos), {
    headers: {
      'content-type': 'application/zip',
      'content-disposition': `attachment; filename="fotos-${parada}.zip"`,
    },
  });
};
