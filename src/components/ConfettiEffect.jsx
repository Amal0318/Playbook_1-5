import React, { useEffect, useRef, useState } from 'react';

const COLORS = [
  '#FF6F91', '#FF9A3C', '#FFD966', '#52C96A',
  '#74C7EC', '#B39DDB', '#F48FB1', '#4DD0B8',
  '#FF5757', '#FFBD59', '#7ED321', '#50E3C2',
];
const SHAPES = ['square', 'circle', 'rect'];

/**
 * ConfettiEffect
 * Renders a burst of confetti pieces as CSS-animated divs.
 * Re-mounts (via key) to re-trigger on each new celebration.
 */
export default function ConfettiEffect({ trigger }) {
  const [pieces, setPieces] = useState([]);
  const prevTrigger = useRef(false);

  useEffect(() => {
    if (!trigger || prevTrigger.current === trigger) return;
    prevTrigger.current = trigger;

    const newPieces = Array.from({ length: 60 }, (_, i) => ({
      id: i,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      left: Math.random() * 100,         // %
      delay: Math.random() * 0.9,        // s
      duration: 1.6 + Math.random() * 1.4, // s
      size: 7 + Math.floor(Math.random() * 11), // px
      shape: SHAPES[Math.floor(Math.random() * SHAPES.length)],
      rotation: Math.random() * 360,
      driftAmp: (Math.random() - 0.5) * 50,
    }));
    setPieces(newPieces);

    const t = setTimeout(() => setPieces([]), 4000);
    return () => clearTimeout(t);
  }, [trigger]);

  if (!pieces.length) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 9999,
        overflow: 'hidden',
      }}
    >
      {pieces.map((p) => {
        const isRect   = p.shape === 'rect';
        const isCircle = p.shape === 'circle';
        return (
          <div
            key={p.id}
            style={{
              position: 'absolute',
              top: '-24px',
              left: `${p.left}vw`,
              width:  isRect   ? p.size * 2 : p.size,
              height: isRect   ? p.size / 2 : p.size,
              background: p.color,
              borderRadius: isCircle ? '50%' : '2px',
              transform: `rotate(${p.rotation}deg)`,
              animation: `confetti-fall ${p.duration}s ${p.delay}s linear forwards,
                          confetti-drift ${p.duration * 0.7}s ${p.delay}s ease-in-out infinite`,
              opacity: 0.92,
            }}
          />
        );
      })}
    </div>
  );
}
