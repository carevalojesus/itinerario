import { useEffect, useState } from 'react';
import { PenLine } from 'lucide-react';
import { estado, suscribir, enviar } from '../lib/viaje';

export default function Diario({ parada }: { parada: string }) {
  const [texto, setTexto] = useState('');
  const [editando, setEditando] = useState(false);
  const [borrador, setBorrador] = useState('');

  useEffect(() => {
    setTexto(estado.diario[parada] ?? ''); // estado ya recibido antes de montar (navegación SPA)
    return suscribir((m) => {
      if (m.tipo === 'estado' || (m.tipo === 'diario' && m.id === parada))
        setTexto(estado.diario[parada] ?? '');
    });
  }, []);

  function guardar() {
    const limpio = borrador.trim();
    setTexto(limpio);
    setEditando(false);
    let autor = '';
    try {
      autor = localStorage.getItem('nombre') ?? '';
    } catch {}
    enviar({ tipo: 'diario', id: parada, texto: limpio, autor });
  }

  if (editando)
    return (
      <div className="diario editando">
        <textarea
          value={borrador}
          onChange={(e) => setBorrador(e.target.value)}
          maxLength={2000}
          rows={3}
          placeholder="¿Cómo estuvo? Escríbelo para recordarlo…"
          autoFocus
        />
        <div className="diario-botones">
          <button type="button" className="primario" onClick={guardar}>Guardar</button>
          <button type="button" onClick={() => setEditando(false)}>Cancelar</button>
        </div>
      </div>
    );

  if (texto)
    return (
      <blockquote
        className="diario"
        onClick={() => {
          setBorrador(texto);
          setEditando(true);
        }}
        title="Tocar para editar"
      >
        <PenLine size={14} aria-hidden="true" />
        <span>{texto}</span>
      </blockquote>
    );

  return (
    <button
      type="button"
      className="diario-vacio"
      onClick={() => {
        setBorrador('');
        setEditando(true);
      }}
    >
      <PenLine size={14} aria-hidden="true" /> Escribir en el diario
    </button>
  );
}
