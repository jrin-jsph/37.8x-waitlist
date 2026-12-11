# 37.8x — Waitlist Landing Page & Admin Dashboard

A single-page React + Vite waitlist site for **37.8x**, backed by Firebase Authentication and Cloud Firestore, with a protected `/admin` dashboard to review and export sign-ups.

## Local Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a local environment file from the example template:

   ```bash
   cp .env.example .env
   ```

   Fill in all six `VITE_FIREBASE_*` values from your Firebase project's web app settings.

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open the local URL shown in your terminal (typically `http://localhost:5173`). The admin dashboard is available at `http://localhost:5173/admin`.

### Production Build

```bash
npm run build
npm run preview
```

## Firebase Setup

1. **Create a Firebase project**
   - Open the [Firebase Console](https://console.firebase.google.com/) and create a new project.
   - Register a **Web app** inside Project Settings and copy its `firebaseConfig` values into `.env`.

2. **Enable Cloud Firestore in production mode**
   - Go to **Build → Firestore Database → Create database**.
   - Choose **Start in production mode** and select your preferred region.

3. **Enable Google sign-in**
   - Go to **Build → Authentication → Get started**.
   - Under **Sign-in method**, enable **Google**, set a support email, and save.
   - If you deploy to a custom domain later, add that domain under **Authentication → Settings → Authorized domains**.

4. **Deploy Firestore security rules**
   - Install the Firebase CLI (`npm install -g firebase-tools`) and sign in (`firebase login`).
   - Select your project (`firebase use --add`) and deploy the rules from `firestore.rules`:

     ```bash
     firebase deploy --only firestore:rules
     ```

   The rules allow public visitors to create `waitlist` documents only if the payload matches the strict schema (`email`, `name`, `habit`, `createdAt == request.time`, `source == "website"`, no extra fields), restrict all reads/updates/deletes on `waitlist` to admins, and forbid all client writes to `admins`.

## Adding an Admin

Admin access is controlled by documents in the `admins` Firestore collection rather than passwords in client code:

1. Have the admin sign in once at `/admin` (or create/locate their account under **Build → Authentication → Users** in the Firebase Console).
2. Copy their **User UID** from Firebase Authentication.
3. Open **Build → Firestore Database**, create (or open) the `admins` collection, and add a new document whose **Document ID** is that exact **User UID** (any empty or metadata field such as `role: "admin"` is fine).
4. Do this only in the Firebase Console — clients cannot write to `admins`.

## Customizing the Copy

All landing page text—including the hero headline, focus-blur sentences, waitlist heading, and footer text—lives in [`src/content.js`](src/content.js) inside `SITE_COPY`.

## Project Structure

```text
├── .env.example
├── firebase.json
├── firestore.rules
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
        ├── FocusTextLines.jsx
        ├── ScrollRuler.jsx
        └── WaitlistForm.jsx
```
