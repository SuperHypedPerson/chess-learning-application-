# Android build (for Teo)

The Android app is the same web app, wrapped with Capacitor. The `android/` folder is already set up.

## Try it on your phone (no Play Store needed)

1. Install **Android Studio** on a computer (free, from developer.android.com).
2. In a terminal, from this project folder:
   ```sh
   npm install
   npm run build
   npx cap sync android
   npx cap open android
   ```
3. Android Studio opens the project. Wait for Gradle to finish syncing.
4. Turn on **Developer options** on your phone (Settings > About phone > tap Build number 7 times), then turn on **USB debugging**.
5. Plug the phone in, press the green **Run** button, and choose your phone.
6. The app opens on the phone. Turn on airplane mode and reopen it to check it still works offline.

To make an installable file (APK) for sharing: Build > Build APK(s), then send the file from `android/app/build/outputs/apk/debug/`.

## Publishing (later)

Publishing to Google Play needs a one-time US$25 developer account. The app ID is set in `capacitor.config.ts` (`app.chessdrills.training`); change it before the first upload if you want another name.
