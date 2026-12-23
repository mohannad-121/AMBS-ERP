import { validateSnapshot, TABLES } from './validation.js';
import './books.js';
import './demo.js';
import './privacy.js';
import './trail.js';
const PRIVACY = globalThis.AMBS_PRIVACY;
const BOOKS = globalThis.AMBS_BOOKS;
const TRAIL = globalThis.AMBS_TRAIL, RULES = globalThis.AMBS_RULES, WATCH = globalThis.AMBS_WATCH;

const maximumBytes = 12 * 1024 * 1024;
const endpoint = Deno.env.get('SUPABASE_URL');
const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
const publicKey = Deno.env.get('SUPABASE_ANON_KEY');
/* Only the AMBS website may call this from a browser. Phone apps and the driver app send no Origin and are not affected. */
const SITE = 'https://ambs-erp.vercel.app';
const headers = {
  'Access-Control-Allow-Origin': SITE,
  'Vary': 'Origin',
  'Access-Control-Allow-Headers': 'authorization, content-type, apikey',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
};
const answer = (body, status = 200) => Response.json(body, { status, headers });

async function rpc(operation, args) {
  const result = await fetch(endpoint + '/rest/v1/rpc/ambs_erp_' + operation, {
    method: 'POST',
    headers: { apikey: serviceKey, Authorization: 'Bearer ' + serviceKey, 'Content-Type': 'application/json' },
    body: JSON.stringify(args)
  });
  if (!result.ok) throw new Error('Unable to access the AMBS database.');
  return await result.json();
}

async function readBody(request) {
  if (!request.body || Number(request.headers.get('content-length')) > maximumBytes) throw new Error('Request is missing or too large.');
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let text = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maximumBytes) {
      await reader.cancel();
      throw new Error('AMBS request exceeds 12 MiB.');
    }
    text += decoder.decode(value, { stream: true });
  }
  return JSON.parse(text + decoder.decode());
}

/* Pictures live in ambs_erp.pictures; the snapshot holds "ambs-pic:<sha-256>" references to them. */
const PIC_REF = /^ambs-pic:([0-9a-f]{64})$/;
const PIC_DATA = /^data:(?:image\/(?:png|jpeg|jpg|webp|gif)|application\/pdf);base64,[A-Za-z0-9+/]+=*$/;
const PIC_BIG = 2048;
async function sha256(text) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('');
}
function eachString(value, visit) {
  if (typeof value === 'string') visit(value);
  else if (Array.isArray(value)) for (const item of value) eachString(item, visit);
  else if (value && typeof value === 'object') for (const key in value) eachString(value[key], visit);
}
function mapStrings(value, change) {
  if (typeof value === 'string') return change(value);
  if (Array.isArray(value)) return value.map(item => mapStrings(item, change));
  if (value && typeof value === 'object') {
    const copy = {};
    for (const key in value) copy[key] = mapStrings(value[key], change);
    return copy;
  }
  return value;
}
const isInline = text => text.length >= PIC_BIG && text.startsWith('data:') && PIC_DATA.test(text);
// The same workspace with inline pictures written as references, so a save that only moved pictures out compares equal.
async function asRefs(value) {
  const ids = new Map();
  eachString(value, text => { if (isInline(text) && !ids.has(text)) ids.set(text, null); });
  for (const text of ids.keys()) ids.set(text, 'ambs-pic:' + await sha256(text));
  return ids.size ? mapStrings(value, text => ids.get(text) ?? text) : value;
}
async function pictures(request, email) {
  let body;
  try { body = await readBody(request); } catch { return answer({ message: 'Pictures are too large to send at once.' }, 400); }
  const add = Array.isArray(body?.add) ? body.add : [], get = Array.isArray(body?.get) ? body.get : [];
  if (add.length > 200 || get.length > 200) return answer({ message: 'Too many pictures at once.' }, 400);
  if (add.length) {
    for (const item of add) {
      if (typeof item?.id !== 'string' || typeof item.data !== 'string' || item.data.length > 9000000 ||
        !PIC_DATA.test(item.data) || await sha256(item.data) !== item.id) return answer({ message: 'A picture could not be read. Upload it again.' }, 400);
    }
    if (!await rpc('pictures_add', { p_email: email, p_items: add.map(({ id, data }) => ({ id, data })) })) {
      return answer({ message: 'This account cannot add pictures.' }, 403);
    }
  }
  const ids = get.filter(id => typeof id === 'string' && /^[0-9a-f]{64}$/.test(id));
  if (!ids.length) return answer({ pictures: {} });
  const found = await rpc('pictures_get', { p_email: email, p_ids: ids });
  return found === null ? answer({ message: 'This account does not have AMBS access.' }, 403) : answer({ pictures: found });
}

/* Google Maps short links (maps.app.goo.gl/…) only reveal their coordinates after a redirect, which a browser
   cannot follow across origins. This expands one link, following redirects only while they stay on Google. */
const SHORT_MAP = /^https:\/\/(?:maps\.app\.goo\.gl\/[A-Za-z0-9_-]+|goo\.gl\/maps\/[A-Za-z0-9_-]+)\/?(?:\?[^#]*)?$/;
const GOOGLE_HOST = /^(?:maps\.app\.goo\.gl|goo\.gl|(?:[a-z]+\.)?google\.[a-z]{2,3}(?:\.[a-z]{2})?)$/i;
function mapCoords(url) {
  let text = String(url || '');
  try { text = decodeURIComponent(text.replace(/\+/g, ' ')); } catch { /* keep raw text */ }
  const num = '(-?\\d{1,3}\\.\\d+)';
  for (const re of [new RegExp('!3d' + num + '!4d' + num), new RegExp('/search/' + num + ',\\s*' + num),
    new RegExp('[?&](?:q|query|ll|destination|center)=' + num + ',\\s*' + num), new RegExp('@' + num + ',' + num)]) {
    const m = text.match(re);
    if (m && Math.abs(+m[1]) <= 90 && Math.abs(+m[2]) <= 180) return { lat: +m[1], lng: +m[2] };
  }
  return null;
}
async function expandMap(url) {
  if (!SHORT_MAP.test(url)) return null;
  let next = url;
  for (let hop = 0; hop < 5; hop++) {
    const response = await fetch(next, { redirect: 'manual', headers: { 'User-Agent': 'Mozilla/5.0 (compatible; AMBS)' } });
    const target = response.headers.get('location');
    await response.body?.cancel();
    if (!target) return null;
    const link = new URL(target, next);
    if (link.protocol !== 'https:' || !GOOGLE_HOST.test(link.hostname)) return null;
    const point = mapCoords(link.href) || mapCoords(link.searchParams.get('continue') || '');
    if (point) return point;
    next = link.href;
  }
  return null;
}

/* Can this address receive email? The domain must have a mail server (MX record). Only the part after the @ is looked up.
   Whether the person's own mailbox exists cannot be asked without sending an email: mail servers do not answer that. */
async function dns(name, type) {
  const r = await fetch('https://cloudflare-dns.com/dns-query?name=' + encodeURIComponent(name) + '&type=' + type,
    { headers: { accept: 'application/dns-json' }, signal: AbortSignal.timeout(4000) });
  if (!r.ok) throw new Error('DNS');
  return await r.json();
}
async function mailCheck(address) {
  const m = /^[^@\s]{1,64}@((?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24})$/i.exec(address);
  if (!m) return { ok: false, reason: 'format' };
  const mx = await dns(m[1], 'MX');
  if (mx.Status === 3) return { ok: false, reason: 'domain' };                       // no such domain
  const hosts = (mx.Answer || []).filter(a => a.type === 15).map(a => String(a.data).split(' ')[1] || '');
  if (hosts.some(h => h && h !== '.')) return { ok: true };
  if (hosts.length) return { ok: false, reason: 'nomail' };                           // "null MX": the domain says it takes no mail
  const a = await dns(m[1], 'A');
  return (a.Answer || []).some(x => x.type === 1) ? { ok: true, weak: true } : { ok: false, reason: 'nomail' };
}

/* Company search for the customer form: Google Places API (New). The key stays here (secret GOOGLE_PLACES_API_KEY); the browser never sees it.
   {q, session} = companies while the name is typed · {id, session} = the details of the chosen one · {check} = is it already a customer?
   The letters typed and the choice of one form share a session token, so Google counts them as one search. */
const placesKey = Deno.env.get('GOOGLE_PLACES_API_KEY') || '';
const PLACE_ID = /^[\w-]{10,400}$/;
const asked = new Map();                                                               // how often each person asked in the last minute
function tooOften(email, limit = 90) {
  const now = Date.now(), list = (asked.get(email) || []).filter(t => now - t < 60000);
  list.push(now); asked.set(email, list.slice(-limit - 1));
  return list.length > limit;
}
async function google(path, mask, body) {
  const r = await fetch('https://places.googleapis.com/v1/' + path, { method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': placesKey, 'X-Goog-FieldMask': mask },
    ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(6000) });
  const data = await r.json().catch(() => ({}));
  if (r.ok) return data;
  console.error('places', r.status, String(data?.error?.status || ''), String(data?.error?.message || '').slice(0, 300));   // for the administrator, in the function log
  throw Object.assign(new Error('Google'), { status: r.status });
}
async function places(body, email) {
  if (!await rpc('member', { p_email: email })) return answer({ message: 'This account does not have AMBS access.' }, 403);
  if (body?.check && tooOften(email + ' check', 30)) return answer({ message: 'Too many searches. Wait a minute.' }, 429);
  if (body?.check && typeof body.check === 'object') {                                   // only yes or no: the name and the salesman of a hidden customer are not told
    const t = v => typeof v === 'string' ? v.slice(0, 400) : '', c = body.check, w = await rpc('read', { p_email: email });
    const hit = w?.snapshot?.state && PRIVACY.taken(w.snapshot.state, { id: t(c.id), name: t(c.name), phone: t(c.phone), placeId: t(c.placeId), trn: t(c.trn), email: t(c.email) });
    return answer({ taken: hit ? { kind: hit.kind } : null });
  }
  const q = typeof body?.q === 'string' ? body.q.replace(/\s+/g, ' ').trim().slice(0, 120) : '', id = typeof body?.id === 'string' && PLACE_ID.test(body.id) ? body.id : '';
  const session = typeof body?.session === 'string' && /^[\w-]{16,36}$/.test(body.session) ? body.session : undefined;
  if (!id && q.length < 3) return answer({ message: 'Type at least 3 letters.' }, 400);
  if (!placesKey) return answer({ message: 'Search on Google Maps is not switched on yet: the Google key is missing on the server.' }, 501);
  if (tooOften(email)) return answer({ message: 'Too many searches. Wait a minute, or type the details yourself.' }, 429);
  try {
    if (id) {
      const p = await google('places/' + id + '?languageCode=en' + (session ? '&sessionToken=' + session : ''), 'id,displayName,formattedAddress,internationalPhoneNumber,websiteUri,googleMapsUri');
      const s = (v, n) => typeof v === 'string' ? v.slice(0, n) : '', url = v => /^https?:\/\//i.test(s(v, 600)) ? s(v, 600) : '';
      return answer({ place: { id: PLACE_ID.test(p.id || '') ? p.id : id, name: s(p.displayName?.text, 160), address: s(p.formattedAddress, 300), phone: s(p.internationalPhoneNumber, 40), website: url(p.websiteUri).split('?')[0], map: url(p.googleMapsUri) } });
    }
    const r = await google('places:autocomplete', 'suggestions.placePrediction.placeId,suggestions.placePrediction.structuredFormat,suggestions.placePrediction.types', {
      input: q, languageCode: 'en', ...(session ? { sessionToken: session } : {}),
      locationBias: { rectangle: { low: { latitude: 22.6, longitude: 51.5 }, high: { latitude: 26.2, longitude: 56.5 } } } });   // the UAE first, others are still found
    return answer({ places: (r.suggestions || []).map(x => x.placePrediction).filter(p => p && PLACE_ID.test(p.placeId || '') && (!p.types || p.types.includes('establishment') || p.types.includes('point_of_interest')))
      .slice(0, 6).map(p => ({ id: p.placeId, name: String(p.structuredFormat?.mainText?.text || '').slice(0, 160), address: String(p.structuredFormat?.secondaryText?.text || '').slice(0, 300) })).filter(p => p.name) });
  } catch (error) {
    return answer({ message: error.status === 429 ? 'The Google search limit for today is reached. Type the details yourself.' : [400, 401, 403].includes(error.status) ? 'Google refused the search. The administrator needs to check the Google key.' :
      error.status === 404 ? 'Google no longer has this company.' : 'Google does not answer right now. Type the details yourself, or try again.' }, error.status === 429 ? 429 : 502);
  }
}

/* Container tracking (Dec 2026): ShipsGo API v2 (api.shipsgo.com/docs/v2). The token stays here (secret SHIPSGO_API_TOKEN); the browser never sees it.
   POST /track {} = every container on the way in AMBS is asked about, and the answer says what the shipping line tells now, for each
   shipment id: {track:{id,status,eta,etd,pol,pod,line,vessel,voyage,last,map}}. A container is added to ShipsGo once (one credit
   there); its ShipsGo id is kept on the container (x.track.id) and later questions only read it. Nothing is saved here: the browser
   writes the new dates with the normal save, so the arrival date history (moves) keeps them. Salesmen cannot ask. */
const shipsgoKey = Deno.env.get('SHIPSGO_API_TOKEN') || '';
async function shipsgo(path, body) {
  const r = await fetch('https://api.shipsgo.com/v2' + path, { method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', 'X-Shipsgo-User-Token': shipsgoKey }, ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(10000) });
  const data = await r.json().catch(() => ({}));
  if (r.ok || r.status === 409 && data?.shipment?.id) return data;                      // 409 = it was added before: its id comes back, no credit is used
  console.error('shipsgo', r.status, String(data?.message || '').slice(0, 200));
  throw Object.assign(new Error(String(data?.message || 'ShipsGo')), { status: r.status });
}
const trackNo = v => String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
/* the ShipsGo shipment in the few words AMBS keeps */
function tracked(sh) {
  const t = (v, n = 80) => typeof v === 'string' ? v.trim().slice(0, n) : '', day = v => /^\d{4}-\d{2}-\d{2}/.test(t(v, 40)) ? v.slice(0, 10) : '';
  const pol = sh?.route?.port_of_loading, pod = sh?.route?.port_of_discharge;
  const moves = (sh?.containers || []).flatMap(c => c?.movements || []).filter(m => m && typeof m.timestamp === 'string').sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  const done = moves.filter(m => m.status === 'ACT'), last = done.at(-1);
  const ship = [...done].reverse().find(m => m.vessel?.name) || moves.find(m => m.status === 'EST' && m.vessel?.name);       // the vessel it is on, or the next one
  const id = Number(sh?.id), map = t(sh?.tokens?.map, 60);
  return { id: Number.isSafeInteger(id) ? id : 0, status: t(sh?.status, 20), eta: day(pod?.date_of_discharge), etd: day(pol?.date_of_loading),
    pol: t(pol?.location?.name), pod: t(pod?.location?.name), line: t(sh?.carrier?.name), vessel: t(ship?.vessel?.name), voyage: t(ship?.voyage, 40),
    last: last ? { event: t(last.event, 8), where: t(last.location?.name), at: day(last.timestamp) } : null,
    map: Number.isSafeInteger(id) && /^[\w-]{8,60}$/.test(map) ? 'https://map.shipsgo.com/ocean/shipments/' + id + '?token=' + map : '' };
}
async function trackOne(x) {
  let id = Number(x.track?.id) || 0;
  if (!id) {
    const box = trackNo(x.container), book = trackNo(x.booking || x.bl);
    const made = await shipsgo('/ocean/shipments', /^[A-Z]{4}\d{7}$/.test(box) ? { container_number: box, ...(book ? { booking_number: book } : {}) } : { booking_number: book });
    id = Number(made?.shipment?.id) || 0;
    if (!id) throw Object.assign(new Error('no id'), { status: 502 });
  }
  return tracked((await shipsgo('/ocean/shipments/' + id)).shipment || { id });
}
async function track(email) {
  const w = await rpc('read', { p_email: email }), s = w?.snapshot?.state;
  if (!s) return answer({ message: 'This account does not have AMBS access.' }, 403);
  if (w.role === 'staff' && PRIVACY.isSalesman(s.settings, email)) return answer({ message: 'This is not part of your work.' }, 403);
  if (!shipsgoKey) return answer({ message: 'Tracking is not switched on yet: the ShipsGo key is missing on the server.', off: true }, 501);
  if (tooOften(email + ' track', 6)) return answer({ message: 'Asked a moment ago. Wait a minute.' }, 429);
  // only containers that are really on the way in AMBS, so nobody can spend the credits on other numbers
  const open = (s.purchases || []).flatMap(p => (p.shipments || []).filter(x => x?.status === 'On the way' && (/^[A-Z]{4}\d{7}$/.test(trackNo(x.container)) || trackNo(x.booking || x.bl).length >= 6)));
  const seen = new Map();                                                                   // one container on several purchases is asked once
  for (const x of open) { const k = trackNo(x.container) || trackNo(x.booking || x.bl); if (!seen.has(k)) seen.set(k, []); seen.get(k).push(x); }
  const list = [...seen.values()].slice(0, 60), out = {}, failed = [];
  let credits = false;
  for (let i = 0; i < list.length; i += 4) await Promise.all(list.slice(i, i + 4).map(async rows => {
    const x = rows.find(r => r.track?.id) || rows[0];
    try { const t = await trackOne(x); for (const r of rows) out[r.id] = t; }
    catch (error) { if (error.status === 402) credits = true; failed.push(x.container || x.booking || x.bl); }
  }));
  if (!Object.keys(out).length && failed.length) return answer({ message: credits ? 'ShipsGo has no credits left. Buy credits on shipsgo.com.' : 'The tracking service does not answer right now. Try again later.' }, 502);
  return answer({ tracks: out, failed: failed.slice(0, 20), credits });
}

/* Real time: open AMBS pages of members hear this on the private channel and look whether something changed (no data is in it).
   sales = somebody saved something, anywhere in AMBS · route = a salesman's phone moved · location = a driver's phone moved ·
   offer = a trip request was sent, answered or cancelled · people = a sign-in was switched on or off */
const shout = event => fetch(endpoint.replace(/\/$/, '') + '/realtime/v1/api/broadcast', { method: 'POST',
  headers: { 'Content-Type': 'application/json', apikey: serviceKey, Authorization: 'Bearer ' + serviceKey },
  body: JSON.stringify({ messages: [{ topic: 'ambs-driver-photos', event, payload: { at: Date.now() }, private: true }] }),
  signal: AbortSignal.timeout(2500) }).catch(() => {});

/* finish after the answer is sent, so nobody waits for the signal */
const later = work => { const done = Promise.resolve(work).catch(() => {}); try { EdgeRuntime.waitUntil(done); } catch { /* older runtime: it just runs on */ } };

/* The street of a check-in. OpenStreetMap gets the rounded coordinates from this server only: no name, no account, no phone. */
async function placeName(lat, lng) {
  const ok = (v, m) => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= m;
  if (!ok(lat, 90) || !ok(lng, 180)) return '';
  try {
    const r = await fetch('https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&accept-language=en&lat=' + lat.toFixed(4) + '&lon=' + lng.toFixed(4),
      { headers: { 'User-Agent': 'time-clock/1.0' }, signal: AbortSignal.timeout(3500) });
    if (!r.ok) return '';
    const a = (await r.json()).address || {};
    return [...new Set([[a.house_number, a.road || a.pedestrian].filter(Boolean).join(' '), a.neighbourhood || a.suburb || a.quarter || a.city_district || a.industrial, a.city || a.town || a.village || a.state].filter(Boolean))].join(', ').slice(0, 160);
  } catch { return ''; }
}

/* The salesman's phone: positions while the shift runs, answered with his new notifications. The token replaces the sign-in, so it works while the phone is locked. */
async function staffPing(request) {
  let body;
  try { body = await readBody(request); } catch { return answer({ message: 'Invalid request.' }, 400); }
  const token = typeof body?.token === 'string' && /^[a-f0-9]{64}$/.test(body.token) ? body.token : '';
  const n = (v, m) => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= m, list = Array.isArray(body?.points) ? body.points.slice(-500) : [];
  if (!token) return answer({ message: 'Invalid request.' }, 400);
  const points = list.filter(p => p && n(p.lat, 90) && n(p.lng, 180) && n(p.at, 8e15)).map(p => ({ at: new Date(p.at).toISOString(), lat: p.lat, lng: p.lng, acc: n(p.acc, 1e5) ? Math.abs(p.acc) : null }));
  const got = await rpc('staff_ping', { p_token: token, p_points: points, p_after: Number.isSafeInteger(body.after) && body.after >= 0 ? body.after : null });
  if (got?.on && points.length) later(shout('route'));
  return got ? answer(got) : answer({ message: 'Sign in to AMBS again.' }, 403);
}

/* The customer's page of a quotation (quote.html). The link holds which quotation it is and who sent it, locked with a key only this server
   has (AES-GCM), so it cannot be guessed or changed and nothing about it is stored. The quotation is read and answered with the rights of the sender. */
let webKey;
const quoteKey = () => webKey ||= crypto.subtle.digest('SHA-256', new TextEncoder().encode('ambs quotation link ' + serviceKey)).then(k => crypto.subtle.importKey('raw', k, 'AES-GCM', false, ['encrypt', 'decrypt']));
async function quoteLink(email, uid, id) {
  const iv = crypto.getRandomValues(new Uint8Array(12)), box = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await quoteKey(), new TextEncoder().encode(JSON.stringify([email, uid, id]))));
  return btoa(String.fromCharCode(...iv, ...box)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
async function quoteOpen(token) {
  if (typeof token !== 'string' || !/^[\w-]{60,900}$/.test(token)) return null;
  try { const b = Uint8Array.from(atob(token.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
    const [email, uid, id] = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, await quoteKey(), b.slice(12)))); return { email, uid, id }; } catch { return null; }
}
async function quoteWeb(request) {
  let body; try { body = await readBody(request); } catch { return answer({ message: 'Invalid request.' }, 400); }
  const k = await quoteOpen(body?.q), gone = () => answer({ message: 'This link does not work any more. Please ask us for a new one.' }, 404);
  if (!k) return gone();
  if (tooOften('quote ' + k.id, 60)) return answer({ message: 'Please wait a minute and try again.' }, 429);
  for (let attempt = 0; attempt < 5; attempt++) {
    const current = await rpc('read', { p_email: k.email }), state = current?.snapshot?.state, stamp = new Date().toISOString(), today = new Date(Date.now() + 4 * 3600e3).toISOString().slice(0, 10);
    const show = state && !PRIVACY.OLD_SHAPE(state) && PRIVACY.webShow(state, k.id, today); if (!show) return gone();
    const save = next => rpc('write', { p_email: k.email, p_actor: k.uid, p_expected: current.revision, p_snapshot: { ...current.snapshot, state: next } });
    if (body.op === 'file') {
      const id = show.pdf && state.sales.find(o => o.id === k.id).web.file, found = id && await rpc('pictures_get', { p_email: k.email, p_ids: [id] });
      return found?.[id] ? answer({ file: found[id] }) : answer({ message: 'The PDF is not here. Please ask us for it.' }, 404);
    }
    if (body.op === 'answer') {
      if (typeof body.accept !== 'boolean') return answer({ message: 'Invalid answer.' }, 400);
      let done; try { done = PRIVACY.webAnswer(state, k.id, body, stamp, today); validateSnapshot({ ...current.snapshot, state: done.state }); }
      catch (error) { return answer({ message: error.message || 'This could not be saved.', quote: show }, 409); }
      if (await save(done.state) === null) continue;
      later(Promise.all([shout('sales'), rpc('staff_tell', { p_actor: 'customer', p_to: [...new Set([done.owner, k.email])].filter(Boolean), p_boss: true, p_text: done.text, p_route: 'quotations' })]));
      return answer({ quote: PRIVACY.webShow(done.state, k.id, today) });
    }
    // the first time he opens it, the salesman sees that in the messages of the quotation
    const o = state.sales.find(r => r.id === k.id);
    if (show.state === 'open' && !o.web.seen) { const next = { ...state, sales: state.sales.map(r => r === o ? { ...o, web: { ...o.web, seen: stamp } } : r) };
      if (await save(next).catch(() => null) !== null) later(shout('sales')); }
    return answer({ quote: show });
  }
  return answer({ message: 'We are busy right now. Please try again in a moment.' }, 409);
}

async function verifiedEmailRequired() {
  const response = await fetch(endpoint + '/auth/v1/settings',{ headers: { apikey: publicKey } });
  if (!response.ok) throw Error('Unable to verify the Auth settings.');
  return (await response.json()).mailer_autoconfirm === false;
}

async function setup(request) {
  const data = await readBody(request);
  const email = typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';
  if (!email || typeof data.password !== 'string' || data.password.length < 12 || data.password.length > 72) {
    return answer({ message: 'Enter your authorized email and a password of 12 to 72 characters.' }, 400);
  }
  if (!await rpc('member', { p_email: email })) return answer({ message: 'This email is not enabled for AMBS.' }, 403);
  if (!await verifiedEmailRequired()) return answer({message:'Verified-email account setup is unavailable.'},503);
  const provider = await fetch(endpoint + '/auth/v1/signup', {
    method: 'POST',
    headers: { apikey: publicKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: data.password })
  });
  if (!provider.ok) {
    const error = await provider.json().catch(() => ({}));
    return answer({ message: String(error.msg || error.message || 'Account setup could not be completed.') }, provider.status);
  }
  return answer({ message: 'Check your email for the AMBS confirmation code and enter it in the app.' });
}

/* Sales actions (see act() in privacy.js): requests, decisions, visits and messages. The action runs on
   the newest workspace; if a colleague saved in the same moment it runs again on top of that. */
async function isSales(email) {
  try { return await rpc('is_sales', { p_email: email }); }
  catch { const w = await rpc('read', { p_email: email }); return w?.role === 'staff' && PRIVACY.isSalesman(w.snapshot?.state?.settings, email); }   // before the Dec 2026 migration
}
function tokenAal(token) {
  try { return JSON.parse(atob(token.slice(7).split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).aal || 'aal1'; } catch { return 'aal1'; }
}
/* a person lost the phone with the code app: the super admin removes the code, the person signs in with the password and sets it up again */
async function mfaReset(body, email) {
  if (await rpc('member', { p_email: email }) !== 'owner') return answer({ message: 'Only the super admin can remove a code.' }, 403);
  const who = typeof body?.email === 'string' ? body.email.trim().toLowerCase().slice(0, 254) : '';
  if (!who.includes('@')) return answer({ message: 'Type the email of the person.' }, 400);
  const admin = { apikey: serviceKey, Authorization: 'Bearer ' + serviceKey };
  let found = null;
  for (let page = 1; page <= 20 && !found; page++) {
    const r = await fetch(endpoint + '/auth/v1/admin/users?page=' + page + '&per_page=200', { headers: admin });
    if (!r.ok) return answer({ message: 'The sign-in service is not reachable. Nothing was changed.' }, 503);
    const list = (await r.json()).users || [];
    found = list.find(u => (u.email || '').toLowerCase() === who);
    if (list.length < 200) break;
  }
  if (!found) return answer({ message: 'No account with this email.' }, 404);
  const codes = (found.factors || []).filter(f => f.factor_type === 'totp');
  if (!codes.length) return answer({ message: 'This person has no code to remove.' }, 404);
  for (const f of codes) {
    const r = await fetch(endpoint + '/auth/v1/admin/users/' + found.id + '/factors/' + f.id, { method: 'DELETE', headers: admin });
    if (!r.ok) return answer({ message: 'The code could not be removed. Try again.' }, 503);
  }
  return answer({ ok: true });
}
async function crm(request, path, user, email) {
  let body;
  try { body = await readBody(request); } catch { return answer({ message: 'Invalid request.' }, 400); }
  if (path.endsWith('/places')) return await places(body, email);
  if (path.endsWith('/track')) return await track(email);
  if (path.endsWith('/mfa-reset')) return await mfaReset(body, email);
  if (path.endsWith('/mail-check')) {
    if (!await rpc('member', { p_email: email })) return answer({ message: 'This account does not have AMBS access.' }, 403);
    const address = typeof body?.email === 'string' ? body.email.trim().toLowerCase().slice(0, 254) : '';
    try { return answer(await mailCheck(address)); } catch { return answer({ ok: true, unknown: true }); }   // DNS is down: do not block the save
  }
  if (path.endsWith('/quote-link')) {
    const w = await rpc('read', { p_email: email }), s = w?.snapshot?.state, id = typeof body?.id === 'string' ? body.id : '';
    if (!s) return answer({ message: 'This account does not have AMBS access.' }, 403);
    const own = w.role === 'staff' && PRIVACY.isSalesman(s.settings, email) ? PRIVACY.view(s, email, new Date(Date.now() + 4 * 3600e3).toISOString().slice(0, 10)) : s, o = (own.sales || []).find(r => r.id === id);
    if (!o || o.masked || w.role === 'staff' && PRIVACY.isOps(s.settings, email)) return answer({ message: 'This quotation is not part of your work.' }, 403);
    return answer({ link: SITE + '/quote.html#' + await quoteLink(email, user.id, id) });
  }
  if (path.endsWith('/vault') || path.endsWith('/people')) {
    let data;
    try { data = await rpc(path.endsWith('/vault') ? 'vault' : 'people', { p_email: email }); }
    catch { return answer({ message: 'This part is waiting for the database update.' }, 501); }
    return data === null ? answer({ message: 'Only the owner can open this.' }, 403) : answer({ data });
  }
  if (path.endsWith('/access')) {
    if (typeof body?.email !== 'string' || typeof body.on !== 'boolean') return answer({ message: 'Invalid request.' }, 400);
    let ok;
    try { ok = await rpc('access', { p_actor: email, p_email: body.email, p_on: body.on }); }
    catch { return answer({ message: 'This part is waiting for the database update.' }, 501); }
    if (ok) later(shout('people'));
    return ok ? answer({ ok: true }) :
      answer({ message: 'Only the owner can do this, and only for staff accounts.' }, 403);
  }
  // Settings > Users & sign-ins: add a user or change one (the database checks who may do it)
  if (path.endsWith('/member')) {
    const b = body || {}, to = typeof b.email === 'string' ? b.email.trim().toLowerCase() : '';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to) || to.length > 200 || typeof b.name !== 'string' || !['admin', 'staff'].includes(b.role) || typeof b.on !== 'boolean') return answer({ message: 'Enter a valid email address.' }, 400);
    let ok;
    try { ok = await rpc('member_save', { p_actor: email, p_email: to, p_name: b.name.slice(0, 120), p_role: b.role, p_on: b.on }); }
    catch { return answer({ message: 'Adding users is waiting for the database update. Nothing was changed.' }, 501); }
    if (ok) later(shout('people'));
    return ok ? answer({ ok: true }) : answer({ message: 'You cannot change this user. Only the super admin can change an administrator, and nobody can change his own sign-in.' }, 403);
  }
  // the nightly copies of the workspace: list them, make one now, go back to one (the database checks owner / administrator)
  if (path.endsWith('/backups')) {
    const no = () => answer({ message: 'Only the super admin or an administrator can do this.' }, 403);
    if (!['list', 'now', 'restore'].includes(body?.op) || body.op === 'restore' && !Number.isSafeInteger(body.id)) return answer({ message: 'Invalid request.' }, 400);
    const boss = ['admin', 'owner'].includes(await rpc('member', { p_email: email }));
    if (!boss) return no();
    try {
      if (body.op === 'now') { if (!await rpc('backup_now', { p_email: email })) return no(); }
      if (body.op === 'restore') {
        let revision = await rpc('backup_restore', { p_email: email, p_actor: user.id, p_id: body.id });
        if (revision === null) return answer({ message: 'This copy is not there any more.' }, 404);
        // a copy from before the contacts update (Dec 2026) is converted at once, so the restored data is kept, not started again
        const back = await rpc('read', { p_email: email });
        if (back?.revision === revision && PRIVACY.OLD_SHAPE(back.snapshot?.state)) {
          const state = structuredClone(back.snapshot.state); PRIVACY.upgrade(state);
          for (const k of TABLES) if (!Array.isArray(state[k])) state[k] = [];
          const snapshot = { ...back.snapshot, state }; validateSnapshot(snapshot);
          revision = await rpc('write', { p_email: email, p_actor: user.id, p_expected: revision, p_snapshot: snapshot }) || revision;
        }
        later(shout('sales'));
        return answer({ revision });
      }
      const data = await rpc('backups', { p_email: email });
      return data === null ? no() : answer({ data });
    } catch { return answer({ message: 'The backups are not reachable right now. Nothing was changed. Try again.' }, 503); }
  }
  if (path.endsWith('/staff-link')) {
    try { const token = await rpc('staff_link', { p_email: email, p_renew: body?.renew === true }); return token ? answer({ token }) : answer({ message: 'This account does not have AMBS access.' }, 403); }
    catch { return answer({ message: 'This part is waiting for the database update.' }, 501); }
  }
  // the address of a check-in is looked up here, never taken from the browser
  if (body && typeof body === 'object') { delete body.place; if (['in', 'out'].includes(body.op)) body.place = await placeName(body.lat, body.lng); }
  const stored = (Array.isArray(body?.files) ? body.files : []).map(f => f?.file).filter(Boolean);
  if (body?.op === 'shiftLog' && ((body.files || []).some(f => !f?.file) || stored.length && (await rpc('pictures_missing', { p_ids: stored.map(String) })).length)) return answer({ message: 'A file did not finish uploading. Try again.' }, 422);
  for (let attempt = 0; attempt < 5; attempt++) {
    const current = await rpc('read', { p_email: email });
    if (!current?.snapshot) return answer({ message: 'This account does not have AMBS access.' }, 403);
    if (PRIVACY.OLD_SHAPE(current.snapshot.state)) return answer({ message: 'AMBS is being updated. Reload in a minute.' }, 503);
    const stamp = new Date().toISOString(), today = new Date(Date.now() + 4 * 3600e3).toISOString().slice(0, 10);
    let done;
    try {
      done = PRIVACY.act(current.snapshot.state, { email, role: current.role }, body, stamp, today);
      validateSnapshot({ ...current.snapshot, state: done.state });
    } catch (error) { return answer({ message: error.message || 'This could not be saved.' }, 422); }
    const revision = await rpc('write', { p_email: email, p_actor: user.id, p_expected: current.revision, p_snapshot: { ...current.snapshot, state: done.state } });
    if (revision !== null) {
      const texts = PRIVACY.news(body, current.snapshot.state, done.state, { email, role: current.role }, stamp);
      await Promise.all([shout('sales'), ...(['in', 'out'].includes(body.op) ? [rpc('staff_on', { p_email: email, p_on: body.op === 'in' })] : []),
        ...texts.map(x => rpc('staff_tell', { p_actor: email, p_to: x.to || [], p_boss: !!x.boss, p_text: x.text, p_route: x.route }))].map(p => Promise.resolve(p).catch(() => {})));   // the action itself is saved
      return answer({ revision, message: done.message });
    }
  }
  return answer({ message: 'Many people are saving now. Try again.' }, 409);
}

/* Dec 2026, once: documents confirmed before their amounts were saved on them get exactly the amounts they show today, and older
   stock movements get today's unit cost, the one every report uses today (freeze in books.js and fill in costs.js). It runs when the owner or an administrator opens AMBS, after a backup. It also runs after somebody goes back to an
   older copy. When anything fails nothing is changed, AMBS opens as usual and the next opening tries again. */
async function saveAmounts(email, uid, current) {
  if (!['admin', 'owner'].includes(current.role) || !BOOKS.pending(current.snapshot?.state)) return;
  try {
    if (!await rpc('backup_now', { p_email: email })) return;
    const snapshot = structuredClone(current.snapshot);
    BOOKS.freeze(snapshot.state);
    validateSnapshot(snapshot);
    const revision = await rpc('write', { p_email: email, p_actor: uid, p_expected: current.revision, p_snapshot: snapshot });
    if (revision) { current.revision = revision; current.snapshot = snapshot; }
  } catch (error) { console.error('The one-time step for amounts and stock costs was not saved: ' + error.message); }
}

async function handle(request) {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (request.method === 'POST' && new URL(request.url).pathname.endsWith('/setup')) {
    try { return await setup(request); }
    catch { return answer({ message: 'Account setup is temporarily unavailable.' }, 503); }
  }
  if (request.method === 'POST' && new URL(request.url).pathname.endsWith('/staff-ping')) {
    try { return await staffPing(request); } catch { return answer({ message: 'Not reachable right now.' }, 503); }
  }
  if (request.method === 'POST' && new URL(request.url).pathname.endsWith('/quote-web')) {
    try { return await quoteWeb(request); } catch { return answer({ message: 'This page is not reachable right now. Please try again shortly.' }, 503); }
  }
  // A driver's phone sends its position with the private link token (drivers do not sign in).
  if (request.method === 'POST' && new URL(request.url).pathname.endsWith('/driver-ping')) {
    try {
      const body = await readBody(request);
      const num = (v, lo, hi) => typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi ? v : null;
      const lat = num(body?.lat, -90, 90), lng = num(body?.lng, -180, 180);
      const link = typeof body?.token === 'string' && /^[a-f0-9]{40,80}$/.test(body.token) ? body.token : '';
      if (!link || lat === null || lng === null) return answer({ message: 'Invalid location.' }, 400);
      const ok = await rpc('driver_ping', { p_token: link, p_lat: lat, p_lng: lng, p_accuracy: num(body.accuracy, 0, 100000),
        p_speed: num(body.speed, 0, 200), p_heading: num(body.heading, 0, 360) });
      if (!ok) return answer({ message: 'This location link is no longer valid. Ask the office for a new one.' }, 403);
      // live: open AMBS tabs hear "location" on the members-only channel and redraw the driver at once (no waiting for the next poll)
      later(shout('location'));
      return answer({ ok: true });
    } catch { return answer({ message: 'Location could not be saved. It will be sent again shortly.' }, 503); }
  }
  // The driver finishes the delivery: optional photo (kept with the trip), then the live location closes.
  if (request.method === 'POST' && new URL(request.url).pathname.endsWith('/driver-finish')) {
    try {
      const body = await readBody(request);
      const num = (v, lo, hi) => typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi ? v : null;
      const link = typeof body?.token === 'string' && /^[a-f0-9]{40,80}$/.test(body.token) ? body.token : '';
      const photo = typeof body?.photo === 'string' ? body.photo : null;
      if (!link) return answer({ message: 'Invalid link.' }, 400);
      if (photo !== null && (!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(photo) || photo.length > 3000000)) {
        return answer({ message: 'The photo could not be read. Take it again.' }, 400);
      }
      const trip = typeof body.tripId === 'string' && body.tripId.length <= 120 ? body.tripId : '';
      const ok = await rpc('driver_finish', { p_token: link, p_trip: trip, p_photo: photo,
        p_lat: num(body.lat, -90, 90), p_lng: num(body.lng, -180, 180) });
      if (ok) later(shout('location'));
      return ok ? answer({ ok: true }) : answer({ message: 'This location link is no longer valid. Ask the office for a new one.' }, 403);
    } catch { return answer({ message: 'Could not send. Check the internet and tap again.' }, 503); }
  }
  // Trip request ("ticket"): the driver's page reads it and answers it with the ticket's own token (no sign-in).
  if (request.method === 'GET' && new URL(request.url).pathname.endsWith('/offer')) {
    try {
      const offer = new URL(request.url).searchParams.get('o') || '';
      if (!/^[a-f0-9]{64}$/.test(offer)) return answer({ message: 'This link is not complete.' }, 400);
      const ticket = await rpc('offer_read', { p_token: offer });
      return ticket ? answer(ticket) : answer({ message: 'This trip request no longer exists. Ask the office.' }, 404);
    } catch { return answer({ message: 'Not reachable right now.' }, 503); }
  }
  if (request.method === 'POST' && new URL(request.url).pathname.endsWith('/offer-answer')) {
    try {
      const body = await readBody(request);
      const offer = typeof body?.token === 'string' && /^[a-f0-9]{64}$/.test(body.token) ? body.token : '';
      if (!offer || typeof body.accept !== 'boolean') return answer({ message: 'Invalid answer.' }, 400);
      const result = await rpc('offer_answer', { p_token: offer, p_accept: body.accept });
      if (!result) return answer({ message: 'This trip request no longer exists. Ask the office.' }, 404);
      // open AMBS tabs hear "offer" and update the trip at once
      later(shout('offer'));
      return answer(result);
    } catch { return answer({ message: 'Could not send. Check the internet and tap again.' }, 503); }
  }
  // The driver cancels the trip on the road (accident, breakdown…): live link token + trip id + reason.
  if (request.method === 'POST' && new URL(request.url).pathname.endsWith('/driver-trip-cancel')) {
    try {
      const body = await readBody(request);
      const link = typeof body?.token === 'string' && /^[a-f0-9]{40,80}$/.test(body.token) ? body.token : '';
      const trip = typeof body?.tripId === 'string' && body.tripId.length <= 120 ? body.tripId : '';
      const reason = typeof body?.reason === 'string' ? body.reason.trim().slice(0, 300) : '';
      if (!link || !trip || !reason) return answer({ message: 'Choose a reason.' }, 400);
      if (!await rpc('trip_driver_cancel', { p_link: link, p_trip: trip, p_reason: reason })) {
        return answer({ message: 'This trip cannot be cancelled from here any more. Call the office.' }, 409);
      }
      later(shout('offer'));
      return answer({ ok: true });
    } catch { return answer({ message: 'Could not send. Check the internet and try again.' }, 503); }
  }
  // The driver's live page checks whether the office cancelled this trip.
  if (request.method === 'GET' && new URL(request.url).pathname.endsWith('/driver-trip')) {
    try {
      const params = new URL(request.url).searchParams, link = params.get('t') || '', trip = (params.get('trip') || '').slice(0, 120);
      if (!/^[a-f0-9]{40,80}$/.test(link) || !trip) return answer({ message: 'Invalid link.' }, 400);
      return answer({ trip: await rpc('trip_state', { p_link: link, p_trip: trip }) });
    } catch { return answer({ message: 'Not reachable right now.' }, 503); }
  }
  // The driver's page asks whether the office approved the photo (and whether sharing is closed).
  if (request.method === 'GET' && new URL(request.url).pathname.endsWith('/driver-status')) {
    try {
      const link = new URL(request.url).searchParams.get('t') || '';
      if (!/^[a-f0-9]{40,80}$/.test(link)) return answer({ message: 'Invalid link.' }, 400);
      const status = await rpc('driver_state', { p_token: link });
      return status ? answer(status) : answer({ message: 'This location link is no longer valid. Ask the office for a new one.' }, 403);
    } catch { return answer({ message: 'Not reachable right now.' }, 503); }
  }
  const driverLink = request.method === 'POST' && new URL(request.url).pathname.endsWith('/driver-link');
  const driverReview = request.method === 'POST' && new URL(request.url).pathname.endsWith('/driver-review');
  const picturesCall = request.method === 'POST' && new URL(request.url).pathname.endsWith('/pictures');
  const offerCall = request.method === 'POST' && /\/trip-(offer|cancel)$/.test(new URL(request.url).pathname);
  const crmCall = request.method === 'POST' && /\/(crm|places|mail-check|vault|people|access|staff-link|backups|member|quote-link|mfa-reset|track)$/.test(new URL(request.url).pathname);
  if (!['GET', 'PUT'].includes(request.method) && !crmCall && !driverLink && !driverReview && !picturesCall && !offerCall) return answer({ message: 'Method not allowed.' }, 405);
  const token = request.headers.get('authorization');
  if (!token?.startsWith('Bearer ')) return answer({ message: 'Sign in to AMBS.' }, 401);
  try {
    const auth = await fetch(endpoint + '/auth/v1/user', { headers: { apikey: publicKey, Authorization: token } });
    if (!auth.ok) return answer({ message: 'Your session expired. Sign in again.' }, 401);
    const user = await auth.json();
    if (!user.id || !user.email || !user.email_confirmed_at || user.is_anonymous) {
      return answer({ message: 'Confirm your account email before signing in.' }, 403);
    }
    if (!await verifiedEmailRequired()) return answer({message:'Verified-email access is temporarily unavailable.'},503);
    // two-step sign-in (Dec 2026): a person who turned it on must have typed the code of his phone app in this session
    if ((user.factors || []).some(f => f.status === 'verified') && tokenAal(token) !== 'aal2') return answer({ message: 'Enter the 6-digit code from your authenticator app.', mfa: true }, 401);
    const email = user.email.toLowerCase();
    const path = new URL(request.url).pathname;
    // Drivers, trips and delivery photos are not a salesman's work: closed to him here too, not only in the menu.
    if (/\/(driver-link|driver-review|driver-locations|driver-pending|driver-photo|driver-photos|trip-offer|trip-cancel|trip-offers)$/.test(path) &&
      await isSales(email)) return answer({ message: 'This page is not part of your work.' }, 403);
    if (crmCall) return await crm(request, path, user, email);
    if (path.endsWith('/staff-route')) {
      if (request.method !== 'GET') return answer({ message: 'Method not allowed.' }, 405);
      const day = new URL(request.url).searchParams.get('day') || '';
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return answer({ message: 'Choose a day.' }, 400);
      let routes;
      try { routes = await rpc('staff_route', { p_email: email, p_day: day }); } catch { return answer({ message: 'This part is waiting for the database update.' }, 501); }
      return routes === null ? answer({ message: 'This account does not have AMBS access.' }, 403) : answer({ routes });
    }
    if (path.endsWith('/geo')) {
      if (request.method !== 'GET') return answer({ message: 'Method not allowed.' }, 405);
      if (!await rpc('member', { p_email: email })) return answer({ message: 'This account does not have AMBS access.' }, 403);
      const link = new URL(request.url).searchParams.get('url') || '';
      if (!SHORT_MAP.test(link)) return answer({ message: 'Send a maps.app.goo.gl link.' }, 400);
      const point = await expandMap(link).catch(() => null);
      return point ? answer(point) : answer({ message: 'This Google Maps link has no coordinates.' }, 404);
    }
    // Live driver locations: the private link for a driver, and everyone's latest position (members only).
    if (driverLink) {
      let body;
      try { body = await readBody(request); } catch { return answer({ message: 'Invalid request.' }, 400); }
      const driver = typeof body?.driverId === 'string' && body.driverId.length <= 120 ? body.driverId : '';
      if (!driver) return answer({ message: 'Choose a driver.' }, 400);
      const link = await rpc('driver_link', { p_email: email, p_driver: driver, p_renew: body.renew === true });
      return link ? answer({ token: link }) : answer({ message: 'This account does not have AMBS access.' }, 403);
    }
    // Trip requests: the office sends one (ticket = what the driver sees) and reads the drivers' answers.
    if (new URL(request.url).pathname.endsWith('/trip-offer')) {
      if (request.method !== 'POST') return answer({ message: 'Method not allowed.' }, 405);
      let body;
      try { body = await readBody(request); } catch { return answer({ message: 'Invalid request.' }, 400); }
      const trip = typeof body?.tripId === 'string' && body.tripId.length <= 120 ? body.tripId : '';
      const driver = typeof body?.driverId === 'string' && body.driverId.length <= 120 ? body.driverId : '';
      const ticket = body?.ticket;
      if (!trip || !driver || !ticket || typeof ticket !== 'object' || Array.isArray(ticket) || JSON.stringify(ticket).length > 12000) {
        return answer({ message: 'Invalid trip request.' }, 400);
      }
      const token = await rpc('offer_create', { p_email: email, p_trip: trip, p_driver: driver, p_ticket: ticket });
      if (token) later(shout('offer'));
      return token ? answer({ token }) : answer({ message: 'This account cannot send trips.' }, 403);
    }
    if (new URL(request.url).pathname.endsWith('/trip-cancel')) {
      if (request.method !== 'POST') return answer({ message: 'Method not allowed.' }, 405);
      let body;
      try { body = await readBody(request); } catch { return answer({ message: 'Invalid request.' }, 400); }
      const trip = typeof body?.tripId === 'string' && body.tripId.length <= 120 ? body.tripId : '';
      const reason = typeof body?.reason === 'string' ? body.reason.trim().slice(0, 300) : '';
      if (!trip || !reason) return answer({ message: 'Choose a reason.' }, 400);
      const ok = await rpc('trip_office_cancel', { p_email: email, p_trip: trip, p_reason: reason });
      if (ok) later(shout('offer'));
      return ok ? answer({ ok: true }) : answer({ message: 'This account cannot cancel trips.' }, 403);
    }
    if (new URL(request.url).pathname.endsWith('/trip-offers')) {
      if (request.method !== 'GET') return answer({ message: 'Method not allowed.' }, 405);
      const offers = await rpc('offers', { p_email: email });
      return offers === null ? answer({ message: 'This account does not have AMBS access.' }, 403) : answer({ offers });
    }
    if (new URL(request.url).pathname.endsWith('/driver-locations')) {
      if (request.method !== 'GET') return answer({ message: 'Method not allowed.' }, 405);
      const locations = await rpc('driver_locations', { p_email: email });
      return locations === null ? answer({ message: 'This account does not have AMBS access.' }, 403) : answer({ locations });
    }
    const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
    if (driverReview) {
      let body;
      try { body = await readBody(request); } catch { return answer({ message: 'Invalid request.' }, 400); }
      if (typeof body?.photoId !== 'string' || !uuid.test(body.photoId) || typeof body.approve !== 'boolean') return answer({ message: 'Invalid request.' }, 400);
      if (body.approve) {
        const photo = await rpc('driver_photo', { p_email: email, p_id: body.photoId });
        if (photo?.status === 'pending' && photo.tripId) {
          const workspace = await rpc('read', { p_email: email });
          const trip = workspace?.snapshot?.state?.trips?.find(t => t.id === photo.tripId);
          if (trip?.status !== 'Delivered') return answer({ message: 'Record the trip delivery in the ERP before approving its delivery note.' }, 409);
        }
      }
      const result = await rpc('driver_review', { p_email: email, p_id: body.photoId, p_approve: body.approve,
        p_note: typeof body.note === 'string' ? body.note.slice(0, 500) : null });
      if (result === null) return answer({ message: 'Only office staff can approve delivery photos.' }, 403);
      return result.missing ? answer({ message: 'This photo no longer exists.' }, 404) : answer(result);
    }
    if (new URL(request.url).pathname.endsWith('/driver-pending')) {
      const pending = await rpc('driver_pending', { p_email: email });
      return pending === null ? answer({ message: 'This account does not have AMBS access.' }, 403) : answer({ pending });
    }
    if (new URL(request.url).pathname.endsWith('/driver-photo')) {
      const id = new URL(request.url).searchParams.get('id') || '';
      if (!uuid.test(id)) return answer({ message: 'Invalid photo.' }, 400);
      const photo = await rpc('driver_photo', { p_email: email, p_id: id });
      return photo ? answer({ photo }) : answer({ message: 'This photo no longer exists.' }, 404);
    }
    if (new URL(request.url).pathname.endsWith('/driver-photos')) {
      if (request.method !== 'GET') return answer({ message: 'Method not allowed.' }, 405);
      const params = new URL(request.url).searchParams;
      const trip = (params.get('trip') || '').slice(0, 120), driver = (params.get('driver') || '').slice(0, 120);
      if (!trip && !driver) return answer({ message: 'Choose a trip or a driver.' }, 400);
      const photos = await rpc('driver_photos', { p_email: email, p_trip: trip || null, p_driver: driver || null });
      return photos === null ? answer({ message: 'This account does not have AMBS access.' }, 403) : answer({ photos });
    }
    if (new URL(request.url).pathname.endsWith('/pictures')) {
      if (request.method !== 'POST') return answer({ message: 'Method not allowed.' }, 405);
      return await pictures(request, email);
    }
    // Unsaved form drafts of this employee only (so a half-filled form follows them to another device).
    if (new URL(request.url).pathname.endsWith('/drafts')) {
      if (request.method === 'GET') {
        const drafts = await rpc('drafts_read', { p_email: email });
        return drafts === null ? answer({ message: 'This account does not have AMBS access.' }, 403) : answer({ drafts });
      }
      let body;
      try { body = await readBody(request); }
      catch { return answer({ message: 'Invalid drafts or payload is too large.' }, 400); }
      const drafts = body?.drafts;
      if (!drafts || typeof drafts !== 'object' || Array.isArray(drafts) || JSON.stringify(drafts).length > 2 * 1024 * 1024 ||
        Object.keys(drafts).length > 200) return answer({ message: 'Drafts are too large.' }, 413);
      return await rpc('drafts_write', { p_email: email, p_drafts: drafts }) ? answer({ ok: true }) :
        answer({ message: 'This account does not have AMBS access.' }, 403);
    }
    const current = await rpc('read', { p_email: email });
    if (!current) return answer({ message: 'This account does not have AMBS access.' }, 403);
    // Dec 2026: contacts became one partners list and the owner chose to start the business records again (see startAgain
    // in privacy.js). The first owner or administrator who opens AMBS does it once, after a backup; nobody else can save before.
    if (PRIVACY.OLD_SHAPE(current.snapshot?.state)) {
      if (!['admin', 'owner'].includes(current.role)) return answer({ message: 'AMBS is being updated. Ask the owner or an administrator to open AMBS once, then reload.' }, 503);
      if (!await rpc('backup_now', { p_email: email })) return answer({ message: 'The backup before the update could not be taken, so nothing was changed. Reload to try again.' }, 500);
      const snapshot = { ...current.snapshot, state: PRIVACY.startAgain(current.snapshot.state, TABLES) };
      validateSnapshot(snapshot);
      const revision = await rpc('write', { p_email: email, p_actor: user.id, p_expected: current.revision, p_snapshot: snapshot });
      if (!revision) return answer({ message: 'AMBS is being updated. Reload in a moment.' }, 409);
      current.revision = revision; current.snapshot = snapshot;
    }
    // A salesman (business role Sales) receives the other salesmen's customers, leads and sales masked, and his saves
    // are merged back over the full workspace (see privacy.js). Dates are counted in UAE time.
    const salesman = current.role === 'staff' && !!current.snapshot?.state && PRIVACY.isSalesman(current.snapshot.state.settings, email);
    const ops = current.role === 'staff' && !!current.snapshot?.state && PRIVACY.isOps(current.snapshot.state.settings, email);
    const today = new Date(Date.now() + 4 * 3600e3).toISOString().slice(0, 10);
    if (request.method === 'GET') {
      // an open tab asks only whether something changed (the workspace itself is large)
      const known = new URL(request.url).searchParams.get('rev');
      if (known && Number(known) === current.revision) return answer({ unchanged: true });
      await saveAmounts(email, user.id, current);
      rpc('signin', { p_email: email, p_ip: (request.headers.get('x-forwarded-for') || '').split(',')[0].trim(), p_agent: request.headers.get('user-agent') || '' }).catch(() => {});
      return answer({ ...current, identity: email,
        ...(salesman ? { snapshot: { legacy: Object.fromEntries(Object.keys(current.snapshot.legacy || {}).map(k => [k, []])), state: PRIVACY.view(current.snapshot.state, email, today) } } :
          ops ? { snapshot: { ...current.snapshot, state: PRIVACY.opsView(current.snapshot.state, email) } } :
          current.role === 'staff' && current.snapshot?.state ? { snapshot: { ...current.snapshot, state: PRIVACY.staffView(current.snapshot.state, email) } } : {}) });
    }

    let data;
    try { data = await readBody(request); }
    catch { return answer({ message: 'Invalid workspace data or payload is too large.' }, 400); }
    if (data.revision !== current.revision) return answer({ message: 'Another employee saved a change. Reload before saving again.' }, 409);
    const boss = ['admin', 'owner'].includes(current.role);
    if (!current.snapshot && !boss) return answer({ message: 'An administrator needs to initialize AMBS.' }, 403);
    try {
      if (salesman) {
        if (!data.snapshot?.state || typeof data.snapshot.state !== 'object') throw new Error('Invalid AMBS workspace.');
        data.snapshot = { ...data.snapshot, legacy: current.snapshot.legacy,
          state: PRIVACY.merge(current.snapshot.state, data.snapshot.state, email, today, new Date().toISOString()) };
      }
      if (ops) {      // Operations: quotations, prices and accounting were not sent to him, so they are put back here
        if (!data.snapshot?.state || typeof data.snapshot.state !== 'object') throw new Error('Invalid AMBS workspace.');
        data.snapshot = { ...data.snapshot, state: PRIVACY.opsMerge(current.snapshot.state, data.snapshot.state, email) };
      }
      if (current.snapshot?.state && data.snapshot?.state) data.snapshot.state = PRIVACY.finish(current.snapshot.state, data.snapshot.state, { email, role: current.role }, new Date().toISOString());
      // Record history (trail.js): written here, from the saved workspace and the new one, with the signed-in email. Never from the browser.
      if (data.snapshot?.state) TRAIL.record(current.snapshot?.state || null, data.snapshot.state, email, new Date().toISOString());
      // a finished checklist is used up by the action it protects (rules.js; checked further down)
      if (data.snapshot?.state) RULES.stamp(current.snapshot?.state || null, data.snapshot.state, new Date().toISOString());
      // the alert log: when each alert opened and closed, from the documents after this save (watch.js); never from the browser
      if (data.snapshot?.state) WATCH.record(current.snapshot?.state || null, data.snapshot.state, new Date().toISOString(), new Date(Date.now() + 4 * 3600e3).toISOString().slice(0, 10));
      // Confirmed invoices, credit notes and vendor bills, and their payments, are closed (see books.js).
      BOOKS.guard(current.snapshot?.state, data.snapshot?.state, { boss, who: email,
        money: boss || current.snapshot?.state?.settings?.roles?.[email] === 'Accounts' });
      validateSnapshot(data.snapshot);
      // Every picture the save points at must already be stored.
      const refs = new Set();
      eachString(data.snapshot, text => { const m = PIC_REF.exec(text); if (m) refs.add(m[1]); });
      if (refs.size && (await rpc('pictures_missing', { p_ids: [...refs] })).length) {
        return answer({ message: 'A picture did not finish uploading. Save again.' }, 422);
      }
      // Compare with pictures written as references on both sides: moving a picture out of the snapshot is no change.
      const before = current.snapshot && await asRefs(current.snapshot), after = before && await asRefs(data.snapshot);
      const prior = before?.state;
      if (prior) {
        const candidate = after.state;
        if (!boss && (canonical(prior.settings) !== canonical(candidate.settings) ||
          Object.keys(before.legacy).some(name => name !== 'weighDocs' &&
            canonical(before.legacy[name]) !== canonical(after.legacy[name])))) {
          return answer({ message: 'Only an administrator can edit company settings or import the archive.' }, 403);
        }
        // Ledger entries already posted to stock are immutable. The one exception: an administrator's
        // "Clear data" (Settings & Data), which empties the whole ledger at once after downloading a backup.
        const fullClear = boss && candidate.events.length === 0;
        // A second exception: the worked example's own moves (already tagged example when they were posted) go when
        // "Remove example" deletes it. Tagging a real movement afterwards changes it, so that is still refused.
        const real = list => list.filter(event => !event?.example);
        const priorReal = real(prior.events), nextReal = real(candidate.events);
        if (!fullClear && (priorReal.length > nextReal.length ||
          priorReal.some((event, index) => canonical(event) !== canonical(nextReal[index])))) {
          return answer({ message: 'Existing stock movements cannot be changed or removed.' }, 422);
        }
        // Purchase approval: with roles set, only a Manager, Operations (or an administrator) may approve a purchase at or above the
        // limit, or move one straight from Draft / To approve to Ordered.
        const roles = candidate.settings?.roles || {};
        if (!boss && Object.keys(roles).length && !['Manager', 'Operations'].includes(roles[email])) {
          const limit = Number.isFinite(candidate.settings?.poLimit) ? candidate.settings.poLimit : 5000;
          const sub = p => (p.lines || []).reduce((n, l) => n + (+l.qty || 0) * (+l.price || 0), 0);
          const old = new Map((prior.purchases || []).map(p => [p.id, p]));
          for (const p of candidate.purchases || []) {
            const was = old.get(p.id);
            const approved = (p.approvedBy || '') !== (was?.approvedBy || '') && p.approvedBy;
            const skipped = ['Ordered', 'Received'].includes(p.status) && !p.approvedBy && limit > 0 && sub(p) >= limit - 1e-9 &&
              (!was || ['Draft', 'To approve'].includes(was.status) || sub(p) > sub(was) + 1e-9);
            const raised = p.approvedBy && was && p.approvedBy === was.approvedBy && limit > 0 && sub(p) >= limit - 1e-9 && sub(p) > sub(was) + 1e-9;
            if (approved || skipped || raised) return answer({ message: 'Only a Manager can approve purchase ' + (p.no || '') + '.' }, 403);
          }
        }
        // Approvals are given by the person signed in, one at a time; from the second limit two different people approve (control.js).
        const limit2 = Number.isFinite(candidate.settings?.poLimit2) ? candidate.settings.poLimit2 : 0;
        const net = p => (p.lines || []).reduce((n, l) => n + (+l.qty || 0) * (+l.price || 0), 0);
        const was2 = new Map((prior.purchases || []).map(p => [p.id, p]));
        for (const p of candidate.purchases || []) {
          const was = was2.get(p.id), had = new Set((was?.approvals || []).map(a => a?.key));
          const added = (p.approvals || []).filter(a => !had.has(a?.key));
          if (added.length > 1 || added.some(a => a?.key !== email)) return answer({ message: 'An approval of ' + (p.no || '') + ' can only be given by the person signed in.' }, 403);
          const ordering = ['Ordered', 'Received'].includes(p.status) && (!was || ['Draft', 'To approve'].includes(was.status));
          if (ordering && limit2 > 0 && net(p) >= limit2 - 0.005 && new Set((p.approvals || []).map(a => a?.key)).size < 2)
            return answer({ message: 'Purchase ' + (p.no || '') + ' needs the approval of two different Managers.' }, 403);
        }
        // Change orders: proposed as yourself; released or rejected by another Manager; withdrawn only by the person who proposed it.
        const ecosWas = new Map((prior.ecos || []).map(e => [e.id, e])), manager = boss || !Object.keys(roles).length || ['Manager', 'Operations'].includes(roles[email]);
        for (const e of candidate.ecos || []) {
          const w = ecosWas.get(e.id);
          if (!w && (e.status !== 'Proposed' || e.byKey !== email)) return answer({ message: 'A change order is proposed by the person signed in.' }, 403);
          if (w && w.status !== e.status) {
            if (w.status !== 'Proposed') return answer({ message: 'Change order ' + (e.no || '') + ' was already decided.' }, 409);
            if (e.status === 'Cancelled' ? e.byKey !== email : e.decidedKey !== email || e.byKey === email || !manager)
              return answer({ message: 'Change order ' + (e.no || '') + ' is decided by another Manager.' }, 403);
          }
        }
        // Bills against purchases, sign-offs, checklists, counts, pieces (rules.js, the same file the browser runs)
        try { RULES.check(prior, candidate, email, { manager, boss }); }
        catch (error) { return answer({ message: error.message }, 403); }
      }
    } catch (error) {
      return answer({ message: error.message || 'Invalid AMBS workspace.' }, 422);
    }
    const revision = await rpc('write', { p_email: email, p_actor: user.id, p_expected: data.revision, p_snapshot: data.snapshot });
    if (revision === null) return answer({ message: 'The workspace changed. Reload before saving again.' }, 409);
    later(shout('sales'));
    return answer({ revision });
  } catch {
    return answer({ message: 'AMBS cloud storage is temporarily unavailable. Try again shortly.' }, 503);
  }
}

function canonical(value) {
  if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
  if (value && typeof value === 'object') {
    return '{' + Object.keys(value).sort().map(key => JSON.stringify(key) + ':' + canonical(value[key])).join(',') + '}';
  }
  return JSON.stringify(value);
}

Deno.serve(handle);
