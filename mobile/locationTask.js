/* AMBS Driver: the background location task.
   It runs even when the phone is locked or another app is open (Android shows a "Sharing your location" notification).
   Each new position is sent to the AMBS cloud with the driver's private link token; the office map moves at once. */
import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import * as SecureStore from 'expo-secure-store';

export const TASK = 'ambs-driver-location';
export const CLOUD = {
  url: 'https://pwzzuqzouelsgeqdqfxg.supabase.co/functions/v1/ambs-erp',
  key: 'sb_publishable__OJahd2VMszYBlOAD_LDGw_4bvwdBir', // public key (same as the website)
};
// readable while the phone is locked (iOS), so the background task can send
const KEEP = { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK };

export const store = {
  get: k => SecureStore.getItemAsync(k, KEEP),
  set: (k, v) => SecureStore.setItemAsync(k, String(v), KEEP),
  del: k => SecureStore.deleteItemAsync(k, KEEP),
};

export async function api(path, body) {
  const res = await fetch(CLOUD.url + path, body === undefined
    ? { headers: { apikey: CLOUD.key }, cache: 'no-store' }
    : { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: CLOUD.key }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

const num = (v, lo, hi) => (typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi ? v : null);
let goodAt = 0;

/* one position to the cloud; false when the link is no longer valid */
export async function sendPosition(loc) {
  const token = await store.get('token');
  if (!token || !loc) return true;
  const c = loc.coords, now = Date.now();
  // a rough phone-mast position (hundreds of metres off) is skipped while a good GPS fix is recent
  if (c.accuracy > 150 && now - goodAt < 60000) return true;
  if (c.accuracy <= 150) goodAt = now;
  const res = await api('/driver-ping', {
    token, lat: c.latitude, lng: c.longitude, accuracy: num(c.accuracy, 0, 100000),
    speed: num(c.speed, 0, 200), heading: num(c.heading, 0, 360),
  });
  if (res.status === 403) return false;
  if (res.ok) await store.set('lastSent', now);
  return true;
}

export async function stopSharing() {
  try { if (await Location.hasStartedLocationUpdatesAsync(TASK)) await Location.stopLocationUpdatesAsync(TASK); } catch { /* not running */ }
}

TaskManager.defineTask(TASK, async ({ data, error }) => {
  if (error) return;
  const locations = data?.locations || [];
  if (!locations.length) return;
  try {
    const ok = await sendPosition(locations[locations.length - 1]); // only the newest position matters
    if (!ok) { await store.set('linkInvalid', '1'); await stopSharing(); }
  } catch { /* no internet: the next position is sent when it is back */ }
});
