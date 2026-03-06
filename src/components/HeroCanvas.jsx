import { useEffect, useRef } from 'react';
import './herocanvas.css';

/**
 * HeroCanvas — Canvas-based particle energy field.
 * Renders a living network of glowing particles with arc lines,
 * inspired by sci-fi HUD interfaces (Iron Man, etc.).
 * Mouse position creates a repulsion burst.
 * No third-party libs — pure Canvas 2D API.
 */

const PALETTE = [
  '#FF3A3A', // hero red
  '#FF8C00', // arc orange
  '#FFD700', // gold
  '#00BFFF', // energy blue
  '#BF5FFF', // vibranium purple
  '#00FF9F', // gamma green
  '#FF4EA3', // pink nova
];

function makeParticle(W, H) {
  return {
    x:     Math.random() * W,
    y:     Math.random() * H,
    vx:    (Math.random() - 0.5) * 0.55,
    vy:    (Math.random() - 0.5) * 0.55,
    r:     Math.random() * 2.2 + 0.9,
    color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
    alpha: Math.random() * 0.55 + 0.25,
    pulse: Math.random() * Math.PI * 2,
    speed: Math.random() * 0.04 + 0.015,
  };
}

export default function HeroCanvas({ particleCount = 110 }) {
  const canvasRef = useRef(null);
  const mouseRef  = useRef({ x: -9999, y: -9999 });
  const stateRef  = useRef({ particles: [], W: 0, H: 0, raf: null });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const s   = stateRef.current;

    const resize = () => {
      s.W = canvas.width  = canvas.offsetWidth;
      s.H = canvas.height = canvas.offsetHeight;
      // Rebuild particles when resized so they cover new area
      s.particles = Array.from({ length: particleCount }, () => makeParticle(s.W, s.H));
    };
    resize();
    const resizeObs = new ResizeObserver(resize);
    resizeObs.observe(canvas);

    const onMove = (e) => {
      // Convert page coords to canvas-local coords
      const r = canvas.getBoundingClientRect();
      mouseRef.current = { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onLeave = () => { mouseRef.current = { x: -9999, y: -9999 }; };
    // Listen on window — canvas has pointer-events:none so direct events never fire
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseleave', onLeave);

    const ARC_DIST  = 130;  // max distance for drawing connection arc
    const REP_DIST  = 90;   // mouse repulsion radius
    const REP_FORCE = 0.5;

    const draw = () => {
      const { W, H, particles } = s;
      ctx.clearRect(0, 0, W, H);

      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;

      // ── Connection arcs ──
      ctx.save();
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const d  = Math.hypot(dx, dy);
          if (d < ARC_DIST) {
            const frac = 1 - d / ARC_DIST;
            ctx.globalAlpha = frac * 0.22;
            ctx.strokeStyle = a.color;
            ctx.lineWidth   = frac * 1.2;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      ctx.restore();

      // ── Particles ──
      for (const p of particles) {
        // Pulse size
        p.pulse += p.speed;
        const pr = p.r + Math.sin(p.pulse) * 0.7;

        // Mouse repulsion
        const dx = p.x - mx, dy = p.y - my;
        const d  = Math.hypot(dx, dy);
        if (d < REP_DIST && d > 0.1) {
          const f = REP_FORCE * (1 - d / REP_DIST);
          p.vx += (dx / d) * f;
          p.vy += (dy / d) * f;
        }

        // Velocity + drag
        p.x  += p.vx;
        p.y  += p.vy;
        p.vx *= 0.97;
        p.vy *= 0.97;

        // Wrap edges
        if (p.x < -10) p.x = W + 10;
        if (p.x > W + 10) p.x = -10;
        if (p.y < -10) p.y = H + 10;
        if (p.y > H + 10) p.y = -10;

        // Glow radial gradient
        const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, pr * 4);
        grd.addColorStop(0,   p.color);
        grd.addColorStop(0.4, p.color + '88');
        grd.addColorStop(1,   'transparent');

        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.fillStyle = grd;
        ctx.arc(p.x, p.y, pr * 4, 0, Math.PI * 2);
        ctx.fill();

        // Bright core dot
        ctx.globalAlpha = Math.min(p.alpha + 0.3, 1);
        ctx.beginPath();
        ctx.fillStyle = '#ffffff';
        ctx.arc(p.x, p.y, pr * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      s.raf = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(s.raf);
      resizeObs.disconnect();
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseleave', onLeave);
    };
  }, [particleCount]);

  return <canvas ref={canvasRef} className="hero-canvas" aria-hidden="true" />;
}
