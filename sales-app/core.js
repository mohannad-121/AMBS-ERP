/* AMBS Sales: the work that goes on while the phone is locked.
   - the route: from check in to end of shift the phone sends its position about every 30 seconds (Android shows a notification for it)
   - the notifications: each answer of the server carries what is new (a message, an approved request…); outside a shift the phone asks
     about every 15 minutes
   - the reminders to check in and to end the shift: set on the phone itself, so they also come without internet
   The phone has its own private token for this (made by the website after signing in), never the password. */
import * as BackgroundTask from 'expo-background-task';
import { File, Paths } from 'expo-file-system';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import * as SecureStore from 'expo-secure-store';
import * as TaskManager from 'expo-task-manager';

export const SITE = 'https://ambs-erp.vercel.app';
const URL_PING = 'https://pwzzuqzouelsgeqdqfxg.supabase.co/functions/v1/ambs-erp/staff-ping';
const KEY = 'sb_publishable__OJahd2VMszYBlOAD_LDGw_4bvwdBir'; // public key, the same as on the website
const TRACK = 'ambs-sales-route', CHECK = 'ambs-sales-news', RED = '#b3121b';

export const store = {
  get: k => SecureStore.getItemAsync(k).catch(() => null),
  set: (k, v) => SecureStore.setItemAsync(k, String(v)),
  del: k => SecureStore.deleteItemAsync(k).catch(() => {}),
};

/* positions that could not be sent yet (no internet in a basement or a lift): kept on the phone, at most 600 */
const waiting = () => new File(Paths.document, 'route.json');
async function readWaiting() { try { const f = waiting(); return f.exists ? JSON.parse(await f.text()) : []; } catch { return []; } }
async function keepWaiting(list) { try { const f = waiting(); if (!f.exists) f.create(); await f.write(JSON.stringify(list.slice(-600))); } catch { /* storage full: the newest are lost, the app goes on */ } }

let busy = null;
/* one after the other, so two calls never send or lose the same points */
export function ping(points = [], show = true) {
  const run = async () => {
    const token = await store.get('token');
    if (!token) return null;
    const all = [...(await readWaiting()), ...points].slice(-600), after = await store.get('after');
    let res;
    try {
      res = await fetch(URL_PING, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY }, body: JSON.stringify({ token, points: all.slice(-500), after: after === null ? null : Number(after) }) });
    } catch { if (points.length) await keepWaiting(all); return null; }
    if (res.status === 403) { await stopRoute(); return null; }                 // signed out elsewhere or switched off by the owner
    if (!res.ok) { if (points.length) await keepWaiting(all); return null; }
    if (all.length) await keepWaiting([]);
    const data = await res.json().catch(() => ({}));
    if (Number.isSafeInteger(data.last)) await store.set('after', data.last);
    if (show) for (const n of data.news || []) await notify('AMBS', n.text, n.route);
    if (points.length && data.on === false) await stopRoute();                   // the shift was ended on another device
    return data;
  };
  busy = (busy || Promise.resolve()).then(run, run);
  return busy;
}

export async function notify(title, body, route = '') {
  await Notifications.scheduleNotificationAsync({ content: { title, body, data: { route }, sound: true }, trigger: { channelId: 'news' } }).catch(() => {});
}

/* ---- the route ---- */
let goodAt = 0;
TaskManager.defineTask(TRACK, async ({ data, error }) => {
  if (error || !data?.locations?.length) return;
  const points = [];
  for (const l of data.locations) {
    const acc = l.coords.accuracy ?? 9999;
    if (acc > 150 && l.timestamp - goodAt < 120000) continue;                    // a rough phone-mast position right after a good one
    if (acc <= 150) goodAt = l.timestamp;
    points.push({ at: Math.round(l.timestamp), lat: l.coords.latitude, lng: l.coords.longitude, acc });
  }
  await ping(points);
});
export const routeRuns = () => Location.hasStartedLocationUpdatesAsync(TRACK).catch(() => false);
export async function startRoute() {
  if (await routeRuns()) return;
  await Location.startLocationUpdatesAsync(TRACK, {
    accuracy: Location.Accuracy.High,
    timeInterval: 30000,
    distanceInterval: 0,
    pausesUpdatesAutomatically: false,
    showsBackgroundLocationIndicator: true,
    foregroundService: { notificationTitle: 'Your shift is running', notificationBody: 'AMBS saves your route until you press End shift.', notificationColor: RED, killServiceOnDestroy: false },
  });
}
export async function stopRoute() { try { if (await routeRuns()) await Location.stopLocationUpdatesAsync(TRACK); } catch { /* was not running */ } }

/* ---- news outside a shift ---- */
TaskManager.defineTask(CHECK, async () => {
  await ping([]);
  return BackgroundTask.BackgroundTaskResult.Success;
});

/* ---- reminders: ten minutes before the start, at the start (late from now on), and at the end of the work day ---- */
async function remind({ days = [], start, end, on }) {
  await Notifications.cancelAllScheduledNotificationsAsync().catch(() => {});
  const at = (d, hm, min = 0) => Date.parse(d + 'T' + hm + ':00+04:00') + min * 60000, now = Date.now();
  const plan = (date, title, body) => date > now + 2000 && Notifications.scheduleNotificationAsync({
    content: { title, body, data: { route: 'clock' }, sound: true },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: 'work' },
  }).catch(() => {});
  for (const d of days) {
    await plan(at(d, start, -10), 'Time to check in', `Check in before ${start}.`);
    await plan(at(d, start), 'You are late', `It is ${start} and you have not checked in yet. Check in now.`);
    await plan(at(d, start, 30), 'You are 30 minutes late', 'You have not checked in yet. Check in now and write the reason.');
  }
  if (on) { const today = new Date(now + 4 * 36e5).toISOString().slice(0, 10); await plan(at(today, end, 10), 'Your shift is still running', 'Press End shift when you finish work.'); }
}

/* what the website says after signing in and after every change: who, shift on or off, the days with a reminder */
export async function apply(me) {
  if (!/^[0-9a-f]{64}$/.test(me.token || '') || !/^\d\d:\d\d$/.test(me.start || '') || !/^\d\d:\d\d$/.test(me.end || '')) return;
  if (await store.get('token') !== me.token) { await store.set('token', me.token); await store.del('after'); await keepWaiting([]); }
  await remind({ ...me, days: (Array.isArray(me.days) ? me.days : []).filter(d => /^\d{4}-\d\d-\d\d$/.test(d)).slice(0, 14) });
  if (!me.on) await stopRoute();
  await BackgroundTask.registerTaskAsync(CHECK, { minimumInterval: 15 }).catch(() => {});
  await ping([], false);
}
export async function signedOut() {
  await stopRoute(); await store.del('token'); await store.del('after'); await keepWaiting([]);
  await Notifications.cancelAllScheduledNotificationsAsync().catch(() => {});
  await BackgroundTask.unregisterTaskAsync(CHECK).catch(() => {});
}
