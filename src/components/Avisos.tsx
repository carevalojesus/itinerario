import { useEffect, useState } from 'react';
import { BellOff, CheckCheck } from 'lucide-react';
import { estado, suscribir } from '../lib/viaje';

const leerNombre = () => {
  try {
    return localStorage.getItem('nombre');
  } catch {
    return null;
  }
};

const cuando = (ts: number) =>
  new Date(ts).toLocaleString('es-PE', {
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Lima',
  });

export default function Avisos() {
  const [, setTic] = useState(0);
  const [leidoHasta, setLeidoHasta] = useState(Number.MAX_SAFE_INTEGER);
  const [nombre, setNombre] = useState<string | null>(null);

  useEffect(() => {
    setNombre(leerNombre());
    try {
      setLeidoHasta(Number(localStorage.getItem('avisos-leidos') ?? 0));
    } catch {
      setLeidoHasta(0);
    }
    setTic((t) => t + 1); // estado ya recibido antes de montar (navegación SPA)
    return suscribir((m) => {
      if (m.tipo === 'estado' || m.tipo === 'aviso') setTic((t) => t + 1);
    });
  }, []);

  // solo lo que hizo el otro: tus propias acciones no son noticias
  const lista = estado.avisos.filter((a) => a.autor !== nombre).slice().reverse();
  const sinLeer = lista.filter((a) => a.ts > leidoHasta).length;

  function marcarLeido() {
    const ahora = Date.now();
    try {
      localStorage.setItem('avisos-leidos', String(ahora));
    } catch {}
    setLeidoHasta(ahora);
  }

  if (!lista.length)
    return (
      <div className="galeria-vacia">
        <BellOff size={44} strokeWidth={1.5} />
        <p>Aún no hay avisos — aquí aparecerá lo que haga el otro: fotos, checks, diario y gastos.</p>
      </div>
    );

  return (
    <>
      {sinLeer > 0 && (
        <button type="button" className="marcar-leido" onClick={marcarLeido}>
          <CheckCheck size={16} /> Marcar {sinLeer} como leído{sinLeer > 1 ? 's' : ''}
        </button>
      )}
      <ul className="avisos-lista">
        {lista.map((a) => (
          <li key={a.id} className={a.ts > leidoHasta ? 'sin-leer' : ''}>
            <a href={a.url || '/'}>
              <span className="aviso-titulo">{a.titulo}</span>
              {a.cuerpo && <span className="aviso-cuerpo">{a.cuerpo}</span>}
              <span className="aviso-cuando">{cuando(a.ts)}</span>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
