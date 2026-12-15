# AMBS Sales (Android app for the salesmen)

Opens the normal AMBS website in an app, and adds what a browser cannot do:
location during a shift with the screen off, notifications, and check-in reminders.

- Package: `com.ambuildingsolutions.sales`
- Location is sent only between Check in and End shift.
- Website changes need no new app. Rebuild only when this folder changes.

Build a new APK (from this folder):

    EAS_NO_VCS=1 EAS_PROJECT_ROOT=. npx eas-cli build -p android --profile apk

Raise `version` and `versionCode` in `app.json` first. The old app is updated in place, because the signing key stays on Expo.

Keep `enableMinifyInReleaseBuilds: false`. SDK 58 shrinks release builds by default, and that removed the constructor of
`androidx.work.impl.WorkDatabase_Impl`: version 1.0.0 crashed every time it was opened.
