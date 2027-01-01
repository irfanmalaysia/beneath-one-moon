# Beneath One Moon

A Ramadan app for two: read the Quran together, grow one garden, leave letters.

## Files
- `index.html` - the app and its design. Wording, dates and reminders are in `CONFIG` near the top of the script.
- `assets/garden.js` - the pixel garden.
- `assets/cloud.js` - sign-in and sync. Design changes do not need this file.
- `firebase-config.js` - your Firebase settings. **Fill this in once and keep your copy when you update the other files.**
- `firestore.rules` - the privacy rules. Publish these in the Firebase console.

While `firebase-config.js` is empty, the app runs as a demo on one phone.

## Set up Firebase
1. Open https://console.firebase.google.com and create a new project (not the kad kahwin one).
2. **Authentication > Sign-in method**: turn on **Google**.
3. **Firestore Database > Create database**: choose **production mode** and a region near Malaysia, such as Singapore (`asia-southeast1`). The region cannot be changed later.
4. **Firestore Database > Rules**: delete what is there, paste everything from `firestore.rules`, press **Publish**.
5. **Project settings > General > Your apps**: add a **Web app**. Copy its values into `firebase-config.js`.

## Put it online
1. Upload this folder to a new GitHub repository with GitHub Desktop.
2. In Netlify: **Add new site > Import an existing project**, choose the repository. No build command. Publish directory: the folder that holds `index.html`.
3. Back in Firebase: **Authentication > Settings > Authorized domains > Add domain**, and add your Netlify address, such as `beneath-one-moon.netlify.app`. Without this, Google sign-in is refused.

## First test, with two phones and two Google accounts
1. Phone A: sign in, start the garden, send the invite.
2. Phone B: open the link, sign in, join.
3. Log a page on A. B should show it within a few seconds.
4. Write a private letter on A. B must not see it.
5. Seal a letter until tomorrow. Neither phone can open it today.
