import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import './SlidingDoor.css';

/** Colour for each route — matches the strip colour of that page */
const PAGE_COLORS = {
  '/challenge':       '#C0392B',
  '/empathize':       '#E53935',
  '/find-user':       '#B7791F',
  '/feelings':        '#97266D',
  '/ideate':          '#276749',
  '/validate':        '#1A365D',
  '/best-idea':       '#553C9A',
  '/dashboard':       '#FF6F91',
  '/':                '#FF6F91',
  '/student-login':   '#3D2C8D',
  '/complete':        '#276749',
};

/** Short label shown in the centre while doors are closed */
const PAGE_EMOJIS = {
  '/challenge':     'CH',
  '/empathize':     'EM',
  '/find-user':     'FU',
  '/feelings':      'FL',
  '/ideate':        'ID',
  '/validate':      'VA',
  '/best-idea':     'BI',
  '/dashboard':     'DT',
  '/complete':      'CP',
};

// How long each phase lasts (ms)
const CLOSE_DUR = 320;   // panels slide together
const HOLD_DUR  = 180;   // briefly held shut
const OPEN_DUR  = 420;   // panels slide apart

export default function SlidingDoor() {
  const location = useLocation();
  const [phase, setPhase] = useState('idle');   // 'idle'|'close'|'hold'|'open'
  const [color, setColor] = useState('#FF6F91');
  const [emoji, setEmoji] = useState('DT');
  const prevPath = useRef(null);

  useEffect(() => {
    const path = location.pathname;
    // Skip the very first render
    if (prevPath.current === null) { prevPath.current = path; return; }
    if (path === prevPath.current) return;
    prevPath.current = path;

    const c = PAGE_COLORS[path] || '#6B46C1';
    const e = PAGE_EMOJIS[path] || 'DT';
    setColor(c);
    setEmoji(e);

    setPhase('close');

    const t1 = setTimeout(() => setPhase('hold'), CLOSE_DUR);
    const t2 = setTimeout(() => setPhase('open'), CLOSE_DUR + HOLD_DUR);
    const t3 = setTimeout(() => setPhase('idle'), CLOSE_DUR + HOLD_DUR + OPEN_DUR);

    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [location.pathname]);

  if (phase === 'idle') return null;

  const showEmoji = phase === 'hold' || phase === 'open';

  return (
    <div className="sd-overlay" aria-hidden="true">
      {/* Left panel */}
      <div
        className={`sd-panel sd-panel-left sd-${phase}`}
        style={{
          background: `linear-gradient(180deg, ${color}ee 0%, ${color} 100%)`,
          transitionDuration: phase === 'close' ? `${CLOSE_DUR}ms` : `${OPEN_DUR}ms`,
        }}
      >
        <div className="sd-panel-stripe" />
        <div className="sd-panel-stripe" />
        <div className="sd-panel-stripe" />
      </div>

      {/* Right panel */}
      <div
        className={`sd-panel sd-panel-right sd-${phase}`}
        style={{
          background: `linear-gradient(180deg, ${color}ee 0%, ${color} 100%)`,
          transitionDuration: phase === 'close' ? `${CLOSE_DUR}ms` : `${OPEN_DUR}ms`,
        }}
      >
        <div className="sd-panel-stripe" />
        <div className="sd-panel-stripe" />
        <div className="sd-panel-stripe" />
      </div>

      {/* Central reveal emoji shown while doors are shut */}
      {showEmoji && (
        <div className="sd-center-stamp" style={{ borderColor: color }}>
          <span>{emoji}</span>
        </div>
      )}
    </div>
  );
}
