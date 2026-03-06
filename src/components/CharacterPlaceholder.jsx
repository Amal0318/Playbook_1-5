import React, { useRef, useEffect } from 'react';
import '../styles/characterplaceholder.css';

/**
 * CharacterPlaceholder Component
 *
 * Two variants:
 *   variant="inline"  – original small box (default, for tips/minor uses)
 *   variant="overlay" – large cartoon character that follows the cursor vertically
 *
 * Overlay usage:
 *   <CharacterPlaceholder
 *     variant="overlay"
 *     character="?"
 *     tip="You can do it, hero!"
 *     side="right"          // "right" | "left"
 *     imageSrc="/chars/hero.png"  // optional – swap emoji for real image later
 *   />
 *
 * TODO: Replace `character` emoji with <img src={imageSrc} /> when artwork is ready
 */

/* ── Overlay sub-component (needs its own hooks) ──────────────── */
const OverlayChar = ({ label, character, tip, side, imageSrc }) => {
  const ref = useRef(null);

  useEffect(() => {
    const NAVBAR_H = 72;   // height of fixed navbar in px
    const CHAR_H   = 215;  // bubble + emoji + badge ≈ 215px

    const setTop = (px) => {
      if (!ref.current) return;
      ref.current.style.top = `${px}px`;
    };

    const getMaxTop = () => window.innerHeight - CHAR_H;

    // --- Mouse: center character around cursor Y ---
    const handleMouseMove = (e) => {
      const maxTop = getMaxTop();
      const desired = e.clientY - CHAR_H / 2;
      setTop(Math.min(Math.max(desired, NAVBAR_H), maxTop));
    };

    // --- Scroll: map page scroll % → character travel range ---
    const handleScroll = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll <= 0) return;                        // page doesn't scroll
      const pct     = window.scrollY / maxScroll;       // 0 (top) → 1 (bottom)
      const maxTop  = getMaxTop();
      const range   = maxTop - NAVBAR_H;
      setTop(NAVBAR_H + pct * range);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('scroll',    handleScroll,    { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll',    handleScroll);
    };
  }, []);

  return (
    <div ref={ref} className={`char-overlay char-overlay--${side}`}>
      {tip && (
        <div className={`char-bubble char-bubble--${side}`}>
          <span>{tip}</span>
          <div className={`char-bubble-tail char-bubble-tail--${side}`} />
        </div>
      )}
      <div className="char-figure">
        {imageSrc ? (
          <img src={imageSrc} alt={label} className="char-img" />
        ) : (
          <span className="char-emoji" role="img" aria-label={label}>
            {character}
          </span>
        )}
        {!imageSrc && (
          <span className="char-coming-soon" title={label}>+</span>
        )}
      </div>
    </div>
  );
};

/* ── Main component ───────────────────────────────────────────── */
const CharacterPlaceholder = ({
  variant = 'inline',
  label   = 'Add character image here later',
  size    = 'medium',
  character = '?',
  tip     = null,
  side    = 'right',
  imageSrc = null,
}) => {

  /* ── OVERLAY variant ───────────────────────────────────────── */
  if (variant === 'overlay') {
    return (
      <OverlayChar
        label={label}
        character={character}
        tip={tip}
        side={side}
        imageSrc={imageSrc}
      />
    );
  }

  /* ── INLINE variant (original behaviour) ───────────────────── */
  const sizes = {
    small:  { width: '80px',  height: '80px',  fontSize: '2rem' },
    medium: { width: '120px', height: '120px', fontSize: '3rem' },
    large:  { width: '160px', height: '160px', fontSize: '4rem' },
  };
  const s = sizes[size] || sizes.medium;

  return (
    <div
      className="character-placeholder"
      style={{ width: s.width, height: s.height }}
    >
      <div className="placeholder-content">
        <span className="placeholder-emoji" style={{ fontSize: s.fontSize }}>
          {imageSrc ? (
            <img src={imageSrc} alt={label} className="character-image" />
          ) : character}
        </span>
        <span className="placeholder-label">{label}</span>
      </div>
    </div>
  );
};

export default CharacterPlaceholder;
