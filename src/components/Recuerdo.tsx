import { useEffect, useState } from 'react';
import { Camera, CheckCheck, PenLine, Wallet, Heart, CalendarDays, CreditCard } from 'lucide-react';
import { estado, suscribir } from '../lib/viaje';
import type { Foto } from './Album';

type Lugar = { id: string; nombre: string };

const soles = (n: number) =>
  `S/ ${n.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const MEDIOS: Record<string, string> = {
  efectivo: '💵 Efectivo',
  yape: '📱 Yape',
  plin: '📱 Plin',
  tarjeta: '💳 Tarjeta',
};

export default function Recuerdo({ lugares, totalParadas }: { lugares: Lugar[]; totalParadas: number }) {
  const [, setTic] = useState(0);
  const [fotos, setFotos] = useState<Foto[]>([]);
  const porId = Object.fromEntries(lugares.map((l) => [l.id, l.nombre]));

  useEffect(() => {
    fetch('/api/photos')
      .then((r) => (r.ok ? r.json() : []))
      .then(setFotos)
      .catch(() => {});
    setTic((t) => t + 1); // estado ya recibido antes de montar (navegación SPA)
    return suscribir(() => setTic((t) => t + 1));
  }, []);

  const checks = Object.values(estado.checks).filter(Boolean).length;
  const entradas = Object.entries(estado.diario).filter(([, t]) => t);
  const total = estado.gastos.reduce((s, g) => s + g.monto, 0);

  const porDia = new Map<string, number>();
  for (const g of estado.gastos) {
    const dia = new Date(g.ts).toLocaleDateString('es-PE', {
      weekday: 'long',
      day: 'numeric',
      timeZone: 'America/Lima',
    });
    porDia.set(dia, (porDia.get(dia) ?? 0) + g.monto);
  }
  const porMedio = new Map<string, number>();
  for (const g of estado.gastos) {
    const m = g.medio ?? 'efectivo';
    porMedio.set(m, (porMedio.get(m) ?? 0) + g.monto);
  }

  const queridas = Object.entries(estado.corazones)
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  return (
    <div className="recuerdo">
      <div className="stats">
        <div className="stat"><Camera size={20} /><strong>{fotos.length}</strong><span>fotos</span></div>
        <div className="stat"><CheckCheck size={20} /><strong>{checks}/{totalParadas}</strong><span>paradas vividas</span></div>
        <div className="stat"><PenLine size={20} /><strong>{entradas.length}</strong><span>páginas de diario</span></div>
        <div className="stat"><Wallet size={20} /><strong>{soles(total)}</strong><span>gastados</span></div>
      </div>

      {estado.gastos.length > 0 && (
        <section className="ficha">
          <h2><CalendarDays size={19} /> Gastos por día</h2>
          <ul>
            {[...porDia].map(([dia, monto]) => (
              <li key={dia} className="fila-monto"><span>{dia}</span><strong>{soles(monto)}</strong></li>
            ))}
          </ul>
        </section>
      )}

      {estado.gastos.length > 0 && (
        <section className="ficha">
          <h2><CreditCard size={19} /> Gastos por medio de pago</h2>
          <ul>
            {[...porMedio].sort((a, b) => b[1] - a[1]).map(([medio, monto]) => (
              <li key={medio} className="fila-monto"><span>{MEDIOS[medio] ?? medio}</span><strong>{soles(monto)}</strong></li>
            ))}
          </ul>
        </section>
      )}

      {queridas.length > 0 && (
        <section className="ficha">
          <h2><Heart size={19} /> Las más queridas</h2>
          <div className="queridas">
            {queridas.map(([key, n]) => (
              <div className="querida" key={key}>
                <img src={`/api/photos/${key}`} alt="Foto querida" loading="lazy" />
                <span>❤ {n}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {entradas.length > 0 && (
        <section className="ficha">
          <h2><PenLine size={19} /> El diario del viaje</h2>
          {entradas.map(([id, texto]) => (
            <blockquote className="diario-recuerdo" key={id}>
              <strong>{porId[id] ?? id}</strong>
              <p>{texto}</p>
            </blockquote>
          ))}
        </section>
      )}

      {fotos.length === 0 && estado.gastos.length === 0 && entradas.length === 0 && (
        <p className="galeria-vacia">El recuerdo se irá escribiendo solo, con cada foto, check y gasto del viaje.</p>
      )}
    </div>
  );
}
