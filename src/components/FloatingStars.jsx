import React from 'react';
import '../styles/floatingstars.css';

const STARS = [
  { cls: 'fs-1' },
  { cls: 'fs-2' },
  { cls: 'fs-3' },
  { cls: 'fs-4' },
  { cls: 'fs-5' },
  { cls: 'fs-6' },
  { cls: 'fs-7' },
];

const FloatingStars = () => (
  <div className="floating-stars-overlay" aria-hidden="true">
    {STARS.map(({ cls }) => (
      <span key={cls} className={`fs-star ${cls}`} />
    ))}
  </div>
);

export default FloatingStars;
