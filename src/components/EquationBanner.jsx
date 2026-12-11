import { useEffect, useRef, useState } from 'react';

const TARGET_DAYS = 365;

export default function EquationBanner() {
  const sectionRef = useRef(null);
  const hasAnimatedRef = useRef(false);
  const [days, setDays] = useState(TARGET_DAYS);
  const [replayCount, setReplayCount] = useState(0);

  function runAnimation() {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setDays(TARGET_DAYS);
      return () => {};
    }

    let rafId = 0;
    const duration = 1600;
    const start = performance.now();

    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 2.4);
      setDays(Math.max(1, Math.round(eased * TARGET_DAYS)));
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    setDays(1);
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasAnimatedRef.current) {
          hasAnimatedRef.current = true;
          setReplayCount((c) => c + 1);
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (replayCount === 0) return;
    return runAnimation();
  }, [replayCount]);

  const multiplier = Math.pow(1.01, days).toFixed(1);

  return (
    <section
      id="equation"
      ref={sectionRef}
      className="section equation-section"
      aria-label="The compounding equation: 1.01 to the 365th power equals 37.8x"
    >
      <div className="container">
        <div className="dd-grid-rule" aria-hidden="true" />

        <div
          className="equation-stage"
          onClick={() => setReplayCount((c) => c + 1)}
          role="button"
          tabIndex={0}
          aria-label="1.01 to the power of 365 equals 37.8x. Activate to replay count-up."
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setReplayCount((c) => c + 1);
            }
          }}
        >
          <span className="section-label equation-label">— the basic equation</span>
          <p className="equation-display">
            <span className="equation-base">1.01</span>
            <sup className="equation-exp">{days}</sup>
            <span className="equation-eq" aria-hidden="true">
              {' '}
              ={' '}
            </span>
            <span className="sr-only">equals </span>
            <span className="equation-result">{multiplier}x</span>
          </p>
        </div>

        <div className="dd-grid-rule" aria-hidden="true" />
      </div>
    </section>
  );
}
