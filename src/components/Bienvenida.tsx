import { useEffect, useState } from 'react';
import QuienEres from './QuienEres';
import { soportaPush, suscribirPush } from '../lib/push';

type Persona = { nombre: string; nacimiento: string };

function edad(nacimiento: string) {
  const n = new Date(`${nacimiento}T00:00:00`);
  const hoy = new Date();
  let e = hoy.getFullYear() - n.getFullYear();
  if (hoy.getMonth() < n.getMonth() || (hoy.getMonth() === n.getMonth() && hoy.getDate() < n.getDate())) e--;
  return e;
}

function esCumple(nacimiento: string) {
  const n = new Date(`${nacimiento}T00:00:00`);
  const hoy = new Date();
  return hoy.getMonth() === n.getMonth() && hoy.getDate() === n.getDate();
}

export default function Bienvenida() {
  const [nombre, setNombre] = useState<string | null>(null);
  const [cargado, setCargado] = useState(false);
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [pedirAvisos, setPedirAvisos] = useState(false);

  useEffect(() => {
    let guardado: string | null = null;
    try {
      guardado = localStorage.getItem('nombre');
    } catch {}
    setNombre(guardado);
    setCargado(true);
    fetch('/api/personas')
      .then((r) => (r.ok ? r.json() : []))
      .then(setPersonas)
      .catch(() => {});
    if (guardado && soportaPush()) {
      if (Notification.permission === 'default') setPedirAvisos(true);
      // ya autorizado: renovar la suscripción en silencio
      else if (Notification.permission === 'granted') suscribirPush(guardado).catch(() => {});
    }
  }, []);

  async function activarAvisos() {
    if (!nombre) return;
    setPedirAvisos(false);
    try {
      if ((await Notification.requestPermission()) === 'granted') await suscribirPush(nombre);
    } catch {}
  }

  if (!cargado) return null;

  if (!nombre)
    return (
      <div className="bienvenida-velo">
        <div className="bienvenida">
          <p className="b-titulo">¡Bienvenidos a su viaje!</p>
          <QuienEres onElegir={setNombre} />
        </div>
      </div>
    );

  const p = personas.find((x) => x.nombre === nombre);
  const boton = pedirAvisos && (
    <button type="button" className="saludo-avisos" onClick={activarAvisos}>
      🔔 Activar avisos
    </button>
  );
  if (p && esCumple(p.nacimiento))
    return (
      <p className="saludo">
        🎂 ¡Feliz cumpleaños, {nombre}! Hoy cumples {edad(p.nacimiento)}. {boton}
      </p>
    );
  return (
    <p className="saludo">
      👋 Hola, {nombre}
      {p ? ` · ${edad(p.nacimiento)} años` : ''} {boton}
    </p>
  );
}
