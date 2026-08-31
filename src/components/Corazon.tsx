import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { estado, suscribir, enviar, misCorazones, guardarMisCorazones } from '../lib/viaje';

// Botón de corazón para la foto abierta en el lightbox.
export function BotonCorazon({ fotoKey }: { fotoKey: string }) {
  const [n, setN] = useState(0);
  const [mio, setMio] = useState(false);

  useEffect(() => {
    setMio(misCorazones().includes(fotoKey));
    setN(estado.corazones[fotoKey] ?? 0); // estado ya recibido antes de montar (navegación SPA)
    return suscribir((m) => {
      if (m.tipo === 'estado' || (m.tipo === 'corazon' && m.key === fotoKey))
        setN(estado.corazones[fotoKey] ?? 0);
    });
  }, [fotoKey]);

  function alternar(e: React.MouseEvent) {
    e.stopPropagation(); // que no cierre el lightbox
    const delta = mio ? -1 : 1;
    setMio(!mio);
    setN((v) => Math.max(0, v + delta)); // optimista; el eco confirma
    guardarMisCorazones(
      mio ? misCorazones().filter((k) => k !== fotoKey) : [...misCorazones(), fotoKey],
    );
    let autor = '';
    try {
      autor = localStorage.getItem('nombre') ?? '';
    } catch {}
    enviar({ tipo: 'corazon', key: fotoKey, delta, autor });
  }

  return (
    <button
      type="button"
      className={`corazon${mio ? ' mio' : ''}`}
      onClick={alternar}
      aria-pressed={mio}
      aria-label={mio ? 'Quitar corazón' : 'Dar corazón'}
    >
      <Heart size={20} fill={mio ? 'currentColor' : 'none'} />
      {n > 0 && <span>{n}</span>}
    </button>
  );
}

// Insignia pequeña sobre la miniatura, solo si tiene corazones.
export function InsigniaCorazon({ fotoKey }: { fotoKey: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    setN(estado.corazones[fotoKey] ?? 0); // estado ya recibido antes de montar (navegación SPA)
    return suscribir((m) => {
      if (m.tipo === 'estado' || (m.tipo === 'corazon' && m.key === fotoKey))
        setN(estado.corazones[fotoKey] ?? 0);
    });
  }, [fotoKey]);
  if (!n) return null;
  return (
    <span className="insignia-corazon" aria-label={`${n} corazones`}>
      <Heart size={10} fill="currentColor" /> {n}
    </span>
  );
}
