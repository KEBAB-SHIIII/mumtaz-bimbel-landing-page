import { useEffect } from 'react';

export function useLandingAnimations() {
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const heroItems = document.querySelectorAll('.hero-item');
    heroItems.forEach((el) => el.classList.add('hero-shown'));

    const revealElements = document.querySelectorAll(
      '.reveal-element, .reveal-left, .reveal-right, .reveal-scale, .reveal-pop'
    );

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealElements.forEach((el) => {
        el.classList.add('is-revealed');
        el.setAttribute('data-revealed', 'true');
      });
      return undefined;
    }

    document.documentElement.classList.add('js-ready');

    const revealEnterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            entry.target.setAttribute('data-revealed', 'true');
            observer.unobserve(entry.target);
          }
        });
      },
      { root: null, rootMargin: '60px 0px -20px 0px', threshold: 0.04 }
    );

    revealElements.forEach((el) => {
      revealEnterObserver.observe(el);
    });

    return () => {
      revealEnterObserver.disconnect();
    };
  }, []);
}
