import React, { useState, useEffect, useRef } from 'react';
import HeroCanvas  from '../components/HeroCanvas';
import HeroCard    from '../components/HeroCard';
import ProgressBar from '../components/ProgressBar';
import { getDialogue } from '../data/dialogues';
import '../styles/dashboard.css';

/**
 * Dashboard — Cinematic "book opening" entry to the Design Thinking Playbook.
 *
 * Phase flow:
 *   'cover'   → Closed book sits centre over particle canvas
 *   'opening' → Cover swings open (CSS 3-D rotateY), triggered by click
 *   'open'    → Hero cards animate in staggered from the binding side
 */

const STEPS = [
  { id: 1, title: 'Start Challenge',  description: 'What big problem will you solve?', to: '/challenge' },
  { id: 2, title: 'Empathize',        description: 'Understand the problem deeply',    to: '/empathize' },
  { id: 3, title: 'Find Your User',   description: 'Who needs your help?',             to: '/find-user' },
  { id: 4, title: 'Feelings',         description: 'How does your user feel?',         to: '/feelings'  },
  { id: 5, title: 'Brainstorm Ideas', description: 'Think of amazing solutions!',      to: '/ideate'    },
  { id: 6, title: 'Validate Ideas',   description: 'Which ideas are the best?',        to: '/validate'  },
  { id: 7, title: 'My Best Idea',     description: 'Your winning solution!',           to: '/best-idea' },
];

export default function Dashboard({ studentData, currentStep = 1 }) {
  const alreadyOpened = typeof sessionStorage !== 'undefined'
    && sessionStorage.getItem('dt_book_opened') === '1';

  const [phase,     setPhase]     = useState(alreadyOpened ? 'open' : 'cover');
  const [showCards, setShowCards] = useState(alreadyOpened);

  const completedSteps = Math.max(0, currentStep - 1);
  const totalXP        = completedSteps * 15;
  const maxXP          = 7 * 15;
  const xpPct          = Math.round((totalXP / maxXP) * 100);
  const level          = completedSteps <= 2 ? 'Rookie' : completedSteps <= 4 ? 'Explorer' : 'Hero';
  const name           = studentData?.name || 'Hero';

  const handleOpenBook = () => {
    if (phase !== 'cover') return;
    setPhase('opening');
    setTimeout(() => {
      setPhase('open');
      setShowCards(true);
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.setItem('dt_book_opened', '1');
      }
    }, 950);
  };

  return (
    <div className={`db-root db-phase-${phase}`}>

      {/* Particle energy field background */}
      <div className="db-canvas-wrap">
        <HeroCanvas particleCount={90} />
      </div>

      {/* ── TOP BAR ── */}
      <header className="db-topbar">
        <div className="db-topbar-brand">
          <span className="db-topbar-logo">DT</span>
          <span className="db-topbar-title">Design Thinking Heroes</span>
        </div>
        <div className="db-stats-row">
          <div className="db-stat">
            <span className="db-stat-icon db-stat-icon--xp">XP</span>
            <div className="db-stat-body">
              <span className="db-stat-label">Experience</span>
              <span className="db-stat-val">{totalXP}/{maxXP}</span>
              <div className="db-xp-track"><div className="db-xp-fill" style={{ width: `${xpPct}%` }} /></div>
            </div>
          </div>
          <div className="db-stat">
            <span className="db-stat-icon db-stat-icon--lv">LV</span>
            <div className="db-stat-body">
              <span className="db-stat-label">Level</span>
              <span className="db-stat-val">{level}</span>
            </div>
          </div>
          <div className="db-stat">
            <span className="db-stat-icon db-stat-icon--map">ST</span>
            <div className="db-stat-body">
              <span className="db-stat-label">Steps</span>
              <span className="db-stat-val">{completedSteps}/7</span>
            </div>
          </div>
          <div className="db-stat db-stat-stars">
            <span className="db-stat-icon db-stat-icon--star">PG</span>
            <div className="db-stat-body">
              <span className="db-stat-label">Progress</span>
              <span className="db-stat-val">
                {Array.from({ length: 7 }, (_, i) => (
                  <span key={i} className={i < completedSteps ? 'db-star-on' : 'db-star-off'}>+</span>
                ))}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* ── MAIN ── */}
      <main className="db-main">

        {/* Closed / opening book */}
        {phase !== 'open' && (
          <div className="db-book-scene">
            <div className="db-book-halo" />

            <div
              className={`db-cover${phase === 'opening' ? ' db-cover--open' : ''}`}
              onClick={handleOpenBook}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleOpenBook()}
              tabIndex={0}
              role="button"
              aria-label="Open your Design Thinking Playbook"
            >
              <div className="db-cover-front">
                <div className="db-cover-spine" />
                <div className="db-cover-emblem">
                  <svg viewBox="0 0 48 48" fill="none" className="db-cover-emblem-svg">
                    <polygon points="24,4 44,40 4,40" stroke="currentColor" strokeWidth="2.5" fill="none"/>
                    <line x1="24" y1="16" x2="24" y2="28" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
                    <circle cx="24" cy="33" r="2" fill="currentColor"/>
                  </svg>
                </div>
                <h1 className="db-cover-title">Design<br/>Thinking<br/>Heroes</h1>
                <p className="db-cover-name">{name}'s <span>Playbook</span></p>
                <div className="db-cover-cta">
                  <span className="db-cover-cta-dot" />
                  <span>Tap to Begin</span>
                  <span className="db-cover-cta-dot" />
                </div>
                <div className="db-cover-dots" aria-hidden="true" />
              </div>
              <div className="db-cover-back">
                <span className="db-cover-back-text">Loading mission...</span>
              </div>
            </div>

            {/* Page stack depth illusion */}
            <div className="db-page-stack" aria-hidden="true">
              <div className="db-page db-page-1" />
              <div className="db-page db-page-2" />
              <div className="db-page db-page-3" />
            </div>
          </div>
        )}

        {/* Open: hero cards */}
        {showCards && (
          <div className="db-heroes-wrap">
            <div className="db-heroes-header">
              <span className="db-heroes-header-tag">MISSION BRIEFING</span>
              <h2 className="db-heroes-headline">
                Choose Your Step, <span>{name}</span>
              </h2>
              <p className="db-heroes-sub">Complete all 7 steps to become a Design Thinking Hero</p>
            </div>

            <div className="db-progress-strip">
              <ProgressBar currentStep={currentStep} />
            </div>

            <div className="db-cards-grid">
              {STEPS.map((step) => (
                <HeroCard
                  key={step.id}
                  stepNumber={step.id}
                  title={step.title}
                  description={step.description}
                  to={step.to}
                  unlocked={step.id <= currentStep}
                  animDelay={(step.id - 1) * 90}
                />
              ))}
            </div>

            <div className="db-tip">
              <span className="db-tip-icon">&#8594;</span>
              <span><strong>Pro Tip:</strong> Complete each step in order — every mission builds on the last!</span>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
