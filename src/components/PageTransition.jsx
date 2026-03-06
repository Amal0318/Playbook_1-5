import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { playWhoosh } from '../utils/sounds';
import '../styles/pagetransition.css';

/**
 * PageTransition — wraps page content so each route change triggers
 * a bouncy scale+fade-in animation (and a soft whoosh sound).
 */
const PageTransition = ({ children }) => {
  const location = useLocation();
  const ref = useRef(null);

  useEffect(() => {
    // Play whoosh on every route change
    playWhoosh();

    // Re-trigger animation by toggling the class
    const el = ref.current;
    if (!el) return;
    el.classList.remove('page-enter');
    // Force reflow so the browser registers the class removal
    void el.offsetWidth;
    el.classList.add('page-enter');
  }, [location.pathname]);

  return (
    <div ref={ref} className="page-enter page-transition-wrapper">
      {children}
    </div>
  );
};

export default PageTransition;
