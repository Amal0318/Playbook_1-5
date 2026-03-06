import React, { useEffect, useRef, useState } from 'react';

/**
 * FloatingXP
 * Renders a "+N XP" label that floats up and fades out.
 * Re-triggers each time `show` flips to true.
 */
export default function FloatingXP({ show, points = 10 }) {
  const [animKey, setAnimKey] = useState(0);
  const [visible, setVisible] = useState(false);
  const prevShow = useRef(false);

  useEffect(() => {
    if (show && !prevShow.current) {
      setAnimKey((k) => k + 1);
      setVisible(true);
      const t = setTimeout(() => setVisible(false), 1800);
      return () => clearTimeout(t);
    }
    prevShow.current = show;
  }, [show]);

  if (!visible) return null;

  return (
    <div
      key={animKey}
      style={{
        position: 'fixed',
        bottom: '110px',
        right: '48px',
        zIndex: 9998,
        pointerEvents: 'none',
        animation: 'xp-float 1.8s ease-out forwards',
        fontFamily: "'Syne', sans-serif",
        fontSize: '1.8rem',
        fontWeight: 800,
        color: 'var(--accent, #6C63FF)',
        textShadow: '0 2px 12px rgba(108,99,255,0.45)',
        filter: 'none',
        whiteSpace: 'nowrap',
        userSelect: 'none',
      }}
    >
      +{points} XP
    </div>
  );
}
