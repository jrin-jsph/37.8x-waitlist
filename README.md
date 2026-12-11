# 37.8x — Waitlist Landing Page

A single-page React + Vite waitlist site for **37.8x**, a habit tracker inspired by the compounding math and systems thinking in *Atomic Habits*.

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Setup & Local Development

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the development server:

   ```bash
   npm run dev
   ```

3. Open the local URL shown in your terminal (typically `http://localhost:5173`).

### Production Build

```bash
npm run build
npm run preview
```

## Configuring `WAITLIST_ENDPOINT`

The waitlist endpoint is defined in [`src/config.js`](src/config.js):

```js
export const WAITLIST_ENDPOINT = 'https://example.com/api/waitlist';
```

### Development behavior (no backend yet)

While `WAITLIST_ENDPOINT` is set to the placeholder (`https://example.com/api/waitlist`) or an empty string (`''`), submitting the waitlist form:

1. Validates the email address.
2. Stores the submission JSON (`email`, `name`, `habit`, `submittedAt`) in `localStorage` under the key `37.8x_waitlist_signups`.
3. Logs the submission to the browser developer console.
4. Displays the confirmation state (`"You're on the list. We'll be in touch."`).

### Connecting a real backend

Replace `WAITLIST_ENDPOINT` in [`src/config.js`](src/config.js) with your real POST endpoint URL:

```js
export const WAITLIST_ENDPOINT = 'https://api.yourdomain.com/waitlist';
```

When set to a non-placeholder URL, the form sends a `POST` request with `Content-Type: application/json` and a JSON body:

```json
{
  "email": "you@example.com",
  "name": "Alex Rivera",
  "habit": "Reading 10 pages before bed",
  "submittedAt": "2026-12-11T16:20:00.000Z"
}
```

Any `2xx` HTTP response triggers the success state; non-`2xx` responses or network failures display an accessible error message so the user can retry.

## Customizing the Copy

All page text—including the hero headline and description, form labels, validation errors, and footer text—lives in [`src/content.js`](src/content.js) inside `SITE_COPY`.

Update any string in `src/content.js` and save; Vite hot-reloads the changes immediately.

## Project Structure

```text
├── index.html
├── package.json
├── vite.config.js
├── public/
│   └── favicon.png
└── src/
    ├── App.jsx
    ├── config.js
    ├── content.js
    ├── main.jsx
    ├── styles.css
    ├── assets/
    │   └── 37-8x-logo.png
    └── components/
        ├── ActionPill.jsx
        ├── EquationBanner.jsx
        ├── FocusTextLines.jsx
        ├── ScrollRuler.jsx
        └── WaitlistForm.jsx
```
