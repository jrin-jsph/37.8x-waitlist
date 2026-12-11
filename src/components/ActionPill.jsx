export default function ActionPill({
  label,
  href,
  type = 'button',
  disabled = false,
  className = '',
}) {
  const inner = (
    <>
      <span className="pill-btn__text-slot">
        <span className="pill-btn__text pill-btn__text--primary">{label}</span>
        <span className="pill-btn__text pill-btn__text--clone" aria-hidden="true">
          {label}
        </span>
      </span>
      <span className="pill-btn__circle" aria-hidden="true">
        <svg
          className="pill-btn__arrow pill-btn__arrow--primary"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 12h14" />
          <path d="m12 5 7 7-7 7" />
        </svg>
        <svg
          className="pill-btn__arrow pill-btn__arrow--clone"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 12h14" />
          <path d="m12 5 7 7-7 7" />
        </svg>
      </span>
    </>
  );

  if (href) {
    return (
      <a href={href} className={`pill-btn ${className}`.trim()}>
        {inner}
      </a>
    );
  }

  return (
    <button type={type} disabled={disabled} className={`pill-btn ${className}`.trim()}>
      {inner}
    </button>
  );
}
