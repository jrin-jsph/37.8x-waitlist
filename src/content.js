export const SITE_COPY = {
  brand: {
    name: '37.8x',
  },
  hero: {
    headlineLead: 'small steps. ',
    headlineAccent: 'compounded.',
    ctaLabel: 'Join the waitlist',
  },
  focusParagraph: [
    {
      id: 'atomic',
      icon: 'book-open',
      prefix: '37.8x is a habit tracker built on the ideas in ',
      italic: 'Atomic Habits',
      suffix: '.',
    },
    {
      id: 'daily',
      icon: 'trending-up',
      prefix: 'Get ',
      underline: '1% better every day',
      suffix: ', and let the math do the rest.',
    },
    {
      id: 'year',
      icon: 'calendar',
      prefix: 'Over a year, tiny daily gains compound to about 37.8 times where you started.',
    },
    {
      id: 'recover',
      icon: 'check-circle',
      prefix: 'Never miss twice. Recover fast, keep going.',
    },
  ],
  waitlist: {
    heading: 'Join the waitlist',
    emailLabel: 'Email',
    emailPlaceholder: 'you@example.com',
    submitLabel: 'Join',
    submittingLabel: 'Joining...',
    successMessage: "You're on the list. We'll be in touch.",
    validation: {
      emailRequired: 'Please enter your email address.',
      emailInvalid: 'Please enter a valid email address (for example, name@domain.com).',
      emailTooLong: 'Email address must be under 254 characters.',
      notConfigured:
        'Waitlist sign-ups are not configured yet. Please add the VITE_FIREBASE_* variables to your .env file.',
      submitError: 'Unable to submit right now. Please try again in a moment.',
    },
  },
  footer: {
    taglineLead: 'Small steps, repeated daily — ',
    taglineHighlight: 'let the math do the rest',
    taglineTail: '.',
    founderLabel: 'Built by',
    founderName: 'Jerrin Joseph',
    founderLinkedIn: 'https://www.linkedin.com/in/jrin-jsph',
    copyright: '© 2026 37.8x',
    disclaimer:
      '37.8x is not affiliated with James Clear or the Atomic Habits book.',
  },
};
