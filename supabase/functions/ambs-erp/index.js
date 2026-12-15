import { validateSnapshot } from './validation.js';
import './privacy.js';
const PRIVACY = globalThis.AMBS_PRIVACY;

const maximumBytes = 12 * 1024 * 1024;
const endpoint = Deno.env.get('SUPABASE_URL');
const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
const publicKey = Deno.env.get('SUPABASE_ANON_KEY');
const headers = {
  'Access-Control-Allow-Origin': '*',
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

Deno.serve(async request => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (request.method === 'POST' && new URL(request.url).pathname.endsWith('/setup')) {
    try { return await setup(request); }
    catch { return answer({ message: 'Account setup is temporarily unavailable.' }, 503); }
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
      await fetch(endpoint.replace(/\/$/, '') + '/realtime/v1/api/broadcast', { method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: serviceKey, Authorization: 'Bearer ' + serviceKey },
        body: JSON.stringify({ messages: [{ topic: 'ambs-driver-photos', event: 'location', payload: { at: Date.now() }, private: true }] }),
        signal: AbortSignal.timeout(2500) }).catch(() => {});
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
      await fetch(endpoint.replace(/\/$/, '') + '/realtime/v1/api/broadcast', { method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: serviceKey, Authorization: 'Bearer ' + serviceKey },
        body: JSON.stringify({ messages: [{ topic: 'ambs-driver-photos', event: 'offer', payload: { at: Date.now() }, private: true }] }),
        signal: AbortSignal.timeout(2500) }).catch(() => {});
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
      await fetch(endpoint.replace(/\/$/, '') + '/realtime/v1/api/broadcast', { method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: serviceKey, Authorization: 'Bearer ' + serviceKey },
        body: JSON.stringify({ messages: [{ topic: 'ambs-driver-photos', event: 'offer', payload: { at: Date.now() }, private: true }] }),
        signal: AbortSignal.timeout(2500) }).catch(() => {});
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
  if (!['GET', 'PUT'].includes(request.method) && !driverLink && !driverReview && !picturesCall && !offerCall) return answer({ message: 'Method not allowed.' }, 405);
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
    const email = user.email.toLowerCase();
    if (new URL(request.url).pathname.endsWith('/geo')) {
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
    // A salesman (business role Sales) receives the other salesmen's customers, leads and sales masked, and his saves
    // are merged back over the full workspace (see privacy.js). Dates are counted in UAE time.
    const salesman = current.role === 'staff' && !!current.snapshot?.state && PRIVACY.isSalesman(current.snapshot.state.settings, email);
    const today = new Date(Date.now() + 4 * 3600e3).toISOString().slice(0, 10);
    if (request.method === 'GET') return answer({ ...current, identity: email,
      ...(salesman ? { snapshot: { ...current.snapshot, state: PRIVACY.view(current.snapshot.state, email, today) } } : {}) });

    if (current.role === 'owner') return answer({ message: 'The owner account is view-only — nothing can be changed from it.' }, 403);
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
        // Purchase approval: with roles set, only a Manager (or an administrator) may approve a purchase at or above the
        // limit, or move one straight from Draft / To approve to Ordered.
        const roles = candidate.settings?.roles || {};
        if (!boss && Object.keys(roles).length && roles[email] !== 'Manager') {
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
      }
    } catch (error) {
      return answer({ message: error.message || 'Invalid AMBS workspace.' }, 422);
    }
    const revision = await rpc('write', { p_email: email, p_actor: user.id, p_expected: data.revision, p_snapshot: data.snapshot });
    if (revision === null) return answer({ message: 'The workspace changed. Reload before saving again.' }, 409);
    return answer({ revision });
  } catch {
    return answer({ message: 'AMBS cloud storage is temporarily unavailable. Try again shortly.' }, 503);
  }
});

function canonical(value) {
  if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
  if (value && typeof value === 'object') {
    return '{' + Object.keys(value).sort().map(key => JSON.stringify(key) + ':' + canonical(value[key])).join(',') + '}';
  }
  return JSON.stringify(value);
}
