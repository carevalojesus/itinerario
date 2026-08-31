import { useEffect, useState } from 'react';
import { ImagePlus } from 'lucide-react';
import { suscribir } from '../lib/viaje';
import { InsigniaCorazon } from './Corazon';
import QuienEres from './QuienEres';
import Visor from './Visor';

export type Foto = { key: string; autor: string };

// Reduce la foto a máx. 1600px por lado antes de subir (los celulares sacan 5–10 MB).
async function comprimir(file: File): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file);
    const escala = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * escala);
    canvas.height = Math.round(bmp.height * escala);
    canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    return await new Promise((res, rej) =>
      canvas.toBlob((b) => (b ? res(b) : rej(new Error('sin blob'))), 'image/jpeg', 0.85),
    );
  } catch {
    return file; // formato que el navegador no decodifica: se sube tal cual
  }
}

const leer = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const guardar = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v);
  } catch {}
};

export default function Album({ parada }: { parada: string }) {
  const [fotos, setFotos] = useState<Foto[]>([]);
  const [cargado, setCargado] = useState(false);
  const [abierta, setAbierta] = useState<Foto | null>(null);
  const [subiendo, setSubiendo] = useState(0);
  const [listo, setListo] = useState(false); // hay PIN y nombre guardados
  const [pedirDatos, setPedirDatos] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setListo(Boolean(leer('pin') && leer('nombre')));
    fetch(`/api/photos?parada=${parada}`)
      .then((r) => (r.ok ? r.json() : []))
      .then(setFotos)
      .catch(() => {})
      .finally(() => setCargado(true));
    // fotos subidas o borradas desde cualquier celular: se reflejan al instante
    return suscribir((m) => {
      if (m.tipo === 'foto' && m.parada === parada)
        setFotos((f) =>
          f.some((x) => x.key === m.key) ? f : [...f, { key: m.key, autor: m.autor ?? '' }],
        );
      if (m.tipo === 'foto-borrada') setFotos((f) => f.filter((x) => x.key !== m.key));
    });
  }, []);

  async function subir(files: FileList | null) {
    const pin = leer('pin');
    const nombre = leer('nombre');
    if (!files?.length || !pin || !nombre) return;
    setError('');
    for (const file of Array.from(files)) {
      setSubiendo((n) => n + 1);
      try {
        const blob = await comprimir(file);
        const r = await fetch(`/api/photos?parada=${parada}`, {
          method: 'POST',
          headers: {
            'content-type': blob.type || 'image/jpeg',
            'x-pin': pin,
            'x-autor': encodeURIComponent(nombre),
          },
          body: blob,
        });
        if (r.status === 401) {
          try {
            localStorage.removeItem('pin');
          } catch {}
          setListo(false);
          setError('PIN incorrecto');
          setSubiendo((n) => n - 1);
          return;
        }
        if (!r.ok) throw new Error();
        const { key } = await r.json();
        setFotos((f) => (f.some((x) => x.key === key) ? f : [...f, { key, autor: nombre }]));
      } catch {
        setError('No se pudo subir una foto — intenta de nuevo');
      }
      setSubiendo((n) => n - 1);
    }
  }

  function guardarDatos(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const pin = String(new FormData(e.currentTarget).get('pin') ?? '').trim();
    if (!pin || !leer('nombre')) return;
    guardar('pin', pin);
    setListo(true);
    setPedirDatos(false);
    setError('');
  }

  const mostrarForm = pedirDatos && !listo;

  return (
    <>
      <div className="album">
        {!mostrarForm && (
          <label
            className="add"
            title="Añadir fotos (puedes elegir varias a la vez)"
            onClick={(e) => {
              if (!leer('pin') || !leer('nombre')) {
                e.preventDefault();
                setPedirDatos(true);
              }
            }}
          >
            <ImagePlus size={22} strokeWidth={1.75} aria-hidden="true" />
            <input
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={(e) => {
                subir(e.currentTarget.files);
                e.currentTarget.value = '';
              }}
            />
          </label>
        )}
        {Array.from({ length: subiendo }, (_, i) => (
          <div key={i} className="foto cargando" aria-label="Subiendo foto" />
        ))}
        {!cargado &&
          Array.from({ length: 3 }, (_, i) => (
            <div key={`g${i}`} className="ghost ghost-cuadro" aria-hidden="true" />
          ))}
        {fotos.map((f) => (
          <button key={f.key} type="button" className="foto" onClick={() => setAbierta(f)}>
            <img src={`/api/photos/${f.key}`} alt="Foto del viaje" loading="lazy" />
            <InsigniaCorazon fotoKey={f.key} />
          </button>
        ))}
      </div>
      {mostrarForm && (
        <form className="pinform" onSubmit={guardarDatos}>
          <QuienEres onElegir={() => {}} />
          <input
            name="pin"
            inputMode="numeric"
            placeholder="PIN"
            aria-label="PIN"
            defaultValue={leer('pin') ?? ''}
          />
          <button type="submit">OK</button>
        </form>
      )}
      {error && <p className="album-error">{error}</p>}
      {abierta && <Visor fotos={fotos} inicial={abierta} onCerrar={() => setAbierta(null)} />}
    </>
  );
}
