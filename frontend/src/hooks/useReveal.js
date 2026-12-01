import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Adds `.is-visible` to `.reveal` elements as they scroll into view (subtle fade-up).
 * Elements added later (e.g. page-builder sections loaded from the API) are picked up too.
 */
export function useReveal() {
  const { pathname } = useLocation();
  useEffect(() => {
    const pending = () => document.querySelectorAll('.reveal:not(.is-visible)');
    if (!('IntersectionObserver' in window)) {
      pending().forEach((el) => el.classList.add('is-visible'));
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      }),
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    pending().forEach((el) => io.observe(el));
    // Observe `.reveal` elements rendered after this effect ran (content that loads asynchronously).
    const mo = 'MutationObserver' in window
      ? new MutationObserver((records) => {
        for (const r of records) {
          for (const node of r.addedNodes) {
            if (node.nodeType !== 1) continue;
            if (node.matches('.reveal:not(.is-visible)')) io.observe(node);
            node.querySelectorAll?.('.reveal:not(.is-visible)').forEach((el) => io.observe(el));
          }
        }
      })
      : null;
    mo?.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo?.disconnect(); };
  });
  return pathname;
}
