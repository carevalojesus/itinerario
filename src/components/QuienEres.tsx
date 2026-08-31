import { useEffect, useState } from 'react';

type Persona = { id: number; nombre: string };

// Selector de identidad: los nombres vienen de la tabla `personas` en D1.
export default function QuienEres({ onElegir }: { onElegir: (nombre: string) => void }) {
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [eleccion, setEleccion] = useState<string | null>(() => {
    try {
      return localStorage.getItem('nombre');
    } catch {
      return null;
    }
  });

  useEffect(() => {
    fetch('/api/personas')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setPersonas)
      // ponytail: respaldo fijo por si no hay señal ni caché — son siempre los mismos dos
      .catch(() => setPersonas([{ id: 1, nombre: 'Christian' }, { id: 2, nombre: 'Andrea' }]));
  }, []);

  function elegir(nombre: string) {
    try {
      localStorage.setItem('nombre', nombre);
    } catch {}
    setEleccion(nombre);
    onElegir(nombre);
  }

  return (
    <div className="quien">
      <span className="quien-titulo">¿Quién eres?</span>
      <div className="quien-opciones">
        {personas.map((p) => (
          <button
            key={p.id}
            type="button"
            className={eleccion === p.nombre ? 'elegido' : ''}
            aria-pressed={eleccion === p.nombre}
            onClick={() => elegir(p.nombre)}
          >
            {p.nombre}
          </button>
        ))}
      </div>
    </div>
  );
}
