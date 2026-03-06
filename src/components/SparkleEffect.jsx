import { useEffect } from 'react';
import '../styles/sparkle.css';
import { playClick } from '../utils/sounds';

const CHARS = ['+', '*', '·', '-'];

const SparkleEffect = () => {
  useEffect(() => {
    const handleClick = (e) => {
      // Play a soft click chime
      playClick();

      const x = e.clientX ?? (e.touches?.[0]?.clientX ?? 0);
      const y = e.clientY ?? (e.touches?.[0]?.clientY ?? 0);

      const count = 6 + Math.floor(Math.random() * 4);
      for (let i = 0; i < count; i++) {
        const el = document.createElement('span');
        el.className = 'sparkle-particle';
        el.textContent = CHARS[Math.floor(Math.random() * CHARS.length)];

        const angle = (360 / count) * i + Math.random() * 20;
        const dist = 60 + Math.random() * 70;
        const rad = (angle * Math.PI) / 180;
        const dx = Math.cos(rad) * dist;
        const dy = Math.sin(rad) * dist;

        el.style.setProperty('--dx', `${dx}px`);
        el.style.setProperty('--dy', `${dy}px`);
        el.style.left = `${x}px`;
        el.style.top = `${y}px`;
        el.style.fontSize = `${0.9 + Math.random() * 0.9}rem`;
        el.style.animationDuration = `${0.5 + Math.random() * 0.4}s`;

        document.body.appendChild(el);
        el.addEventListener('animationend', () => el.remove());
      }
    };

    document.addEventListener('click', handleClick);
    document.addEventListener('touchstart', handleClick, { passive: true });
    return () => {
      document.removeEventListener('click', handleClick);
      document.removeEventListener('touchstart', handleClick);
    };
  }, []);

  return null;
};

export default SparkleEffect;
