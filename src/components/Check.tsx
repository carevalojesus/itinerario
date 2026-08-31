import { useEffect, useRef, useState } from 'react';
import { estado, suscribir, enviar } from '../lib/viaje';

export default function Check({ id, titulo }: { id: string; titulo?: string }) {
  const [hecho, setHecho] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);

  function pintar(valor: boolean) {
    setHecho(valor);
    ref.current?.closest('.parada')?.classList.toggle('hecha', valor);
  }

  useEffect(() => {
    pintar(estado.checks[id] ?? false); // estado ya recibido antes de montar (navegación SPA)
    return suscribir((m) => {
      if (m.tipo === 'estado' || (m.tipo === 'check' && m.id === id))
        pintar(estado.checks[id] ?? false);
    });
  }, []);

  function celebrar(cantidad: number) {
    const el = ref.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = el.getBoundingClientRect();
    for (let i = 0; i < cantidad; i++) {
      const s = document.createElement('span');
      s.className = 'confeti';
      s.style.left = `${r.left + r.width / 2}px`;
      s.style.top = `${r.top + r.height / 2}px`;
      s.style.setProperty('--dx', `${(Math.random() - 0.5) * 180}px`);
      s.style.setProperty('--dy', `${-30 - Math.random() * 140}px`);
      s.style.setProperty('--rot', `${Math.random() * 400 - 200}deg`);
      s.style.background = Math.random() < 0.6 ? 'var(--amarillo)' : 'var(--ladrillo)';
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 900);
    }
  }

  function alternar() {
    const nuevo = !hecho;
    pintar(nuevo); // optimista; el eco del servidor confirma
    let autor = '';
    try {
      autor = localStorage.getItem('nombre') ?? '';
    } catch {}
    enviar({ tipo: 'check', id, done: nuevo, autor, titulo });
    if (nuevo) {
      const seccion = ref.current?.closest('section.dia');
      const diaCompleto =
        seccion &&
        seccion.querySelectorAll('.parada').length === seccion.querySelectorAll('.parada.hecha').length;
      celebrar(diaCompleto ? 28 : 12); // día completo: fiesta grande
    }
  }

  return (
    <button
      ref={ref}
      type="button"
      className="check"
      aria-pressed={hecho}
      aria-label={hecho ? 'Marcar como pendiente' : 'Marcar como hecho'}
      onClick={alternar}
    >
      <span aria-hidden="true" />
    </button>
  );
}
