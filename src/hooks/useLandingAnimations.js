import { useEffect } from 'react';

const BACKGROUND_IMAGE_ASSETS = [
  'assets/images/foto6.webp',
  'assets/images/foto_01.webp',
  'assets/images/foto8.webp',
  'assets/images/foto3.webp',
  'assets/images/foto12.webp',
  'assets/images/icon-tk.png',
  'assets/images/icon-sd.png',
  'assets/images/icon-smp.png',
  'assets/images/icon-sma.png',
  'assets/images/icon-mengaji.png',
  'assets/images/foto4.webp',
  'assets/images/galeri_pendampingan.webp',
  'assets/images/belajarfokus.webp',
  'assets/images/mengerjakansoal.webp',
  'assets/images/foto_mengaji.webp',
  'assets/images/galeri_belajar_fokus.webp',
];

function prefetchImagesInBackground() {
  const base = import.meta.env.BASE_URL || '/';
  BACKGROUND_IMAGE_ASSETS.forEach((relPath) => {
    const img = new Image();
    img.decoding = 'async';
    if ('fetchPriority' in img) {
      img.fetchPriority = 'low';
    }
    img.src = `${base}${relPath}`;
    if (typeof img.decode === 'function') {
      img.decode().catch(() => {});
    }
  });
}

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

    // Pre-fetch dan decode gambar below-the-fold secara tersembunyi setelah halaman awal siap
    let idleHandle = null;
    let loadHandler = null;
    const scheduleBgPrefetch = () => {
      if ('requestIdleCallback' in window) {
        idleHandle = window.requestIdleCallback(prefetchImagesInBackground, { timeout: 1200 });
      } else {
        idleHandle = window.setTimeout(prefetchImagesInBackground, 150);
      }
    };

    if (document.readyState === 'complete') {
      scheduleBgPrefetch();
    } else {
      loadHandler = () => scheduleBgPrefetch();
      window.addEventListener('load', loadHandler, { once: true });
    }

    const revealElements = document.querySelectorAll(
      '.reveal-element, .reveal-left, .reveal-right, .reveal-scale, .reveal-pop'
    );

    const cleanupBgPrefetch = () => {
      if (loadHandler) window.removeEventListener('load', loadHandler);
      if (idleHandle !== null) {
        if ('cancelIdleCallback' in window) {
          window.cancelIdleCallback(idleHandle);
        } else {
          clearTimeout(idleHandle);
        }
      }
    };

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealElements.forEach((el) => {
        el.classList.add('is-revealed');
        el.setAttribute('data-revealed', 'true');
      });
      return () => {
        if (rafId !== null) cancelAnimationFrame(rafId);
        cleanupBgPrefetch();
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
      { root: null, rootMargin: '-12px 0px -12px 0px', threshold: 0.01 }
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
      cleanupBgPrefetch();
      revealEnterObserver.disconnect();
      revealResetObserver.disconnect();
    };
  }, []);
}
