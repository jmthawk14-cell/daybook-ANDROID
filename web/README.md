# Daybook

A minimalist planner for habits, to-dos, goals and a calendar. This folder is an installable web app. Once it is hosted at an https address, Chrome on Android can install it with its own icon, full screen and offline use.

## 1. Put the folder online (free, about 2 minutes)

Pick one:

- **Netlify Drop:** open app.netlify.com/drop and drag this whole folder onto the page. Sign in to a free account so the site stays up. You get an https address.
- **GitHub Pages:** create a repository, upload everything in this folder to it, then turn on Pages in the repository settings (deploy from the main branch, root folder).

Keep `index.html`, `manifest.webmanifest`, `sw.js`, `icons/` and `fonts/` together in the same folder.

## 2. Install it on your phone

1. Open the address in Chrome on your Android phone.
2. Tap the menu (three dots), then **Install app** (or **Add to Home screen**, then **Install**).
3. Open Daybook from your home screen or app drawer.

## Your data

- Everything is saved on the phone, in the app. Nothing is sent anywhere.
- It does not sync between devices, and it is separate from the version inside Claude.
- Clearing Chrome's site data for the address erases it. Use **Back up data** at the bottom of the Today tab now and then. It saves a file to your downloads.
- **Restore from backup** loads that file again, on this phone or a new one.

## Updating

Replace the files on your host with new ones. The app picks up the update the next time it is opened with a connection, and applies it the time after that.

## Updating an existing install
Upload the new files over the old ones (Netlify Drop: drag the folder again). Open the app twice to pick up the update. Your data stays on the device.

## Notes
- Weather needs an internet connection and uses Open-Meteo (no account needed). Pick a city from the weather tile in the top right.
- Alarms ring while Daybook is open. Use your phone's clock app for wake-up alarms.
- Colors, weather location, alarms and stopwatch are saved on this device only.

## Spotify (Music tab)
1. Create an app at developer.spotify.com/dashboard (choose Web API).
2. Add your site's address (shown in the Music tab) as a Redirect URI. It must match exactly and use https.
3. Under User Management, add the email you use for Spotify.
4. Paste the Client ID into the Music tab and tap Connect.
Spotify currently requires Premium for apps in development mode, and playback controls need Premium as well.

## Account sync (Google sign-in) — one-time setup
Your data lives in your own free Firebase project, so nobody else sees it.
1. Go to console.firebase.google.com, Add project (turn Analytics off).
2. Build > Authentication > Get started > Sign-in method > Google > Enable.
3. Authentication > Settings > Authorized domains > Add domain: your site's address, for example `your-site.netlify.app` (no https://).
4. Build > Firestore Database > Create database (production mode). Then open the Rules tab, replace the rules with the text below, and Publish:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```
5. Project settings (gear) > Your apps > Web (</>) > register an app. Copy the `firebaseConfig` block.
6. Paste it inside `config.js` as `window.DAYBOOK_FIREBASE = { ... };` and upload the folder. Every device is then ready. Or skip the file and paste the block in the app: cloud icon next to the greeting.
7. On each device, tap the cloud icon > Sign in with Google. The first device uploads what it has. Other devices merge in what they have, then stay in sync.

## Updating without losing data
Data is stored per web address. If you upload the folder to a new address (for example by dropping it on Netlify Drop again), the app starts empty. Update the same site instead: Netlify > your site > Deploys > drag the folder into the deploy box. With account sync on, a new address only needs a sign-in to get everything back.
Installed copies now update themselves: open the app and it refreshes within a few seconds after you deploy.

## Repeats, habit order, playlists
- Repeat a to-do: tap the repeat icon next to the add box before adding, or tap the calendar icon on an existing to-do. It unchecks itself each day, week or month.
- Repeat an event: pick Daily, Weekly or Monthly in the add form. Tap the repeat tag on an event to change it. Deleting a repeating event deletes the whole series.
- Habits: hold a habit card and drag. The home screen follows the order.
- Spotify: tap a playlist to see its songs, + adds a song to the queue, and the Queue tab lets you reorder or remove songs (Apply rebuilds the queue).
