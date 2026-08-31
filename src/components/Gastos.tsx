import { useEffect, useState } from 'react';
import { Trash2, Plus, MapPin, Pencil, Check } from 'lucide-react';
import { estado, suscribir, enviar, type Gasto } from '../lib/viaje';
import QuienEres from './QuienEres';

type Lugar = { id: string; nombre: string };

const MEDIOS: Record<string, string> = {
  efectivo: 'Efectivo',
  yape: 'Yape',
  plin: 'Plin',
  tarjeta: 'Tarjeta',
};

const soles = (n: number) =>
  `S/ ${n.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const leerNombre = () => {
  try {
    return localStorage.getItem('nombre');
  } catch {
    return null;
  }
};

// Ubicación actual con timeout corto; null si no hay permiso o señal.
const ubicacion = (): Promise<{ lat: number; lon: number } | null> =>
  new Promise((res) => {
    if (!navigator.geolocation) return res(null);
    navigator.geolocation.getCurrentPosition(
      (p) => res({ lat: p.coords.latitude, lon: p.coords.longitude }),
      () => res(null),
      { timeout: 5000, maximumAge: 60000 },
    );
  });

export default function Gastos({ lugares }: { lugares: Lugar[] }) {
  const [gastos, setGastos] = useState<Gasto[]>([]);
  const [nombre, setNombre] = useState<string | null>(null);
  const [conGps, setConGps] = useState(true);
  const [editando, setEditando] = useState<Gasto | null>(null);
  const porId = Object.fromEntries(lugares.map((l) => [l.id, l.nombre]));

  useEffect(() => {
    setNombre(leerNombre());
    setGastos([...estado.gastos]); // estado ya recibido antes de montar (navegación SPA)
    return suscribir((m) => {
      if (m.tipo === 'estado' || m.tipo === 'gasto' || m.tipo === 'gasto-editado' || m.tipo === 'gasto-borrado')
        setGastos([...estado.gastos]);
    });
  }, []);

  async function agregar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const datos = new FormData(form);
    const concepto = String(datos.get('concepto') ?? '').trim();
    const monto = Number(String(datos.get('monto') ?? '').replace(',', '.'));
    const parada = String(datos.get('parada') ?? '');
    const medio = String(datos.get('medio') ?? 'efectivo');
    if (!concepto || !Number.isFinite(monto) || monto <= 0 || !nombre) return;
    if (editando) {
      // editar no toca el GPS original
      enviar({
        tipo: 'editar-gasto',
        id: editando.id,
        concepto,
        monto,
        medio,
        ...(parada ? { parada } : {}),
      });
      setEditando(null);
    } else {
      const gps = conGps ? await ubicacion() : null;
      enviar({
        tipo: 'gasto',
        concepto,
        monto,
        autor: nombre,
        medio,
        ...(parada ? { parada } : {}),
        ...(gps ?? {}),
      });
    }
    form.reset();
  }

  function empezarEdicion(g: Gasto) {
    setEditando(g);
    document.querySelector('.gastos-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  const total = gastos.reduce((s, g) => s + g.monto, 0);
  const porPersona = new Map<string, number>();
  for (const g of gastos) porPersona.set(g.autor, (porPersona.get(g.autor) ?? 0) + g.monto);
  const ordenados = [...gastos].sort((a, b) => b.ts - a.ts);

  return (
    <div className="gastos">
      <div className="gastos-total">
        <span className="gastos-cifra">{soles(total)}</span>
        <span className="gastos-sub">
          {gastos.length === 0
            ? 'gastado hasta ahora'
            : [...porPersona].map(([a, n]) => `${a}: ${soles(n)}`).join(' · ')}
        </span>
      </div>

      {nombre === null ? (
        <QuienEres onElegir={setNombre} />
      ) : (
        <form className="gastos-form" onSubmit={agregar} key={editando?.id ?? 'nuevo'}>
          {editando && <p className="gastos-editando">✏️ Editando «{editando.concepto}»</p>}
          <input name="concepto" className="ancho" placeholder="¿En qué? (taxi, ceviche…)" aria-label="Concepto" maxLength={100} defaultValue={editando?.concepto ?? ''} required />
          <input name="monto" inputMode="decimal" placeholder="S/" aria-label="Monto en soles" defaultValue={editando?.monto ?? ''} required />
          <select name="medio" aria-label="Medio de pago" defaultValue={editando?.medio ?? 'efectivo'}>
            <option value="efectivo">💵 Efectivo</option>
            <option value="yape">📱 Yape</option>
            <option value="plin">📱 Plin</option>
            <option value="tarjeta">💳 Tarjeta</option>
          </select>
          <select name="parada" aria-label="Lugar (opcional)" defaultValue={editando?.parada ?? ''}>
            <option value="">¿Dónde? (opcional)</option>
            {lugares.map((l) => (
              <option key={l.id} value={l.id}>{l.nombre}</option>
            ))}
          </select>
          <div className="gastos-pie">
            {editando ? (
              <button type="button" className="gps" onClick={() => setEditando(null)}>
                Cancelar
              </button>
            ) : (
              <button
                type="button"
                className={`gps${conGps ? ' activo' : ''}`}
                aria-pressed={conGps}
                title="Guardar la ubicación GPS con el gasto"
                onClick={() => setConGps(!conGps)}
              >
                <MapPin size={14} /> GPS
              </button>
            )}
            <button type="submit" className="primario">
              {editando ? <><Check size={16} /> Guardar</> : <><Plus size={16} /> Anotar</>}
            </button>
          </div>
        </form>
      )}

      <ul className="gastos-lista">
        {ordenados.map((g) => (
          <li key={g.id}>
            <div className="gasto-info">
              <span className="gasto-concepto">{g.concepto}</span>
              <span className="gasto-meta">
                {g.autor}
                {g.medio ? ` · ${MEDIOS[g.medio] ?? g.medio}` : ''}
                {g.parada && porId[g.parada] ? ` · ${porId[g.parada]}` : ''}
                {typeof g.lat === 'number' && (
                  <>
                    {' · '}
                    <a
                      className="gasto-gps"
                      href={`https://maps.google.com/?q=${g.lat},${g.lon}`}
                      target="_blank"
                      rel="noopener"
                    >
                      📍 mapa
                    </a>
                  </>
                )}
              </span>
            </div>
            <div className="gasto-der">
              <span className="gasto-monto">{soles(g.monto)}</span>
              {g.autor === nombre && (
                <div className="gasto-acciones">
                  <button
                    type="button"
                    className="gasto-editar"
                    aria-label={`Editar ${g.concepto}`}
                    onClick={() => empezarEdicion(g)}
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    className="gasto-borrar"
                    aria-label={`Borrar ${g.concepto}`}
                    onClick={() => enviar({ tipo: 'borrar-gasto', id: g.id })}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
      {gastos.length === 0 && (
        <p className="gastos-vacio">Aún no hay gastos anotados — el primero será el taxi de mañana. 😄</p>
      )}
    </div>
  );
}
