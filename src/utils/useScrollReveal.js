import { useEffect, useRef } from 'react';

const SELECTOR = '.book-card, .circle-item, .book-validate-row, .form-row, .book-feelings-grid';

/**
 * useScrollReveal — panel-by-panel reveal inspired by "Through Sliding Doors".
 * Elements below the fold start hidden and slide up when scrolled into view.
 * Elements already visible on load are never hidden (no flash).
 */
export default function useScrollReveal() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof IntersectionObserver === 'undefined') return;

    let raf;

    // Double-RAF: ensure all elements are painted before we inspect positions
    raf = requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const items = container.querySelectorAll(SELECTOR);
        if (!items.length) return;

        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.remove('panel-pending');
                entry.target.classList.add('panel-revealed');
                observer.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.12, rootMargin: '0px 0px -20px 0px' },
        );

        const vh = window.innerHeight;

        items.forEach((el) => {
          const rect = el.getBoundingClientRect();
          const alreadyVisible = rect.top < vh - 20 && rect.bottom > 0;

          if (!alreadyVisible) {
            // Only hide elements genuinely below the fold
            el.classList.add('panel-pending');
          }
          observer.observe(el);
        });
      }),
    );

    return () => {
      if (raf) cancelAnimationFrame(raf);
    };
  // BookPageLayout remounts on route change — effect re-runs automatically
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return containerRef;
}
