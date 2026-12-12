# 37.8x — Waitlist Landing Page & Admin Dashboard

A single-page React + Vite waitlist site for **37.8x**, backed by Cloud Firestore, with a password-protected `/admin` dashboard to review and export sign-ups.

## Local Setup & Running

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the development server:

   ```bash
   npm run dev
   ```

3. Open `http://localhost:5173` in your browser.

### Production Build

```bash
npm run build
npm run preview
```

## Firebase Configuration

1. Open the [Firebase Console](https://console.firebase.google.com/), create a project, enable **Cloud Firestore**, and register a **Web app** in Project Settings.
2. When you open the app for the first time without saved keys, a Firebase setup screen appears.
3. Paste either the raw JSON config object or the `const firebaseConfig = { ... }` snippet from the Firebase Console (containing `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, and `appId`).
4. Click **Save & Initialize Firebase**. The config is saved in `localStorage` and the app reloads immediately.
5. You can replace the keys anytime using **Reset Firebase keys** inside `/admin`.

// Firestore rules: to be provided by the user.

## Admin Panel (`/admin`)

- Open `http://localhost:5173/admin`.
- On first visit, create an admin password (stored locally as a SHA-256 hash—never plain text).
- On subsequent visits, unlock `/admin` with your password. Your session stays active until you click **Log out** or close the browser tab.
- Inside `/admin`, you can search loaded entries, export CSV, load additional pages of 50, copy emails, **Change password**, or **Reset Firebase keys**.

## Project Structure

```text
├── firebase.json
├── index.html
├── package.json
├── vite.config.js
├── public/
│   └── favicon.png
└── src/
    ├── App.jsx
    ├── main.jsx
    ├── styles.css
    ├── content.js
    ├── lib/
    │   └── firebase.js
    ├── pages/
    │   ├── AdminPage.jsx
    │   └── HomePage.jsx
    ├── assets/
    │   └── 37-8x-logo.png
    └── components/
        ├── ActionPill.jsx
        ├── EquationBanner.jsx
        ├── FirebaseSetup.jsx
        ├── FocusTextLines.jsx
        ├── ScrollRuler.jsx
        └── WaitlistForm.jsx
```
