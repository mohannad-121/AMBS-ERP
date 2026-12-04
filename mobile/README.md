# AMBS Driver (phone app)

Shares the driver's live location with the AMBS office **also when the phone is locked**, and sends the delivery photo.
Expo SDK 58, built in the cloud with EAS (no Android Studio / Xcode needed).

- `locationTask.js`: background location task → `POST /driver-ping` (same cloud function as `public/driver.html`)
- `App.js`: connect with the office's driver link, Start / Stop sharing, delivery photo → `/driver-finish`, approval → `/driver-status`
- Links: the office's `https://…/driver.html?t=…&trip=…` page shows **Open in AMBS Driver app** (`ambsdriver://link?t=…&trip=…`); the link can also be pasted in the app.
- Package / bundle id: `com.ambuildingsolutions.driver` (permanent once published).

## Build

```bash
cd mobile
npx eas-cli@latest login                                   # Expo account (once)
npx eas-cli@latest build -p android --profile apk          # installable APK for drivers (no store)
npx eas-cli@latest build -p android --profile production   # .aab for Google Play
npx eas-cli@latest build -p ios --profile production       # needs an Apple Developer account
npx eas-cli@latest submit -p android|ios --profile production
```

Store listings need the privacy policy: https://ambs-erp.vercel.app/privacy.html
Google Play asks for a background-location declaration (with a short video of Start sharing → phone locked → office map moving).
After publishing, put the store links in `APP_DOWNLOAD` in `public/driver.html`.
