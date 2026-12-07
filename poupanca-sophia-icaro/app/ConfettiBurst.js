'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useState } from 'react';

const Confetti = dynamic(() => import('react-confetti'), { ssr: false });

const CONFETTI_STYLE = {
  position: 'fixed',
  top: 0,
  left: 0,
  pointerEvents: 'none',
  zIndex: 50,
};

/**
 * Triggers a one-shot confetti celebration after client hydration,
 * respects reduced-motion preferences, and cleans up after completion.
 */
export default function ConfettiBurst() {
  const [viewport, setViewport] = useState({ width: 0, height: 0 });
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    if (isDone) {
      return;
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setIsDone(true);
      return;
    }

    let rafId = 0;

    const updateViewport = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      setViewport((prev) =>
        prev.width === width && prev.height === height ? prev : { width, height }
      );
    };

    const handleResize = () => {
      if (rafId) {
        return;
      }
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        updateViewport();
      });
    };

    updateViewport();
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('resize', handleResize);
    };
  }, [isDone]);

  const handleConfettiComplete = useCallback(() => {
    setIsDone(true);
  }, []);

  if (isDone || viewport.width === 0 || viewport.height === 0) {
    return null;
  }

  return (
    <Confetti
      width={viewport.width}
      height={viewport.height}
      recycle={false}
      numberOfPieces={280}
      onConfettiComplete={handleConfettiComplete}
      style={CONFETTI_STYLE}
    />
  );
}
