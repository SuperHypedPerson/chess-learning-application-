# Sync setup (for Teo)

Sync is built, tested with an in-memory stand-in, and switched off until a Firebase project exists. Three steps, about 15 minutes:

1. **Create a Firebase project** at console.firebase.google.com (the free Spark plan is enough). Add a Web app and copy its config object.
2. **Turn on sign-in and the database.** In the console: Authentication > Sign-in method > enable Google. Firestore Database > Create database (production mode).
3. **Set the security rules** (Firestore > Rules), so each person only reads and writes their own data:
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{userId}/{document=**} {
         allow read, write: if request.auth != null && request.auth.uid == userId;
       }
     }
   }
   ```

Then give the app the config at build time: create a file `.env.local` in this project folder with one line (paste your config as JSON on one line):

```
VITE_FIREBASE_CONFIG={"apiKey":"...","authDomain":"...","projectId":"...","appId":"..."}
```

Run `npm run build` again. The Settings screen then shows **Sign in with Google** and **Sync now**.

## Open question: Google sign-in on Android

The web sign-in uses a popup, which the Android wrapper does not support. Before relying on it, the Android build needs the native Google sign-in plugin for Capacitor (`@capacitor-firebase/authentication`). This is the first check in the sync phase, as the spec says. It is not done yet.

Firebase keeps your data in Google's cloud. What is stored: your Google account ID and name, and your progress (schedules, attempts, lab runs, game review notes). Game files are not uploaded.

## Hosting the web app (optional, for opening it on a phone)

After the first push to the development branch, turn on Pages once: Settings > Pages > Build and deployment > Source: GitHub Actions. The workflow in `.github/workflows/pages.yml` then publishes the app at `https://superhypedperson.github.io/chess-learning-application-/`.
