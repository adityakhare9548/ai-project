import { useEffect, useState } from 'react';

export function useViewportQuality() {
  const get = () => {
    if (typeof window === 'undefined') return { isMobile: false, reducedMotion: false };
    const isMobile =
      window.innerWidth < 768 ||
      (window.matchMedia?.('(pointer: coarse)').matches ?? false);
    const reducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    return { isMobile, reducedMotion };
  };

  const [state, setState] = useState(get);

  useEffect(() => {
    const update = () => setState(get());
    window.addEventListener('resize', update, { passive: true });
    return () => window.removeEventListener('resize', update);
  }, []);

  return state;
}
