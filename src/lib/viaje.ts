// Conexión WebSocket única compartida por todas las islas de la página.

export type Gasto = {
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

export type Aviso = {
  id: string;
  titulo: string;
  cuerpo: string;
  url: string;
  autor: string;
  ts: number;
};

export type Estado = {
  checks: Record<string, boolean>;
  diario: Record<string, string>;
  corazones: Record<string, number>;
  gastos: Gasto[];
  avisos: Aviso[];
};

export const estado: Estado = { checks: {}, diario: {}, corazones: {}, gastos: [], avisos: [] };

type Oyente = (m: any) => void;
const oyentes = new Set<Oyente>();
let ws: WebSocket | null = null;

function conectar() {
  const proto = location.protocol === 'https:' ? 'wss' : 'ws';
  ws = new WebSocket(`${proto}://${location.host}/api/ws`);
  ws.onmessage = (e) => {
    let m: any;
    try {
      m = JSON.parse(e.data);
    } catch {
      return;
    }
    if (m.tipo === 'estado') {
      estado.checks = m.checks ?? {};
      estado.diario = m.diario ?? {};
      estado.corazones = m.corazones ?? {};
      estado.gastos = m.gastos ?? [];
      estado.avisos = m.avisos ?? [];
    } else if (m.tipo === 'aviso') {
      if (!estado.avisos.some((a) => a.id === m.aviso.id)) estado.avisos.push(m.aviso);
    } else if (m.tipo === 'check') estado.checks[m.id] = m.done;
    else if (m.tipo === 'diario') estado.diario[m.id] = m.texto;
    else if (m.tipo === 'corazon') estado.corazones[m.key] = m.n;
    else if (m.tipo === 'gasto') {
      if (!estado.gastos.some((g) => g.id === m.gasto.id)) estado.gastos.push(m.gasto);
    } else if (m.tipo === 'gasto-editado')
      estado.gastos = estado.gastos.map((g) => (g.id === m.gasto.id ? m.gasto : g));
    else if (m.tipo === 'gasto-borrado')
      estado.gastos = estado.gastos.filter((g) => g.id !== m.id);
    oyentes.forEach((f) => f(m));
  };
  ws.onclose = () => setTimeout(conectar, 3000); // ponytail: reintento fijo cada 3 s
  ws.onerror = () => ws?.close();
}

export function suscribir(f: Oyente): () => void {
  if (!ws) conectar();
  oyentes.add(f);
  return () => oyentes.delete(f);
}

export function enviar(m: object) {
  if (ws?.readyState === WebSocket.OPEN) ws.send(JSON.stringify(m));
}

export function misCorazones(): string[] {
  try {
    return JSON.parse(localStorage.getItem('corazones-mios') ?? '[]');
  } catch {
    return [];
  }
}

export function guardarMisCorazones(keys: string[]) {
  try {
    localStorage.setItem('corazones-mios', JSON.stringify(keys));
  } catch {}
}
