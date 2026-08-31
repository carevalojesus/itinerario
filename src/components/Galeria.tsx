import { useEffect, useState } from 'react';
import { Camera, Download } from 'lucide-react';
import { suscribir } from '../lib/viaje';
import { InsigniaCorazon } from './Corazon';
import Visor from './Visor';
import type { Foto } from './Album';

type Lugar = { id: string; titulo: string; dia: string };

export default function Galeria({ lugares }: { lugares: Lugar[] }) {
  const [fotos, setFotos] = useState<Foto[] | null>(null);
  const [abierta, setAbierta] = useState<Foto | null>(null);

  useEffect(() => {
    fetch('/api/photos')
      .then((r) => (r.ok ? r.json() : []))
      .then(setFotos)
      .catch(() => setFotos([]));
    return suscribir((m) => {
      if (m.tipo === 'foto')
        setFotos((f) =>
          !f || f.some((x) => x.key === m.key) ? f : [...f, { key: m.key, autor: m.autor ?? '' }],
        );
      if (m.tipo === 'foto-borrada') setFotos((f) => (f ? f.filter((x) => x.key !== m.key) : f));
    });
  }, []);

  if (!fotos)
    return (
      <div className="galeria-ghost" aria-label="Cargando el álbum">
        {[120, 170, 100, 150, 130, 180, 110, 140].map((h, i) => (
          <div key={i} className="ghost" style={{ height: h }} />
        ))}
      </div>
    );

  const grupos = lugares
    .map((l) => ({ ...l, fotos: fotos.filter((f) => f.key.startsWith(`${l.id}/`)) }))
    .filter((g) => g.fotos.length > 0);

  if (!grupos.length)
    return (
      <div className="galeria-vacia">
        <Camera size={44} strokeWidth={1.5} />
        <p>Aún no hay fotos — se irán sumando en cada parada del viaje.</p>
      </div>
    );

  return (
    <>
      {grupos.map((g) => (
        <section className="galeria-lugar" key={g.id}>
          <h2>{g.titulo}</h2>
          <p className="cuando">
            {g.dia} · {g.fotos.length} foto{g.fotos.length > 1 ? 's' : ''}
            {' · '}
            <a className="descarga-album" href={`/api/zip?parada=${g.id}`}>
              <Download size={13} /> descargar todas
            </a>
          </p>
          <div className="galeria-grid">
            {g.fotos.map((f) => (
              <button key={f.key} type="button" className="foto" onClick={() => setAbierta(f)}>
                <img src={`/api/photos/${f.key}`} alt={`Foto en ${g.titulo}`} loading="lazy" />
                <InsigniaCorazon fotoKey={f.key} />
              </button>
            ))}
          </div>
        </section>
      ))}
      {abierta && <Visor fotos={fotos} inicial={abierta} onCerrar={() => setAbierta(null)} />}
    </>
  );
}
