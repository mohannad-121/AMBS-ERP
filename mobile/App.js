/* AMBS Driver: share the live location with the office (also when the phone is locked) and send the scanned delivery note. */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, AppState, Image, Linking as RNLinking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as Linking from 'expo-linking';
import * as Location from 'expo-location';
import DocumentScanner from 'react-native-document-scanner-plugin';
import { checkJpeg } from './docCheck';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { TASK, api, sendPosition, stopSharing, store } from './locationTask';

const RED = '#b3121b';
const param = (text, name) => (String(text || '').match(new RegExp('[?&]' + name + '=([^&#\\s]+)')) || [])[1] || '';
/* the office's WhatsApp link (https://…/driver.html?t=…&trip=…) or the app link (ambsdriver://link?t=…) */
function readLink(text) {
  const token = param(text, 't').toLowerCase();
  return /^[a-f0-9]{40,80}$/.test(token) ? { token, trip: decodeURIComponent(param(text, 'trip')).slice(0, 120) } : null;
}
const clock = ms => new Date(ms).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

export default function App() {
  const [token, setToken] = useState(null);     // null = loading, '' = not connected
  const [trip, setTrip] = useState('');
  const [paste, setPaste] = useState('');
  const [sharing, setSharing] = useState(false);
  const [lastSent, setLastSent] = useState(0);
  const [photo, setPhoto] = useState(null);       // data URL waiting to be sent
  const [review, setReview] = useState(null);     // pending | approved | denied
  const [note, setNote] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const poll = useRef(null);

  const connect = useCallback(async link => {
    await store.set('token', link.token); await store.set('trip', link.trip || ''); await store.del('linkInvalid');
    setToken(link.token); setTrip(link.trip || ''); setMsg('');
  }, []);

  // opened from the office's link
  const url = Linking.useURL();
  useEffect(() => { const link = readLink(url); if (link) connect(link); }, [url, connect]);

  const refresh = useCallback(async () => {
    setSharing(await Location.hasStartedLocationUpdatesAsync(TASK).catch(() => false));
    setLastSent(Number(await store.get('lastSent')) || 0);
    if (await store.get('linkInvalid')) { setSharing(false); setMsg('This link is no longer valid. Ask the office for a new one.'); }
  }, []);

  useEffect(() => {
    (async () => { setToken((await store.get('token')) || ''); setTrip((await store.get('trip')) || ''); await refresh(); })();
    const t = setInterval(refresh, 5000);
    const s = AppState.addEventListener('change', st => { if (st === 'active') refresh(); });
    return () => { clearInterval(t); s.remove(); };
  }, [refresh]);

  async function start() {
    setBusy(true); setMsg('');
    try {
      const fg = await Location.requestForegroundPermissionsAsync();
      if (fg.status !== 'granted') { setMsg('Location is blocked. Allow location for AMBS Driver in the phone settings.'); return; }
      let bg = await Location.getBackgroundPermissionsAsync();
      if (bg.status !== 'granted') {
        await new Promise(ok => Alert.alert('One more step',
          'So the office can see you while the phone is locked, choose "Allow all the time" on the next screen.', [{ text: 'OK', onPress: ok }]));
        bg = await Location.requestBackgroundPermissionsAsync();
      }
      await Location.startLocationUpdatesAsync(TASK, {
        accuracy: Location.Accuracy.High,
        timeInterval: 10000,          // Android: about every 10 s
        distanceInterval: 20,         // and after 20 m
        showsBackgroundLocationIndicator: true,
        activityType: Location.ActivityType.AutomotiveNavigation,
        pausesUpdatesAutomatically: false,
        foregroundService: { notificationTitle: 'AMBS Driver', notificationBody: 'Sharing your location with the office', notificationColor: RED },
      });
      const now = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }).catch(() => null);
      if (now && !(await sendPosition(now))) { await stopSharing(); setMsg('This link is no longer valid. Ask the office for a new one.'); }
      if (bg.status !== 'granted') setMsg('Sharing only while the app is open. To share with the phone locked, set Location to "Allow all the time" in the phone settings.');
      await refresh();
    } catch (e) { setMsg('Could not start: ' + e.message); }
    finally { setBusy(false); }
  }
  async function stop() {
    setBusy(true);
    await stopSharing();
    api('/driver-finish', { token, tripId: trip, photo: null, lat: null, lng: null }).catch(() => {}); // the office map closes too
    await refresh(); setBusy(false);
  }

  async function takePhoto() {
    setMsg('');
    let uri;
    try {   // the phone's document scanner (like WhatsApp's): finds the page edges, crops and straightens it
      const res = await DocumentScanner.scanDocument({ maxNumDocuments: 1, croppedImageQuality: 100 });
      if (res?.status === 'cancel' || !res?.scannedImages?.length) return;
      uri = res.scannedImages[0];
      if (!/^[a-z]+:\/\//i.test(uri)) uri = 'file://' + uri;
    } catch (e) { setMsg('The scanner could not open: ' + (e?.message || e)); return; }
    try {   // a sharp JPEG of at most 2000 px on the long side (the office server takes up to 3 MB)
      setBusy(true);
      const first = await ImageManipulator.manipulate(uri).renderAsync();
      const wide = first.width >= first.height, long = Math.max(first.width, first.height);
      // the scanner accepts any picture: refuse it unless it is paper with writing on it (not the sky, a wall or a blank page)
      const look = await (await ImageManipulator.manipulate(uri).resize(wide ? { width: 700 } : { height: 700 }).renderAsync()).saveAsync({ compress: 0.85, format: SaveFormat.JPEG, base64: true });
      const doc = checkJpeg(look.base64);
      if (!doc.ok) { setMsg(doc.reason); return; }
      const img = long > 2000 ? await ImageManipulator.manipulate(uri).resize(wide ? { width: 2000 } : { height: 2000 }).renderAsync() : first;
      let q = 0.75, out = await img.saveAsync({ compress: q, format: SaveFormat.JPEG, base64: true });
      while (out.base64.length > 2900000 && q > 0.35) { q -= 0.1; out = await img.saveAsync({ compress: q, format: SaveFormat.JPEG, base64: true }); }
      setPhoto('data:image/jpeg;base64,' + out.base64);
    } catch (e) { setMsg('This scan could not be used: ' + e.message); }
    finally { setBusy(false); }
  }
  async function sendPhoto() {
    setBusy(true); setMsg('');
    try {
      const here = await Location.getLastKnownPositionAsync().catch(() => null);
      const res = await api('/driver-finish', { token, tripId: trip, photo, lat: here?.coords.latitude ?? null, lng: here?.coords.longitude ?? null });
      if (!res.ok) throw new Error(res.data.message || 'Could not send. Check the internet and try again.');
      setPhoto(null); setReview('pending'); setNote('');
    } catch (e) { setMsg(e.message); }
    finally { setBusy(false); }
  }
  // waiting for the office: check every 10 s
  useEffect(() => {
    clearInterval(poll.current);
    if (review !== 'pending' || !token) return;
    const check = async () => {
      const res = await api('/driver-status?t=' + token).catch(() => null);
      const ph = res?.data?.photo;
      if (!ph || ph.status === 'pending') return;
      clearInterval(poll.current);
      setReview(ph.status); setNote(ph.note || '');
      if (ph.status === 'approved') { await stopSharing(); refresh(); }
    };
    poll.current = setInterval(check, 10000); check();
    return () => clearInterval(poll.current);
  }, [review, token, refresh]);
  // opened again while a photo is still waiting
  useEffect(() => {
    if (!token) return;
    api('/driver-status?t=' + token).then(r => { if (r.data?.photo?.status === 'pending') setReview('pending'); }).catch(() => {});
  }, [token]);

  if (token === null) return <View style={s.page} />;

  if (!token) return (
    <ScrollView contentContainerStyle={s.page}>
      <StatusBar style="light" />
      <View style={s.band}><Text style={s.brand}>AMBS Driver</Text><Text style={s.bandText}>Connect this phone to your AMBS driver link.</Text></View>
      <View style={s.card}>
        <Text style={s.h2}>Open the link from the office</Text>
        <Text style={s.p}>Tap the AMBS link the office sent you on WhatsApp, then tap "Open in AMBS Driver app". Or paste the link here:</Text>
        <TextInput style={s.input} value={paste} onChangeText={setPaste} placeholder="https://ambs-erp.vercel.app/driver.html?t=…" autoCapitalize="none" autoCorrect={false} />
        <Btn label="Connect" onPress={() => { const l = readLink(paste); if (l) { connect(l); setPaste(''); } else setMsg('That is not a complete AMBS driver link.'); }} />
        {!!msg && <Text style={s.err}>{msg}</Text>}
      </View>
    </ScrollView>
  );

  const done = review === 'approved';
  return (
    <ScrollView contentContainerStyle={s.page}>
      <StatusBar style="light" />
      <View style={[s.band, sharing && s.bandOn, done && s.bandDone]}>
        <Text style={s.brand}>AMBS Driver</Text>
        <Text style={s.big}>{done ? 'Delivery approved' : sharing ? 'Sharing your location' : 'Location sharing is off'}</Text>
        <Text style={s.bandText}>{done ? 'The office approved your delivery note. Thank you!' :
          sharing ? 'The office can see you — even with the phone locked or another app open.' : 'Tap Start sharing when you leave.'}</Text>
        {sharing && !!lastSent && <Text style={s.small}>Last sent {clock(lastSent)}</Text>}
      </View>

      {!done && <View style={s.card}>
        {sharing ? <Btn label="Stop sharing" kind="ghost" onPress={stop} busy={busy} /> : <Btn label="Start sharing" onPress={start} busy={busy} />}
      </View>}

      {!done && <View style={s.card}>
        <Text style={s.h2}>At the delivery</Text>
        {review === 'pending' ? <Text style={s.p}>Waiting for the office to approve your delivery note. Keep sharing on.</Text> : photo ? (
          <>
            <Image source={{ uri: photo }} style={s.photo} resizeMode="contain" />
            <Btn label="Send for approval" onPress={sendPhoto} busy={busy} />
            <Btn label="Scan it again" kind="ghost" onPress={takePhoto} />
          </>
        ) : (
          <>
            {review === 'denied' && <Text style={s.err}>Delivery note not approved{note ? ': ' + note : ''}. The office will contact you. Scan it again when ready.</Text>}
            <Text style={s.p}>At the site, scan the signed delivery note. The scanner finds the page edges for you; check it, then send it.</Text>
            <Btn label={review === 'denied' ? 'Scan the delivery note again' : 'Delivered — scan delivery note'} onPress={takePhoto} busy={busy} />
          </>
        )}
      </View>}

      {!!msg && <View style={s.card}><Text style={s.err}>{msg}</Text>
        {msg.includes('settings') && <Btn label="Open phone settings" kind="ghost" onPress={() => RNLinking.openSettings()} />}</View>}

      <Pressable onPress={() => Alert.alert('Use a different link?', 'Sharing stops and this phone disconnects from this driver link.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Disconnect', style: 'destructive', onPress: async () => { await stopSharing(); await store.del('token'); await store.del('lastSent'); setToken(''); setReview(null); setPhoto(null); } }])}>
        <Text style={s.link}>Use a different driver link</Text>
      </Pressable>
    </ScrollView>
  );
}

function Btn({ label, onPress, kind, busy }) {
  return (
    <Pressable disabled={busy} onPress={onPress} style={({ pressed }) => [s.btn, kind === 'ghost' && s.btnGhost, (pressed || busy) && { opacity: 0.7 }]}>
      <Text style={[s.btnText, kind === 'ghost' && s.btnGhostText]}>{busy ? 'Please wait…' : label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  page: { flexGrow: 1, backgroundColor: '#f4f5f7', paddingBottom: 40 },
  band: { backgroundColor: '#4b5563', paddingTop: 64, paddingBottom: 24, paddingHorizontal: 20 },
  bandOn: { backgroundColor: RED },
  bandDone: { backgroundColor: '#137a3a' },
  brand: { color: '#ffffffcc', fontSize: 14, fontWeight: '700', marginBottom: 10 },
  big: { color: '#fff', fontSize: 28, fontWeight: '800', marginBottom: 6 },
  bandText: { color: '#fff', fontSize: 16, lineHeight: 22 },
  small: { color: '#ffffffcc', fontSize: 13, marginTop: 10 },
  card: { backgroundColor: '#fff', marginHorizontal: 16, marginTop: 16, borderRadius: 12, padding: 16, gap: 10 },
  h2: { fontSize: 18, fontWeight: '700', color: '#15181c' },
  p: { fontSize: 15, color: '#495057', lineHeight: 21 },
  err: { fontSize: 15, color: '#b42318', lineHeight: 21 },
  input: { borderWidth: 1, borderColor: '#ced4da', borderRadius: 8, paddingHorizontal: 12, height: 48, fontSize: 15 },
  btn: { backgroundColor: RED, borderRadius: 10, height: 56, alignItems: 'center', justifyContent: 'center' },
  btnGhost: { backgroundColor: '#fff', borderWidth: 2, borderColor: RED },
  btnText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  btnGhostText: { color: RED },
  photo: { width: '100%', aspectRatio: 3 / 4, borderRadius: 8, backgroundColor: '#e9ecef' },
  link: { textAlign: 'center', color: '#6c757d', marginTop: 24, fontSize: 14, textDecorationLine: 'underline' },
});
