import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, Share2, Trash2 } from 'lucide-react';
import { BotonCorazon } from './Corazon';
import type { Foto } from './Album';

// Visor a pantalla completa: flechas, swipe y teclado para recorrer las fotos.
export default function Visor({
  fotos,
  inicial,
  onCerrar,
}: {
  fotos: Foto[];
  inicial: Foto;
  onCerrar: () => void;
}) {
  const [idx, setIdx] = useState(Math.max(0, fotos.findIndex((f) => f.key === inicial.key)));
  const [puedeCompartir, setPuedeCompartir] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const toqueX = useRef(0);
  const foto = fotos[idx] ?? inicial;
  const varios = fotos.length > 1;
  const mover = (d: number) => {
    setConfirmar(false);
    setIdx((i) => (i + d + fotos.length) % fotos.length);
  };

  const leer = (k: string) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  };
  const mia = Boolean(foto.autor && foto.autor === leer('nombre') && leer('pin'));

  // si la lista encoge (foto borrada), reacomodar o cerrar
  useEffect(() => {
    if (!fotos.length) onCerrar();
    else if (idx >= fotos.length) setIdx(fotos.length - 1);
  }, [fotos.length]);

  async function borrar(e: React.MouseEvent) {
    e.stopPropagation();
    if (!confirmar) {
      setConfirmar(true);
      return;
    }
    setConfirmar(false);
    try {
      await fetch(`/api/photos/${foto.key}`, {
        method: 'DELETE',
        headers: {
          'x-pin': leer('pin') ?? '',
          'x-autor': encodeURIComponent(leer('nombre') ?? ''),
        },
      });
      // la lista del padre se actualiza por el broadcast del websocket
    } catch {}
  }

  useEffect(() => {
    setPuedeCompartir(typeof navigator !== 'undefined' && 'canShare' in navigator);
  }, []);

  async function compartir(e: React.MouseEvent) {
    e.stopPropagation();
    try {
      const blob = await fetch(`/api/photos/${foto.key}`).then((r) => r.blob());
      const archivo = new File([blob], `trujillo-${foto.key.replace('/', '-')}.jpg`, {
        type: blob.type || 'image/jpeg',
      });
      if (navigator.canShare({ files: [archivo] })) await navigator.share({ files: [archivo] });
    } catch {} // compartir cancelado o no soportado: no pasa nada
  }

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCerrar();
      if (e.key === 'ArrowLeft' && varios) mover(-1);
      if (e.key === 'ArrowRight' && varios) mover(1);
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [varios]);

  return (
    <div
      className="lightbox"
      onClick={onCerrar}
      onTouchStart={(e) => (toqueX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - toqueX.current;
        if (varios && Math.abs(dx) > 40) mover(dx < 0 ? 1 : -1);
      }}
    >
      {varios && (
        <button
          type="button"
          className="nav-foto izq"
          aria-label="Foto anterior"
          onClick={(e) => {
            e.stopPropagation();
            mover(-1);
          }}
        >
          <ChevronLeft size={26} />
        </button>
      )}
      <img src={`/api/photos/${foto.key}`} alt="Foto del viaje ampliada" />
      {varios && (
        <button
          type="button"
          className="nav-foto der"
          aria-label="Foto siguiente"
          onClick={(e) => {
            e.stopPropagation();
            mover(1);
          }}
        >
          <ChevronRight size={26} />
        </button>
      )}
      <div className="lightbox-pie" onClick={(e) => e.stopPropagation()}>
        {foto.autor && <span className="lightbox-autor">Foto de {foto.autor}</span>}
        {varios && (
          <span className="lightbox-contador">
            {idx + 1} / {fotos.length}
          </span>
        )}
        {puedeCompartir && (
          <button
            type="button"
            className="descargar"
            aria-label="Compartir foto"
            title="Compartir por WhatsApp u otra app"
            onClick={compartir}
          >
            <Share2 size={18} />
          </button>
        )}
        <a
          className="descargar"
          href={`/api/photos/${foto.key}`}
          download={`trujillo-${foto.key.replace('/', '-')}.jpg`}
          aria-label="Descargar foto"
          title="Descargar esta foto"
        >
          <Download size={18} />
        </a>
        <BotonCorazon fotoKey={foto.key} />
        {mia && (
          <button
            type="button"
            className={`descargar borrar-foto${confirmar ? ' confirmando' : ''}`}
            aria-label={confirmar ? 'Confirmar borrado' : 'Borrar foto'}
            title="Borrar esta foto"
            onClick={borrar}
          >
            {confirmar ? '¿Borrar?' : <Trash2 size={18} />}
          </button>
        )}
      </div>
    </div>
  );
}
