import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useId, useState } from 'react';
import { SITE_COPY } from '../content';
import { db, isFirebaseConfigured } from '../lib/firebase';
import ActionPill from './ActionPill';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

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
    if (trimmed.length >= 254) {
      return SITE_COPY.waitlist.validation.emailTooLong;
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

    if (!isFirebaseConfigured || !db) {
      console.error('[37.8x waitlist] Firebase is not configured.');
      setSubmitError(SITE_COPY.waitlist.validation.notConfigured);
      return;
    }

    setEmailError('');
    setIsSubmitting(true);

    const normalizedEmail = email.trim().toLowerCase();

    try {
      await setDoc(
        doc(db, 'waitlist', normalizedEmail),
        {
          email: normalizedEmail,
          name: '',
          habit: '',
          createdAt: serverTimestamp(),
          source: 'website',
        },
        { merge: true }
      );

      setIsSuccess(true);
      setEmail('');
    } catch (error) {
      console.error('[37.8x waitlist] Firestore write failed:', error);
      setSubmitError(SITE_COPY.waitlist.validation.submitError);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isSuccess) {
    return (
      <div className="waitlist-success" role="status" aria-live="polite">
        <div className="waitlist-success__badge" aria-hidden="true">
          <span className="waitlist-success__ring" />
          <svg
            className="waitlist-success__check"
            viewBox="0 0 24 24"
            width="22"
            height="22"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path className="waitlist-success__check-path" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <p className="waitlist-success__message">
          <span className="waitlist-success__accent">
            {SITE_COPY.waitlist.successMessage}
          </span>
          <span className="caret-blink" aria-hidden="true" />
        </p>
        <span className="waitlist-success__bar" aria-hidden="true" />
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
            maxLength={253}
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
