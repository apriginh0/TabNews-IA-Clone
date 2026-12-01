'use client';

import { useEffect, useState } from 'react';
import Confetti from 'react-confetti';

/**
 * Triggers a one-shot confetti celebration after client hydration
 * and keeps the canvas sized to the browser viewport.
 */
export default function ConfettiBurst() {
  const [viewport, setViewport] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const updateViewport = () => {
      setViewport({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    updateViewport();
    window.addEventListener('resize', updateViewport);
    return () => window.removeEventListener('resize', updateViewport);
  }, []);

  if (viewport.width === 0 || viewport.height === 0) {
    return null;
  }

  return (
    <Confetti
      width={viewport.width}
      height={viewport.height}
      recycle={false}
      numberOfPieces={280}
      style={{ position: 'fixed', top: 0, left: 0, pointerEvents: 'none', zIndex: 50 }}
    />
  );
}
