import type { APIRoute } from 'astro';
import { dias } from '../data/itinerario';

// Calendario del viaje con alarma 30 min antes de cada parada.
// Lima es UTC-5 fijo (sin horario de verano), así que se emite todo en UTC.

const pad = (n: number) => String(n).padStart(2, '0');
const stamp = (d: Date) =>
  `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
const limpiar = (s: string) =>
  s.replace(/<[^>]+>/g, '').replace(/([,;])/g, '\\$1');

export const GET: APIRoute = () => {
  const eventos = dias.flatMap((dia) =>
    dia.paradas.map((p) => {
      const inicio = new Date(`${dia.fecha}T${p.t}:00-05:00`);
      const fin = new Date(inicio.getTime() + 60 * 60 * 1000);
      return [
        'BEGIN:VEVENT',
        `UID:${dia.id}-${p.id}@itinerario-trujillo`,
        `DTSTAMP:${stamp(inicio)}`,
        `DTSTART:${stamp(inicio)}`,
        `DTEND:${stamp(fin)}`,
        `SUMMARY:${limpiar(p.titulo)}`,
        `DESCRIPTION:${limpiar(p.desc)}`,
        ...(p.mapa ? [`URL:${p.mapa}`] : []),
        'BEGIN:VALARM',
        'TRIGGER:-PT30M',
        'ACTION:DISPLAY',
        `DESCRIPTION:${limpiar(p.titulo)}`,
        'END:VALARM',
        'END:VEVENT',
      ].join('\r\n');
    }),
  );

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Itinerario Trujillo//ES',
    'CALSCALE:GREGORIAN',
    'X-WR-CALNAME:Trujillo 2026',
    ...eventos,
    'END:VCALENDAR',
  ].join('\r\n');

  return new Response(ics, {
    headers: {
      'content-type': 'text/calendar; charset=utf-8',
      'content-disposition': 'attachment; filename="trujillo-2026.ics"',
    },
  });
};
