import React, { useState } from 'react';
import './heropanel.css';

/**
 * HeroPanel — Cinematic Marvel / DC character banner.
 *
 * heroCharacter props:
 *   name        — "Iron Man"
 *   alias       — "Tony Stark"
 *   universe    — "Marvel" | "DC"
 *   imgSrc      — URL of the character portrait image
 *   powerIcons  — [{src, label}, ...] — Twemoji or any PNG icon URLs
 *   accentColor — CSS hex for glow / rings / name
 *   gradBg      — CSS gradient for panel background
 *   quote       — hero quote (string)
 *   tip         — Design Thinking mission tip (string)
 *   stepWord    — "CHALLENGE", "EMPATHIZE", etc.
 */
export default function HeroPanel({ heroCharacter }) {
  const [expanded, setExpanded] = useState(false);
  const [imgErr,   setImgErr]   = useState(false);

  if (!heroCharacter) return null;

  const {
    name        = 'Hero',
    alias       = '',
    universe    = 'Marvel',
    imgSrc      = '',
    powerIcons  = [],
    accentColor = '#FFD600',
    gradBg      = 'linear-gradient(135deg,#0d0d2b,#1a1a4a)',
    quote       = '',
    tip         = '',
    stepWord    = 'MISSION',
  } = heroCharacter;

  const uniColor = universe === 'Marvel' ? '#ED1D24' : '#0075F4';
  const uniLabel = universe === 'Marvel' ? 'MARVEL' : 'DC COMICS';

  const toggle = () => setExpanded(v => !v);

  return (
    <div
      className={`hp-banner${expanded ? ' hp-banner--expanded' : ''}`}
      style={{ background: gradBg, '--accent': accentColor }}
      onClick={toggle}
      role="button"
      tabIndex={0}
      onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && toggle()}
      aria-expanded={expanded}
      aria-label={`${name} hero panel`}
    >
      {/* ── HUD scanline overlay ── */}
      <div className="hp-scanlines" aria-hidden="true" />

      {/* ── Corner bracket accents ── */}
      <div className="hp-ring hp-ring-tl" style={{ borderColor: accentColor }} />
      <div className="hp-ring hp-ring-tr" style={{ borderColor: accentColor }} />
      <div className="hp-ring hp-ring-bl" style={{ borderColor: accentColor }} />
      <div className="hp-ring hp-ring-br" style={{ borderColor: accentColor }} />

      {/* ── Universe badge (MARVEL red / DC blue pill) ── */}
      <span className="hp-universe-badge" style={{ background: uniColor }}>
        {uniLabel}
      </span>

      {/* ── Step label ── */}
      <span className="hp-step-word" style={{ color: accentColor }}>
        {stepWord}
      </span>

      {/* ════════════════ CHARACTER PORTRAIT ════════════════ */}
      <div className="hp-portrait-wrap">
        {/* Radial glow behind the frame */}
        <div
          className="hp-portrait-glow"
          style={{ background: `radial-gradient(circle, ${accentColor}70 0%, transparent 68%)` }}
        />

        {/* Thin accent lines above/below the portrait */}
        <div className="hp-portrait-line hp-portrait-line--top"    style={{ background: accentColor }} />
        <div className="hp-portrait-line hp-portrait-line--bottom" style={{ background: accentColor }} />

        {/* Glowing frame + image */}
        <div
          className="hp-portrait-frame"
          style={{
            borderColor: accentColor,
            boxShadow: `0 0 24px ${accentColor}66, inset 0 0 12px rgba(0,0,0,0.55)`,
          }}
        >
          {!imgErr && imgSrc ? (
            <img
              className="hp-portrait-img"
              src={imgSrc}
              alt={name}
              loading="eager"
              onError={() => setImgErr(true)}
            />
          ) : (
            /* Fallback: stylised monogram when image unavailable */
            <div className="hp-portrait-fallback" style={{ '--accent': accentColor }}>
              <svg viewBox="0 0 80 100" className="hp-fallback-silhouette" aria-hidden="true">
                <ellipse cx="40" cy="28" rx="18" ry="20" fill="currentColor" opacity="0.35" />
                <path d="M10 100 Q10 60 40 60 Q70 60 70 100Z" fill="currentColor" opacity="0.35" />
              </svg>
              <span className="hp-fallback-mono" style={{ color: accentColor }}>
                {name.split(' ').map(w => w[0]).join('')}
              </span>
            </div>
          )}
        </div>

        {/* Solid accent bar below portrait */}
        <div className="hp-portrait-bar" style={{ background: accentColor }} />
      </div>

      {/* ════════════════ HERO BODY ════════════════ */}
      <div className="hp-body">

        {/* Name + alias */}
        <div className="hp-name-row">
          <span className="hp-name" style={{ color: accentColor }}>{name}</span>
          {alias && <span className="hp-alias">{alias}</span>}
        </div>

        {/* Power icon strip — real PNG icons via Twemoji CDN */}
        {powerIcons.length > 0 && (
          <div className="hp-power-row">
            {powerIcons.map((pwr, i) => (
              <div key={i} className="hp-pwr-item" title={pwr.label}>
                <img
                  className="hp-pwr-icon"
                  src={pwr.src}
                  alt={pwr.label}
                  width="30"
                  height="30"
                  draggable="false"
                />
                <span className="hp-pwr-label">{pwr.label}</span>
              </div>
            ))}
          </div>
        )}

        {/* Quote — always visible */}
        <blockquote className="hp-quote" style={{ borderLeftColor: accentColor }}>
          {quote}
        </blockquote>

        {/* Expandable mission briefing */}
        <div className={`hp-tip${expanded ? ' hp-tip--visible' : ''}`}>
          <span className="hp-tip-target" aria-hidden="true">&#8594;</span>
          <span>{tip}</span>
        </div>

        <span className="hp-toggle-hint">
          {expanded ? '▲ Close mission briefing' : '▼ Open Mission Briefing'}
        </span>
      </div>
    </div>
  );
}
