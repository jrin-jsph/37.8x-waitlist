import { useId, useState } from 'react';
import logoLight from '../assets/37-8x-logo.png';
import {
  firebaseInitError,
  parseFirebaseConfigInput,
  saveFirebaseConfig,
} from '../lib/firebase';

const PLACEHOLDER_SNIPPET = `const firebaseConfig = {
  apiKey: "...",
  authDomain: "...",
  projectId: "...",
  storageBucket: "...",
  messagingSenderId: "...",
  appId: "..."
};`;

export default function FirebaseSetup() {
  const inputId = useId();
  const errorId = useId();

  const [rawInput, setRawInput] = useState('');
  const [error, setError] = useState(firebaseInitError || '');

  function handleSubmit(event) {
    event.preventDefault();
    const { config, error: parseError } = parseFirebaseConfigInput(rawInput);
    if (parseError || !config) {
      setError(parseError || 'Invalid Firebase configuration.');
      document.getElementById(inputId)?.focus();
      return;
    }

    setError('');
    saveFirebaseConfig(config);
    window.location.reload();
  }

  return (
    <div className="page setup-page">
      <header className="top-chrome">
        <nav className="top-nav" aria-label="Setup navigation">
          <div className="top-nav__inner">
            <span className="top-nav__brand">
              <img
                src={logoLight}
                alt="37.8x"
                className="top-nav__logo"
                width="741"
                height="243"
              />
            </span>
          </div>
        </nav>
      </header>

      <main className="admin-main">
        <div className="admin-container">
          <section className="admin-card setup-card" aria-labelledby="setup-heading">
            <span className="section-label">— firebase setup</span>
            <h1 id="setup-heading" className="admin-card__title">
              Connect your Firebase project
            </h1>
            <p className="admin-card__body">
              Paste your Firebase web app config below — either a raw JSON object or
              the <code>const firebaseConfig = &#123;...&#125;</code> snippet from the
              Firebase Console. Required keys: <code>apiKey</code>,{' '}
              <code>authDomain</code>, <code>projectId</code>,{' '}
              <code>storageBucket</code>, <code>messagingSenderId</code>, and{' '}
              <code>appId</code>.
            </p>

            <form className="setup-form" onSubmit={handleSubmit} noValidate>
              <label htmlFor={inputId} className="sr-only">
                Firebase configuration snippet or JSON
              </label>
              <textarea
                id={inputId}
                rows={9}
                value={rawInput}
                onChange={(e) => {
                  setRawInput(e.target.value);
                  if (error) setError('');
                }}
                placeholder={PLACEHOLDER_SNIPPET}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? errorId : undefined}
                className="setup-textarea"
                spellCheck={false}
              />

              {error && (
                <p id={errorId} className="admin-alert admin-alert--error" role="alert">
                  {error}
                </p>
              )}

              <div className="admin-card__actions">
                <button type="submit" className="admin-btn admin-btn--primary">
                  Save &amp; Initialize Firebase
                </button>
              </div>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
}
