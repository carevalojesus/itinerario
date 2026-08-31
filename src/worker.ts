import { handle } from '@astrojs/cloudflare/handler';
import { DurableObject } from 'cloudflare:workers';

type Mensaje =
  | { tipo: 'check'; id: string; done: boolean; autor?: string; titulo?: string }
  | { tipo: 'diario'; id: string; texto: string; autor?: string }
  | { tipo: 'corazon'; key: string; delta: number; autor?: string }
  | { tipo: 'gasto'; concepto: string; monto: number; autor: string; parada?: string; medio?: string; lat?: number; lon?: number }
  | { tipo: 'editar-gasto'; id: string; concepto: string; monto: number; parada?: string; medio?: string }
  | { tipo: 'borrar-gasto'; id: string };

type Gasto = {
  id: string;
  concepto: string;
  monto: number;
  autor: string;
  parada?: string;
  medio?: string;
  lat?: number;
  lon?: number;
  ts: number;
};

const MEDIOS = ['efectivo', 'yape', 'plin', 'tarjeta'];

type Aviso = { id: string; titulo: string; cuerpo: string; url: string; autor: string; ts: number };

const VAPID_PUBLICA =
  'BFl4OhRIsNkmo28q2mULB0mYD7tJS89yDr4C_v8PUfl6Xe_2i8FbXbLOPKuDAee4iKcbqEeA9Sm4TSFINxPa3Ls';

const b64url = (b: Uint8Array) =>
  btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

const ID_OK = /^[a-z0-9-]{1,50}$/;

// Un solo objeto para todo el viaje: checks, diario y corazones,
// con WebSockets (hibernación) para que ambos celulares vean lo mismo al instante.
export class Viaje extends DurableObject<Env> {
  async fetch(request: Request): Promise<Response> {
    if (request.headers.get('Upgrade') !== 'websocket')
      return new Response('esperaba websocket', { status: 426 });
    const { 0: cliente, 1: servidor } = new WebSocketPair();
    this.ctx.acceptWebSocket(servidor);
    servidor.send(JSON.stringify({ tipo: 'estado', ...(await this.estado()) }));
    return new Response(null, { status: 101, webSocket: cliente });
  }

  async estado() {
    const [checks, diario, corazones, gastos, historial] = await Promise.all([
      this.ctx.storage.get<Record<string, boolean>>('checks'),
      this.ctx.storage.get<Record<string, string>>('diario'),
      this.ctx.storage.get<Record<string, number>>('corazones'),
      this.ctx.storage.get<Gasto[]>('gastos'),
      this.ctx.storage.get<Aviso[]>('historial'),
    ]);
    return {
      checks: checks ?? {},
      diario: diario ?? {},
      corazones: corazones ?? {},
      gastos: gastos ?? [],
      avisos: historial ?? [],
    };
  }

  async webSocketMessage(_ws: WebSocket, mensaje: string | ArrayBuffer) {
    let m: Mensaje;
    try {
      m = JSON.parse(String(mensaje));
    } catch {
      return;
    }
    if (m.tipo === 'check' && ID_OK.test(m.id) && typeof m.done === 'boolean') {
      const checks = (await this.ctx.storage.get<Record<string, boolean>>('checks')) ?? {};
      checks[m.id] = m.done;
      await this.ctx.storage.put('checks', checks);
      this.difundir({ tipo: 'check', id: m.id, done: m.done });
      // avisa solo al marcar; desmarcar suele ser corrección
      if (m.done && typeof m.autor === 'string' && m.autor)
        await this.notificar(
          m.autor,
          `check:${m.autor}`,
          `✅ ${m.autor} marcó una parada`,
          typeof m.titulo === 'string' ? m.titulo.slice(0, 80) : '',
          '/',
        );
    } else if (m.tipo === 'diario' && ID_OK.test(m.id) && typeof m.texto === 'string' && m.texto.length <= 2000) {
      const diario = (await this.ctx.storage.get<Record<string, string>>('diario')) ?? {};
      if (m.texto) diario[m.id] = m.texto;
      else delete diario[m.id];
      await this.ctx.storage.put('diario', diario);
      this.difundir({ tipo: 'diario', id: m.id, texto: m.texto });
      if (m.texto && typeof m.autor === 'string' && m.autor)
        await this.notificar(m.autor, `diario:${m.autor}:${m.id}`, `✍️ ${m.autor} escribió en el diario`, m.texto.slice(0, 80), `/parada/${m.id}/`);
    } else if (m.tipo === 'corazon' && typeof m.key === 'string' && m.key.length <= 100 && (m.delta === 1 || m.delta === -1)) {
      const corazones = (await this.ctx.storage.get<Record<string, number>>('corazones')) ?? {};
      corazones[m.key] = Math.max(0, (corazones[m.key] ?? 0) + m.delta);
      await this.ctx.storage.put('corazones', corazones);
      this.difundir({ tipo: 'corazon', key: m.key, n: corazones[m.key] });
      if (m.delta === 1 && typeof m.autor === 'string' && m.autor)
        await this.notificar(m.autor, `corazon:${m.autor}`, `❤️ A ${m.autor} le encantó una foto`, 'Mírala en el álbum', '/album/');
    } else if (
      m.tipo === 'gasto' &&
      typeof m.concepto === 'string' && m.concepto.trim().length > 0 && m.concepto.length <= 100 &&
      typeof m.monto === 'number' && Number.isFinite(m.monto) && m.monto > 0 && m.monto <= 100000 &&
      typeof m.autor === 'string' && m.autor.length > 0 && m.autor.length <= 30 &&
      (m.parada === undefined || ID_OK.test(m.parada))
    ) {
      const gastos = (await this.ctx.storage.get<Gasto[]>('gastos')) ?? [];
      const conGps =
        typeof m.lat === 'number' && Number.isFinite(m.lat) && Math.abs(m.lat) <= 90 &&
        typeof m.lon === 'number' && Number.isFinite(m.lon) && Math.abs(m.lon) <= 180;
      const gasto: Gasto = {
        id: crypto.randomUUID(),
        concepto: m.concepto.trim(),
        monto: Math.round(m.monto * 100) / 100,
        autor: m.autor,
        ...(m.parada ? { parada: m.parada } : {}),
        ...(m.medio && MEDIOS.includes(m.medio) ? { medio: m.medio } : {}),
        ...(conGps ? { lat: m.lat, lon: m.lon } : {}),
        ts: Date.now(),
      };
      gastos.push(gasto);
      await this.ctx.storage.put('gastos', gastos);
      this.difundir({ tipo: 'gasto', gasto });
      await this.notificar(gasto.autor, `gasto:${gasto.id}`, `💰 ${gasto.autor} anotó un gasto`, `${gasto.concepto} · S/ ${gasto.monto.toFixed(2)}`, '/gastos/');
    } else if (
      m.tipo === 'editar-gasto' &&
      typeof m.id === 'string' &&
      typeof m.concepto === 'string' && m.concepto.trim().length > 0 && m.concepto.length <= 100 &&
      typeof m.monto === 'number' && Number.isFinite(m.monto) && m.monto > 0 && m.monto <= 100000 &&
      (m.parada === undefined || ID_OK.test(m.parada))
    ) {
      const gastos = (await this.ctx.storage.get<Gasto[]>('gastos')) ?? [];
      const g = gastos.find((x) => x.id === m.id);
      if (g) {
        g.concepto = m.concepto.trim();
        g.monto = Math.round(m.monto * 100) / 100;
        if (m.medio && MEDIOS.includes(m.medio)) g.medio = m.medio;
        if (m.parada) g.parada = m.parada;
        else delete g.parada;
        await this.ctx.storage.put('gastos', gastos);
        this.difundir({ tipo: 'gasto-editado', gasto: g });
      }
    } else if (m.tipo === 'borrar-gasto' && typeof m.id === 'string') {
      const gastos = (await this.ctx.storage.get<Gasto[]>('gastos')) ?? [];
      // ponytail: cualquiera puede borrar — somos 2; el cliente solo ofrece borrar los propios
      await this.ctx.storage.put('gastos', gastos.filter((g) => g.id !== m.id));
      this.difundir({ tipo: 'gasto-borrado', id: m.id });
    }
  }

  // llamado por el endpoint de subida para avisar al otro celular
  async avisarFoto(parada: string, key: string, autor: string) {
    this.difundir({ tipo: 'foto', parada, key, autor });
    if (autor)
      await this.notificar(autor, `foto:${autor}:${parada}`, `📸 ${autor} subió fotos al álbum`, 'Tócalas para verlas', '/album/');
  }

  async avisarFotoBorrada(key: string) {
    const corazones = (await this.ctx.storage.get<Record<string, number>>('corazones')) ?? {};
    if (key in corazones) {
      delete corazones[key];
      await this.ctx.storage.put('corazones', corazones);
    }
    this.difundir({ tipo: 'foto-borrada', key });
  }

  // Guarda el aviso en el historial y manda push al resto (nunca al que hizo la acción).
  async notificar(actor: string, claveThrottle: string, titulo: string, cuerpo: string, url: string) {
    try {
      const historial = (await this.ctx.storage.get<Aviso[]>('historial')) ?? [];
      const aviso: Aviso = { id: crypto.randomUUID(), titulo, cuerpo, url, autor: actor, ts: Date.now() };
      historial.push(aviso);
      while (historial.length > 100) historial.shift(); // ponytail: tope fijo, suficiente para un viaje
      await this.ctx.storage.put('historial', historial);
      this.difundir({ tipo: 'aviso', aviso });

      // push: máx. 1 cada 3 min por tipo de evento
      const avisos = (await this.ctx.storage.get<Record<string, number>>('avisos')) ?? {};
      if (Date.now() - (avisos[claveThrottle] ?? 0) < 180_000) return;
      avisos[claveThrottle] = Date.now();
      await this.ctx.storage.put('avisos', avisos);

      const lista = await this.env.KV.list({ prefix: 'push:' });
      if (!lista.keys.length) return;
      await this.env.KV.put('ultimo-push', JSON.stringify({ titulo, cuerpo, url }));

      const jwts = new Map<string, string>();
      for (const k of lista.keys) {
        const sub = await this.env.KV.get<{ endpoint: string; autor: string }>(k.name, 'json');
        if (!sub || sub.autor === actor) continue;
        const aud = new URL(sub.endpoint).origin;
        if (!jwts.has(aud)) jwts.set(aud, await this.jwtVapid(aud));
        const r = await fetch(sub.endpoint, {
          method: 'POST',
          headers: { TTL: '86400', Authorization: `vapid t=${jwts.get(aud)}, k=${VAPID_PUBLICA}` },
        });
        if (r.status === 404 || r.status === 410) await this.env.KV.delete(k.name); // suscripción muerta
      }
    } catch {} // un push fallido jamás debe romper la acción original
  }

  async jwtVapid(aud: string): Promise<string> {
    const jwk = JSON.parse(this.env.VAPID_JWK);
    const llave = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
    const cod = new TextEncoder();
    const parte = (o: object) => b64url(cod.encode(JSON.stringify(o)));
    const sinFirma = `${parte({ typ: 'JWT', alg: 'ES256' })}.${parte({
      aud,
      exp: Math.floor(Date.now() / 1000) + 12 * 3600,
      sub: 'mailto:carevalojesus@gmail.com',
    })}`;
    const firma = new Uint8Array(
      await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, llave, cod.encode(sinFirma)),
    );
    return `${sinFirma}.${b64url(firma)}`;
  }

  difundir(obj: unknown) {
    const s = JSON.stringify(obj);
    for (const ws of this.ctx.getWebSockets()) {
      try {
        ws.send(s);
      } catch {}
    }
  }
}

export default {
  async fetch(request, env, ctx) {
    if (new URL(request.url).pathname === '/api/ws')
      return env.VIAJE.getByName('trujillo').fetch(request);
    return handle(request, env, ctx);
  },
} satisfies ExportedHandler<Env>;
