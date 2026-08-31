import { useEffect, useState } from 'react';
import type { Foto } from './Album';

// La foto más reciente (del viaje o de las paradas indicadas) como fondo del hero.
let cache: Promise<Foto[]> | null = null;
const todas = () =>
  (cache ??= fetch('/api/photos')
    .then((r) => (r.ok ? r.json() : []))
    .catch(() => []));

export default function HeroFoto({ paradas, respaldo }: { paradas?: string[]; respaldo?: string }) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    todas().then((fs: Foto[]) => {
      const lista = paradas ? fs.filter((f) => paradas.some((p) => f.key.startsWith(`${p}/`))) : fs;
      if (lista.length) setUrl(`/api/photos/${lista[lista.length - 1].key}`);
      else if (respaldo) setUrl(respaldo); // foto libre del lugar mientras no haya propias
    });
  }, []);

  if (!url) return null;
  return <div className="hero-foto" style={{ backgroundImage: `url(${url})` }} aria-hidden="true" />;
}
