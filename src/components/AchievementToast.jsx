import React, { useEffect, useRef, useState } from 'react';

const ACHIEVEMENTS = {
  1: { step: '01', title: 'Challenge Accepted!',  badge: 'CHALLENGER' },
  2: { step: '02', title: 'Empathy Expert!',      badge: 'EMPATHIZER' },
  3: { step: '03', title: 'User Detective!',       badge: 'DETECTIVE'  },
  4: { step: '04', title: 'Feelings Wizard!',      badge: 'EMPATH'     },
  5: { step: '05', title: 'Big Thinker!',          badge: 'IDEATOR'    },
  6: { step: '06', title: 'Idea Validator!',       badge: 'VALIDATOR'  },
  7: { step: '07', title: 'Design Hero!',          badge: 'HERO'       },
};

/**
 * AchievementToast
 * Slides in a badge-style achievement notification whenever `show` becomes true.
 */
export default function AchievementToast({ show, step }) {
  const [visible, setVisible]     = useState(false);
  const [animKey, setAnimKey]     = useState(0);
  const prevShow = useRef(false);

  useEffect(() => {
    if (show && !prevShow.current) {
      setAnimKey((k) => k + 1);
      setVisible(true);
      const t = setTimeout(() => setVisible(false), 3500);
      return () => clearTimeout(t);
    }
    prevShow.current = show;
  }, [show]);

  if (!visible) return null;

  const ach = ACHIEVEMENTS[step] || ACHIEVEMENTS[1];

  return (
    <div
      key={animKey}
      style={{
        position: 'fixed',
        top: '80px',
        right: '24px',
        zIndex: 9997,
        pointerEvents: 'none',
        animation: 'toast-slide-in 0.55s cubic-bezier(0.34,1.56,0.64,1) forwards',
        background: 'linear-gradient(135deg, #3D2C8D 0%, #6B46C1 100%)',
        borderRadius: '18px',
        padding: '14px 22px 14px 16px',
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
        boxShadow: '0 8px 32px rgba(61,44,141,0.45), 0 0 0 2px rgba(255,255,255,0.15)',
        minWidth: '240px',
        maxWidth: '320px',
        userSelect: 'none',
      }}
    >
      {/* Badge step number */}
      <div
        style={{
          width: '54px',
          height: '54px',
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.12)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          animation: 'sticker-drop 0.6s 0.2s ease-out both',
          border: '2px solid rgba(255,255,255,0.25)',
          fontFamily: "'Syne', sans-serif",
          fontSize: '1.1rem',
          fontWeight: 800,
          color: '#fff',
          letterSpacing: '0.04em',
        }}
      >
        {ach.step}
      </div>

      {/* Text */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
        <span
          style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: '0.7rem',
            color: '#A5B4FC',
            letterSpacing: '2px',
            fontWeight: 700,
            textTransform: 'uppercase',
          }}
        >
          Achievement Unlocked!
        </span>
        <span
          style={{
            fontFamily: "'Syne', sans-serif",
            fontSize: '1.05rem',
            color: '#fff',
            fontWeight: 700,
          }}
        >
          {ach.title}
        </span>
        <span
          style={{
            display: 'inline-block',
            background: 'rgba(255,215,0,0.22)',
            border: '1px solid rgba(255,215,0,0.55)',
            borderRadius: '6px',
            padding: '1px 8px',
            fontFamily: "'Inter', sans-serif",
            fontSize: '0.65rem',
            color: '#A5B4FC',
            letterSpacing: '1px',
          }}
        >
          {ach.badge}
        </span>
      </div>
    </div>
  );
}
