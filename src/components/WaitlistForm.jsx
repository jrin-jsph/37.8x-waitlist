import { useId, useState } from 'react';
import { LOCAL_STORAGE_KEY, WAITLIST_ENDPOINT } from '../config';
import { SITE_COPY } from '../content';
import ActionPill from './ActionPill';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function isPlaceholderEndpoint(url) {
  const trimmed = (url || '').trim();
  return trimmed === '' || trimmed.includes('example.com');
}

function saveToLocalStorage(entry) {
  try {
    const existingRaw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    const existing = existingRaw ? JSON.parse(existingRaw) : [];
    const next = Array.isArray(existing) ? [...existing, entry] : [entry];
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(next));
    return next;
  } catch {
    return [entry];
  }
}

export default function WaitlistForm() {
  const emailId = useId();
  const emailErrorId = useId();

  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  function validateEmail(value) {
    const trimmed = value.trim();
    if (!trimmed) {
      return SITE_COPY.waitlist.validation.emailRequired;
    }
    if (!EMAIL_PATTERN.test(trimmed)) {
      return SITE_COPY.waitlist.validation.emailInvalid;
    }
    return '';
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError('');

    const validationMessage = validateEmail(email);
    if (validationMessage) {
      setEmailError(validationMessage);
      document.getElementById(emailId)?.focus();
      return;
    }

    setEmailError('');
    setIsSubmitting(true);

    const payload = {
      email: email.trim(),
      submittedAt: new Date().toISOString(),
    };

    try {
      if (isPlaceholderEndpoint(WAITLIST_ENDPOINT)) {
        const stored = saveToLocalStorage(payload);
        console.info('[37.8x waitlist] Dev submission saved to localStorage:', payload);
        console.info('[37.8x waitlist] All local submissions:', stored);
      } else {
        const response = await fetch(WAITLIST_ENDPOINT, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }
      }

      setIsSuccess(true);
      setEmail('');
    } catch (error) {
      console.error('[37.8x waitlist] Submission failed:', error);
      setSubmitError(SITE_COPY.waitlist.validation.submitError);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isSuccess) {
    return (
      <div className="waitlist-success" role="status" aria-live="polite">
        <span className="section-label">— confirmed</span>
        <p className="waitlist-success__message">
          {SITE_COPY.waitlist.successMessage}
          <span className="caret-blink" aria-hidden="true" />
        </p>
      </div>
    );
  }

  return (
    <form
      className="waitlist-capsule-form"
      data-loading={isSubmitting}
      onSubmit={handleSubmit}
      noValidate
    >
      <div className={`capsule-box ${emailError ? 'capsule-box--error' : ''}`}>
        <svg
          className="capsule-box__border"
          viewBox="0 0 430 68"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <rect
            x="2.5"
            y="2.5"
            width="425"
            height="63"
            rx="15"
            ry="15"
            className="capsule-box__stroke-base"
          />
          <rect
            x="2.5"
            y="2.5"
            width="425"
            height="63"
            rx="15"
            ry="15"
            className="capsule-box__stroke-dash"
          />
        </svg>

        <span className="capsule-box__at" aria-hidden="true">
          @
        </span>

        <div className="capsule-box__field">
          <label htmlFor={emailId} className="sr-only">
            {SITE_COPY.waitlist.emailLabel}
          </label>
          <input
            id={emailId}
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (emailError) {
                setEmailError(validateEmail(e.target.value));
              }
            }}
            onBlur={() => {
              if (email.trim() !== '') {
                setEmailError(validateEmail(email));
              }
            }}
            placeholder={SITE_COPY.waitlist.emailPlaceholder}
            aria-invalid={Boolean(emailError)}
            aria-describedby={emailError ? emailErrorId : undefined}
            className="capsule-box__input"
          />
        </div>
      </div>

      {emailError && (
        <p id={emailErrorId} className="field-error field-error--center" role="alert">
          {emailError}
        </p>
      )}

      {submitError && (
        <p className="field-error field-error--center" role="alert">
          {submitError}
        </p>
      )}

      <div className="capsule-actions">
        <ActionPill
          type="submit"
          disabled={isSubmitting}
          label={
            isSubmitting
              ? SITE_COPY.waitlist.submittingLabel
              : SITE_COPY.waitlist.submitLabel
          }
        />
      </div>
    </form>
  );
}
