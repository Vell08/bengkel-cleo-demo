import { useEffect, useState } from 'react';

// `?motion=1` (or `full`/`true`) forces animations on — useful for reviewing
// the scroll animation in browsers/emulators stuck on reduced-motion.
const motionParam =
  typeof window !== 'undefined'
    ? new URLSearchParams(window.location.search).get('motion')
    : null;
const forceFull = motionParam === '1' || motionParam === 'full' || motionParam === 'true';

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(
    () =>
      !forceFull &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    if (forceFull) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}
