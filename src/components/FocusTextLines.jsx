import { useState } from 'react';
import { SITE_COPY } from '../content';

function AnimatedLineIcon({ name }) {
  switch (name) {
    case 'book-open':
      return (
        <svg
          className="focus-icon focus-icon--book"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.85"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
          <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
        </svg>
      );
    case 'trending-up':
      return (
        <svg
          className="focus-icon focus-icon--trend"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.85"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline className="focus-icon__path" points="22 7 13.5 15.5 8.5 10.5 2 17" />
          <polyline points="16 7 22 7 22 13" />
        </svg>
      );
    case 'calendar':
      return (
        <svg
          className="focus-icon focus-icon--calendar"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.85"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
          <circle className="focus-icon__dot" cx="12" cy="15.5" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'check-circle':
      return (
        <svg
          className="focus-icon focus-icon--check"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.85"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <path className="focus-icon__tick" d="m9 12 2 2 4-4" />
        </svg>
      );
    default:
      return null;
  }
}

export default function FocusTextLines() {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const isFocusing = hoveredIndex !== null;

  return (
    <section
      id="philosophy"
      className="section section--dashed"
      aria-label="About 37.8x"
    >
      <div className="container">
        <div
          className={`focus-stream ${isFocusing ? 'focus-stream--active' : ''}`}
          onMouseLeave={() => setHoveredIndex(null)}
        >
          {SITE_COPY.focusParagraph.map((part, idx) => {
            const isFocused = hoveredIndex === idx;
            return (
              <span
                key={part.id}
                tabIndex={0}
                className={`focus-phrase ${isFocused ? 'focus-phrase--focused' : ''}`}
                onMouseEnter={() => setHoveredIndex(idx)}
                onFocus={() => setHoveredIndex(idx)}
                onBlur={() => setHoveredIndex(null)}
              >
                <span className="focus-phrase__icon-wrap" aria-hidden="true">
                  <AnimatedLineIcon name={part.icon} />
                </span>
                {part.prefix}
                {part.italic && <em>{part.italic}</em>}
                {part.underline && (
                  <span className="accent-underline">{part.underline}</span>
                )}
                {part.suffix}
                {idx < SITE_COPY.focusParagraph.length - 1 ? ' ' : ''}
              </span>
            );
          })}
        </div>
      </div>
    </section>
  );
}
