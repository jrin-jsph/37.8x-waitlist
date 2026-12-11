import { useEffect, useRef, useState } from 'react';

const INTERVALS = 5;
const SUB_TICKS = 6;
const TOTAL_TICKS = INTERVALS * (SUB_TICKS + 1) + 1;

export default function ScrollRuler() {
  const trackRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    function updateScroll() {
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      if (maxScroll <= 0) {
        setProgress(0);
        return;
      }
      const ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      setProgress(ratio);
    }

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll);
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  function scrollToClientY(clientY, smooth) {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({
      top: ratio * maxScroll,
      behavior: smooth ? 'smooth' : 'auto',
    });
  }

  function handlePointerDown(event) {
    setIsDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
    scrollToClientY(event.clientY, false);
  }

  function handlePointerMove(event) {
    if (!isDragging) return;
    scrollToClientY(event.clientY, false);
  }

  function handlePointerUp(event) {
    if (!isDragging) return;
    setIsDragging(false);
    event.currentTarget.releasePointerCapture(event.pointerId);
  }

  const ticks = Array.from({ length: TOTAL_TICKS }, (_, index) => {
    const isMajor = index % (SUB_TICKS + 1) === 0;
    const tickPos = index / (TOTAL_TICKS - 1);
    const distance = Math.abs(tickPos - progress);
    const isNear = distance < 0.045;
    return { index, isMajor, isNear };
  });

  return (
    <aside className="scroll-ruler" aria-label="Scroll progress gauge">
      <div
        ref={trackRef}
        className="scroll-ruler__track"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        role="slider"
        aria-label="Page scroll position"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        tabIndex={0}
        onKeyDown={(e) => {
          const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
          if (e.key === 'ArrowDown' || e.key === 'PageDown') {
            e.preventDefault();
            window.scrollTo({
              top: Math.min(maxScroll, window.scrollY + 180),
              behavior: 'smooth',
            });
          } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
            e.preventDefault();
            window.scrollTo({
              top: Math.max(0, window.scrollY - 180),
              behavior: 'smooth',
            });
          }
        }}
      >
        <div
          className="scroll-ruler__indicator"
          style={{ top: `${(progress * 100).toFixed(3)}%` }}
          aria-hidden="true"
        >
          <span className="scroll-ruler__triangle" />
          <span className="scroll-ruler__needle" />
        </div>

        <div className="scroll-ruler__ticks" aria-hidden="true">
          {ticks.map((tick) => (
            <span
              key={tick.index}
              className={`scroll-ruler__tick ${
                tick.isMajor ? 'scroll-ruler__tick--major' : 'scroll-ruler__tick--minor'
              } ${tick.isNear ? 'scroll-ruler__tick--near' : ''}`}
            />
          ))}
        </div>
      </div>
    </aside>
  );
}
