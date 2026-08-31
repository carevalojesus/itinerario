import { useEffect, useState } from 'react';
import type { Foto } from './Album';

// La primera foto subida en alguna parada del día se vuelve su portada.
let cacheFotos: Promise<Foto[]> | null = null;
const todas = () =>
  (cacheFotos ??= fetch('/api/photos')
    .then((r) => (r.ok ? r.json() : []))
    .catch(() => []));

export default function Portada({ paradas }: { paradas: string[] }) {
  const [foto, setFoto] = useState<string | null>(null);

  useEffect(() => {
    todas().then((fs: Foto[]) => {
      const f = fs.find((x) => paradas.some((p) => x.key.startsWith(`${p}/`)));
      if (f) setFoto(f.key);
    });
  }, []);

  if (!foto) return null;
  return <img className="portada-dia" src={`/api/photos/${foto}`} alt="Foto del día" loading="lazy" />;
}
