// Llave pública VAPID (la privada vive como secret del Worker).
export const VAPID_PUBLICA =
  'BFl4OhRIsNkmo28q2mULB0mYD7tJS89yDr4C_v8PUfl6Xe_2i8FbXbLOPKuDAee4iKcbqEeA9Sm4TSFINxPa3Ls';

function claveBytes(b64: string): Uint8Array {
  const s = atob(b64.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
}

export function soportaPush(): boolean {
  return 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window;
}

export async function suscribirPush(autor: string) {
  const reg = await navigator.serviceWorker.ready;
  const sub = await reg.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: claveBytes(VAPID_PUBLICA),
  });
  await fetch('/api/push/subscribe', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ endpoint: sub.endpoint, autor }),
  });
}
