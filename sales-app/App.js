/* AMBS Sales for Android: the AMBS website as an app, with the route while the phone is locked and notifications.
   The pages come from the website, so a change there is in the app at once; only changes in this folder need a new APK. */
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, AppState, BackHandler, Linking, Pressable, Share, StyleSheet, Text, ToastAndroid, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { File, Paths } from 'expo-file-system';
import * as IntentLauncher from 'expo-intent-launcher';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { WebView } from 'react-native-webview';
import { SITE, apply, ping, routeRuns, signedOut, startRoute, store } from './core';
import { PAGE } from './page';

const RED = '#b3121b';
const ours = url => url === SITE || String(url || '').startsWith(SITE + '/');
const say = text => ToastAndroid.show(text, ToastAndroid.LONG);
const ask = (title, text, yes) => new Promise(ok => Alert.alert(title, text, [{ text: yes, onPress: () => ok(true) }], { cancelable: false }));

// the page shows its own message card while the app is open
Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: AppState.currentState !== 'active', shouldShowList: true, shouldPlaySound: AppState.currentState !== 'active', shouldSetBadge: false }) });

async function allowNotifications() {
  await Notifications.setNotificationChannelAsync('news', { name: 'Messages and answers', importance: Notifications.AndroidImportance.HIGH });
  await Notifications.setNotificationChannelAsync('work', { name: 'Check-in reminders', importance: Notifications.AndroidImportance.HIGH });
  const p = await Notifications.getPermissionsAsync();
  if (!p.granted && p.canAskAgain) await Notifications.requestPermissionsAsync();
}

/* the shift runs: follow the route. Android asks twice: "while using the app", then "all the time". */
let asking = false;
async function beginRoute() {
  if (asking || await routeRuns()) return;
  asking = true;
  try {
    const fine = await Location.requestForegroundPermissionsAsync();
    if (!fine.granted) { await ask('Location is off', 'Your route cannot be saved. Allow Location for AMBS Sales in the phone settings.', 'Open settings'); Linking.openSettings(); return; }
    const back = await Location.getBackgroundPermissionsAsync();
    if (!back.granted) {
      await ask('One more step', 'So your route is also saved while the phone is locked, choose "Allow all the time" on the next screen. It is only used from check in to end of shift.', 'OK');
      await Location.requestBackgroundPermissionsAsync();
    }
    await startRoute();
    if (!(await store.get('battery'))) {   // Samsung puts apps to sleep to save battery: ask once to leave this one awake
      await store.set('battery', '1');
      await IntentLauncher.startActivityAsync('android.settings.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS', { data: 'package:com.ambuildingsolutions.sales' }).catch(() => {});
    }
  } catch (e) { say('The route could not start: ' + (e?.message || e)); }
  finally { asking = false; }
}

async function openFile({ name, mime, data, how }) {
  const clean = String(name || 'AMBS-file').replace(/[^\p{L}\p{N} ._()-]/gu, '_').slice(-120), file = new File(Paths.cache, clean);
  file.create({ overwrite: true });
  await file.write(String(data), { encoding: 'base64' });
  if (how === 'open') {
    try { await IntentLauncher.startActivityAsync('android.intent.action.VIEW', { data: file.contentUri, type: mime, flags: 1 }); return; } catch { /* no app for this kind of file: the share menu */ }
  }
  await Sharing.shareAsync(file.uri, { mimeType: mime, dialogTitle: clean });
}

export default function App() {
  const web = useRef(null), back = useRef(false), ready = useRef(false), want = useRef('');
  const [error, setError] = useState(false), [first, setFirst] = useState(true);

  const open = useCallback(route => {
    if (!/^[a-z]{2,20}$/.test(route || '')) return;
    if (ready.current) web.current?.injectJavaScript(`try{App.go('${route}')}catch(e){}true;`); else want.current = route;
  }, []);

  useEffect(() => {
    const tap = Notifications.addNotificationResponseReceivedListener(r => open(r.notification.request.content.data?.route));
    open(Notifications.getLastNotificationResponse()?.notification.request.content.data?.route);
    const key = BackHandler.addEventListener('hardwareBackPress', () => { if (!back.current) return false; web.current?.goBack(); return true; });
    const state = AppState.addEventListener('change', s => {
      if (s !== 'active') return;
      web.current?.injectJavaScript('try{CrmWatch.soon()}catch(e){}true;');   // show what happened meanwhile
      ping([], false);
    });
    return () => { tap.remove(); key.remove(); state.remove(); };
  }, [open]);

  async function heard(e) {
    if (!ours(e.nativeEvent.url)) return;
    let m; try { m = JSON.parse(e.nativeEvent.data); } catch { return; }
    try {
      if (m.type === 'me') { ready.current = true; if (want.current) { open(want.current); want.current = ''; } await allowNotifications(); await apply(m); if (m.on === true) await beginRoute(); }
      else if (m.type === 'out') await signedOut();
      else if (m.type === 'link' && /^(https?|tel|mailto|whatsapp|geo):/i.test(m.url)) await Linking.openURL(m.url);
      else if (m.type === 'share' && m.text) await Share.share({ message: String(m.text) });
      else if (m.type === 'print') await Print.printAsync({ html: String(m.html).replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<head>/i, `<head><base href="${SITE}/">`) });
      else if (m.type === 'file') await openFile(m);
      else if (m.type === 'toast') say(String(m.text).slice(0, 200));
    } catch (x) { say(String(x?.message || 'This did not work. Try again.').slice(0, 200)); }
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.all}>
        <StatusBar style="dark" />
        {error ? (
          <View style={styles.mid}>
            <Text style={styles.title}>No connection</Text>
            <Text style={styles.text}>AMBS needs internet. If your shift is running, your route is kept on the phone and sent later.</Text>
            <Pressable style={styles.btn} onPress={() => { setError(false); setFirst(true); }}><Text style={styles.btnText}>Try again</Text></Pressable>
          </View>
        ) : (
          <WebView ref={web} style={styles.web} source={{ uri: SITE + '/' }} applicationNameForUserAgent="AMBSSales/1.0"
            injectedJavaScriptBeforeContentLoaded={PAGE} onMessage={heard} domStorageEnabled geolocationEnabled setSupportMultipleWindows={false} textZoom={100}
            originWhitelist={['*']} onNavigationStateChange={s => { back.current = s.canGoBack; }}
            onShouldStartLoadWithRequest={r => { if (ours(r.url) || /^(about|blob|data):/.test(r.url)) return true; if (/^(https?|tel|mailto|whatsapp|geo):/i.test(r.url)) Linking.openURL(r.url).catch(() => say('No app on this phone can open this.')); return false; }}
            onLoadEnd={() => setFirst(false)} onError={() => setError(true)} onRenderProcessGone={() => web.current?.reload()} />
        )}
        {first && !error ? <View style={styles.load} pointerEvents="none"><ActivityIndicator size="large" color={RED} /></View> : null}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  all: { flex: 1, backgroundColor: '#f2f3f8' }, web: { flex: 1, backgroundColor: '#f2f3f8' },
  load: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  mid: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 12 },
  title: { fontSize: 22, fontWeight: '700', color: '#1f2535' }, text: { fontSize: 15, lineHeight: 22, textAlign: 'center', color: '#4a5163' },
  btn: { marginTop: 8, backgroundColor: RED, paddingHorizontal: 28, paddingVertical: 14, borderRadius: 14 }, btnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
