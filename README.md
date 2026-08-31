# Itinerario — Trujillo

PWA de itinerario de viaje para dos, en tiempo real. Astro + React sobre Cloudflare Workers.

## Qué hace

- **Itinerario día a día** con paradas, mapas, tips y datos curiosos; resalta la parada actual según la hora.
- **Checks compartidos**: marcar una parada como vivida se sincroniza al instante entre los dos (WebSocket vía Durable Object).
- **Álbum de fotos** por parada, subidas a R2, con descarga en ZIP.
- **Diario, corazones y gastos** compartidos (con medio de pago y ubicación).
- **Notificaciones push** (Web Push / VAPID) y calendario `.ics` con recordatorios.
- Funciona offline como PWA (service worker + manifest).

## Stack

| Pieza | Uso |
|---|---|
| Astro 7 + React 19 | UI y páginas |
| Durable Object (`Viaje`) | Estado compartido en tiempo real por WebSocket |
| D1 | Personas |
| KV | Sesiones (PIN) |
| R2 | Fotos del álbum |

## Desarrollo

```sh
npm install
npm run dev
```

Crear `.dev.vars` con:

```
PIN=<pin de acceso>
VAPID_JWK=<llave privada VAPID en formato JWK>
```

## Deploy

Requiere una cuenta de Cloudflare con los recursos de `wrangler.jsonc` (D1, KV, R2, Durable Object) y los secrets `PIN` y `VAPID_JWK` (`wrangler secret put`).

```sh
npm run deploy
```
