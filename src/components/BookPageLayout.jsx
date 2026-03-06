import React, { useEffect, useRef, useState } from 'react';
import ProgressBar from './ProgressBar';
import ConfettiEffect from './ConfettiEffect';
import FloatingXP from './FloatingXP';
import AchievementToast from './AchievementToast';
import HeroPanel from './HeroPanel';
import useScrollReveal from '../utils/useScrollReveal';
import '../styles/bookpage.css';

/**
 * BookPageLayout
 * Wraps every activity page with the physical-book look:
 *   - Colored left strip containing section title + cartoon emoji chars
 *   - Clean white main content area with bold heading
 */
export default function BookPageLayout({
  pageTitle,      // big heading inside white area, e.g. "What is it?"
  pageSubtitle,   // description below heading
  stripTitle,     // section name on the strip, e.g. "Empathize & Define"
  stripColor,     // background (hex, gradient string, etc.)
  topChars   = [],// emoji "characters" shown in top of strip
  bottomChars= [],// emoji "characters" shown in bottom of strip
  stripIcons = [],// small icon row in middle of strip
  step,           // current ProgressBar step (pass undefined to hide)
  celebrate,      // boolean – triggers confetti + XP popup on save
  heroCharacter,  // Marvel/DC character data object (optional)
  children,
}) {
  const prevCelebrate = useRef(false);
  const [confettiOn,  setConfettiOn]  = useState(false);
  const [xpOn,        setXpOn]        = useState(false);
  const [achieveOn,   setAchieveOn]   = useState(false);

  // Scroll-reveal hook — adds panel-pending/panel-revealed classes to child cards
  const containerRef = useScrollReveal();

  useEffect(() => {
    if (celebrate && !prevCelebrate.current) {
      setConfettiOn(true);
      setXpOn(true);
      setAchieveOn(true);
      // Reset flags quickly so next save can re-trigger
      setTimeout(() => { setConfettiOn(false); setXpOn(false); setAchieveOn(false); }, 50);
    }
    prevCelebrate.current = celebrate;
  }, [celebrate]);
  return (
    <div className="book-wrapper">

      {/* ── LEFT DARK STRIP ── */}
      <div className="book-strip" style={{ background: stripColor || '#111112' }}>

        {/* Step number */}
        {step != null && (
          <div className="strip-step-num">{String(step).padStart(2, '0')}</div>
        )}

        {/* Section title */}
        <div className="strip-title-block">
          <span className="strip-title-text">{stripTitle}</span>
        </div>
      </div>

      {/* ── MAIN WHITE AREA ── */}
      <div className="book-main" data-scene={step != null ? step : undefined} ref={containerRef}>
        {step != null && <ProgressBar currentStep={step} />}

        {heroCharacter && <HeroPanel heroCharacter={heroCharacter} />}

        {pageTitle && (
          <div className="book-page-heading">
            <h1 className="book-page-title">{pageTitle}</h1>
            {pageSubtitle && (
              <p className="book-page-subtitle">{pageSubtitle}</p>
            )}
          </div>
        )}

        {children}
      </div>

      {/* ── GAME EFFECTS (rendered outside the strip/main for global overlay) ── */}
      <ConfettiEffect trigger={confettiOn} />
      <FloatingXP     show={xpOn}  points={10} />
      <AchievementToast show={achieveOn} step={step} />
    </div>
  );
}
