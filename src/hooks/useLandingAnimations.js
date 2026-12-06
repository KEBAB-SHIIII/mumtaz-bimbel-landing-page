import { useEffect } from 'react';

export function useLandingAnimations() {
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!prefersReducedMotion && 'IntersectionObserver' in window) {
      document.documentElement.classList.add('js-ready');
    }

    const heroItems = document.querySelectorAll('.hero-item');
    let rafId = null;
    if (prefersReducedMotion) {
      heroItems.forEach((el) => el.classList.add('hero-shown'));
    } else {
      heroItems.forEach((el) => el.classList.remove('hero-shown'));
      rafId = requestAnimationFrame(() => {
        heroItems.forEach((el) => el.classList.add('hero-shown'));
      });
    }

    const revealElements = document.querySelectorAll(
      '.reveal-element, .reveal-left, .reveal-right, .reveal-scale, .reveal-pop'
    );

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealElements.forEach((el) => {
        el.classList.add('is-revealed');
        el.setAttribute('data-revealed', 'true');
      });
      return () => {
        if (rafId !== null) cancelAnimationFrame(rafId);
      };
    }

    const revealEnterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            entry.target.setAttribute('data-revealed', 'true');
          }
        });
      },
      { root: null, rootMargin: '-25px 0px -25px 0px', threshold: 0.06 }
    );

    const revealResetObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            const exitedTop = entry.boundingClientRect.top < 0;
            entry.target.classList.toggle('from-top', exitedTop);
            entry.target.classList.remove('is-revealed');
            entry.target.removeAttribute('data-revealed');
          }
        });
      },
      { root: null, rootMargin: '50px 0px 50px 0px', threshold: 0 }
    );

    revealElements.forEach((el) => {
      revealEnterObserver.observe(el);
      revealResetObserver.observe(el);
    });

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      revealEnterObserver.disconnect();
      revealResetObserver.disconnect();
    };
  }, []);
}
