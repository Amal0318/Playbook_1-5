import React, { useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import './herocard.css';

/**
 * HeroCard — Cinematic 3-D tilt card for each Design Thinking step.
 *
 * Original superhero characters inspired by archetypal hero aesthetics:
 *   Step 1  DYNAMO      — red/gold tech inventor   (challenge)
 *   Step 2  ARACHNID    — red/blue web-crawler      (empathize)
 *   Step 3  SENTINEL    — blue/red patriot shield   (find user)
 *   Step 4  PSYKE       — purple/pink empath        (feelings)
 *   Step 5  JOLT        — gold/white thunder god    (ideate)
 *   Step 6  VANTA       — silver/violet guardian    (validate)
 *   Step 7  TITAN       — green/purple powerhouse   (best idea)
 *
 * Features:
 *  • Mouse-driven perspective tilt (rotateX / rotateY)
 *  • Glowing energy border that follows card accent colour
 *  • Holographic shimmer sweep on hover
 *  • "LOCKED" state for future steps
 */

const HEROES = {
  1: {
    name: 'Dynamo',
    role: 'Inventor Hero',
    desc: 'Finds the problem worth solving',
    bgGrad:  'linear-gradient(145deg, #1a0500 0%, #3d1000 50%, #1a0500 100%)',
    accent:  '#FF3A00',
    glow:    '#FF8C00',
    ring:    'conic-gradient(from 0deg, #FF3A00, #FF8C00, #FFD700, #FF3A00)',
    badge:   'rgb(255,58,0)',
  },
  2: {
    name: 'Arachnid',
    role: 'Web Seeker',
    desc: 'Senses what others miss',
    bgGrad:  'linear-gradient(145deg, #090014 0%, #1a0030 50%, #090014 100%)',
    accent:  '#CC1117',
    glow:    '#3D5AFE',
    ring:    'conic-gradient(from 0deg, #CC1117, #3D5AFE, #FF4444, #3D5AFE, #CC1117)',
    badge:   'rgb(61,90,254)',
  },
  3: {
    name: 'Sentinel',
    role: 'Shield Protector',
    desc: 'Finds who needs your help',
    bgGrad:  'linear-gradient(145deg, #00081a 0%, #001845 50%, #00081a 100%)',
    accent:  '#1565C0',
    glow:    '#FF1744',
    ring:    'conic-gradient(from 0deg, #1565C0, #FFFFFF, #FF1744, #FFFFFF, #1565C0)',
    badge:   'rgb(21,101,192)',
  },
  4: {
    name: 'Psyke',
    role: 'Empath Champion',
    desc: 'Reads every emotion',
    bgGrad:  'linear-gradient(145deg, #12001f 0%, #2d0044 50%, #12001f 100%)',
    accent:  '#CE93D8',
    glow:    '#FF4081',
    ring:    'conic-gradient(from 0deg, #CE93D8, #FF4081, #7B1FA2, #FF4081, #CE93D8)',
    badge:   'rgb(123,31,162)',
  },
  5: {
    name: 'Jolt',
    role: 'Thunder Thinker',
    desc: 'Ideas strike like lightning',
    bgGrad:  'linear-gradient(145deg, #0d0d00 0%, #1a1500 50%, #0d0d00 100%)',
    accent:  '#FFD600',
    glow:    '#00E5FF',
    ring:    'conic-gradient(from 0deg, #FFD600, #FFFFFF, #00E5FF, #FFFFFF, #FFD600)',
    badge:   'rgb(255,214,0)',
  },
  6: {
    name: 'Vanta',
    role: 'Shadow Guardian',
    desc: 'Tests every idea with precision',
    bgGrad:  'linear-gradient(145deg, #080010 0%, #1a0035 50%, #080010 100%)',
    accent:  '#B388FF',
    glow:    '#7C4DFF',
    ring:    'conic-gradient(from 0deg, #B388FF, #7C4DFF, #E8D5B7, #7C4DFF, #B388FF)',
    badge:   'rgb(124,77,255)',
  },
  7: {
    name: 'Titan',
    role: 'Idea Powerhouse',
    desc: 'Smashes every problem',
    bgGrad:  'linear-gradient(145deg, #001200 0%, #002800 50%, #001200 100%)',
    accent:  '#00E676',
    glow:    '#69F0AE',
    ring:    'conic-gradient(from 0deg, #00E676, #69F0AE, #1DE9B6, #69F0AE, #00E676)',
    badge:   'rgb(0,230,118)',
  },
};

const MAX_TILT = 20; // degrees

export default function HeroCard({ stepNumber, title, description, to, unlocked = true, animDelay = 0 }) {
  const navigate = useNavigate();
  const cardRef  = useRef(null);
  const rafRef   = useRef(null);
  const [tilt, setTilt]   = useState({ x: 0, y: 0 });
  const [shine, setShine] = useState({ x: 50, y: 50 });
  const [hovered, setHovered] = useState(false);

  const hero = HEROES[stepNumber] || HEROES[1];

  const handleMouseMove = useCallback((e) => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const rect = cardRef.current?.getBoundingClientRect();
      if (!rect) return;
      const cx = rect.left + rect.width  / 2;
      const cy = rect.top  + rect.height / 2;
      const rx = -((e.clientY - cy) / (rect.height / 2)) * MAX_TILT;
      const ry =  ((e.clientX - cx) / (rect.width  / 2)) * MAX_TILT;
      const sx = ((e.clientX - rect.left) / rect.width)  * 100;
      const sy = ((e.clientY - rect.top)  / rect.height) * 100;
      setTilt({ x: rx, y: ry });
      setShine({ x: sx, y: sy });
    });
  }, []);

  const handleMouseLeave = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setTilt({ x: 0, y: 0 });
    setShine({ x: 50, y: 50 });
    setHovered(false);
  }, []);

  const handleClick = () => {
    if (!unlocked) return;
    navigate(to);
  };

  return (
    <div
      className={`hc-scene${hovered ? ' hc-scene--hovered' : ''}`}
      style={{ animationDelay: `${animDelay}ms` }}
    >
      <div
        ref={cardRef}
        className={`hc-card${unlocked ? '' : ' hc-card--locked'}`}
        style={{
          transform: `perspective(900px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          background: hero.bgGrad,
        }}
        onMouseMove={unlocked ? handleMouseMove : undefined}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
        role="button"
        tabIndex={unlocked ? 0 : -1}
        onKeyDown={(e) => e.key === 'Enter' && handleClick()}
        aria-label={`Step ${stepNumber}: ${title}`}
      >
        {/* Energy ring border */}
        <div className="hc-ring" style={{ background: hero.ring }} />

        {/* Holographic shimmer */}
        {hovered && (
          <div
            className="hc-shine"
            style={{
              background: `radial-gradient(circle at ${shine.x}% ${shine.y}%,
                rgba(255,255,255,0.18) 0%, transparent 65%)`,
            }}
          />
        )}

        {/* Step badge */}
        <div className="hc-badge" style={{ background: hero.badge, boxShadow: `0 0 14px ${hero.badge}` }}>
          {stepNumber}
        </div>

        {/* Hero identity */}
        <div className="hc-hero-blob" style={{ '--hero-glow': hero.glow }}>
          <div className="hc-hero-glow" style={{ background: `radial-gradient(circle, ${hero.glow}44 0%, transparent 70%)` }} />
          <div className="hc-hero-initial" style={{ color: hero.accent }}>{hero.name.charAt(0)}</div>
        </div>

        <div className="hc-hero-name" style={{ color: hero.accent }}>{hero.name}</div>
        <div className="hc-hero-role">{hero.role}</div>

        {/* Divider */}
        <div className="hc-divider" style={{ background: `linear-gradient(90deg, transparent, ${hero.accent}, transparent)` }} />

        {/* Step info */}
        <div className="hc-step-title">{title}</div>
        <div className="hc-step-desc">{description}</div>

        {/* CTA */}
        {unlocked ? (
          <div className="hc-cta" style={{ color: hero.accent, borderColor: hero.accent }}>
            Begin Mission →
          </div>
        ) : (
          <div className="hc-locked-overlay">
            <span className="hc-lock-icon">LOCKED</span>
            <span className="hc-lock-text">Complete previous step</span>
          </div>
        )}
      </div>
    </div>
  );
}
