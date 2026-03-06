import { useEffect } from 'react';
import '../styles/splash.css';

/**
 * SplashScreen — shown for ~2.5 s when the app first loads.
 * Calls `onDone()` after the timer so App.jsx can hide it.
 */
const SplashScreen = ({ onDone }) => {
  useEffect(() => {
    const timer = setTimeout(onDone, 2600);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <div className="splash-overlay" aria-live="polite" role="status">
      <div className="splash-card">
        {/* Mascot */}
        <div className="splash-mascot">DT</div>

        {/* Title */}
        <h1 className="splash-title">Design Thinking</h1>
        <p className="splash-subtitle">Playbook Adventure</p>

        {/* Animated loading dots */}
        <div className="splash-dots" aria-hidden="true">
          <span className="splash-dot" />
          <span className="splash-dot" />
          <span className="splash-dot" />
        </div>

        <p className="splash-loading-text">Getting ready...</p>
      </div>
    </div>
  );
};

export default SplashScreen;
