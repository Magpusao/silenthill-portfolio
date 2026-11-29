import { useCallback, useEffect, useRef, useState } from 'react';
import type { NavSectionId, SceneId, TransitionPhase } from '@/types/portfolio';

const DESKTOP_CAMERA_DURATION_MS = 1150;
const MOBILE_CAMERA_DURATION_MS = 820;
const MOBILE_BREAKPOINT = 860;

function getCameraDurationMs(): number {
  if (typeof window !== 'undefined' && window.innerWidth <= MOBILE_BREAKPOINT) {
    return MOBILE_CAMERA_DURATION_MS;
  }
  return DESKTOP_CAMERA_DURATION_MS;
}

export function useSceneTransition() {
  const [scene, setScene] = useState<SceneId>('desk');
  const [phase, setPhase] = useState<TransitionPhase>('idle');
  const [activeSection, setActiveSection] = useState<NavSectionId>('home');
  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const enterLaptop = useCallback(() => {
    if (scene === 'laptop' || phase !== 'idle') return;
    clearTimer();
    setPhase('entering-laptop');
    setActiveSection('home');

    timerRef.current = window.setTimeout(() => {
      setScene('laptop');
      setPhase('idle');
      timerRef.current = null;
    }, getCameraDurationMs());
  }, [scene, phase, clearTimer]);

  const exitToDesk = useCallback(() => {
    if (scene === 'desk' || phase !== 'idle') return;
    clearTimer();
    setPhase('exiting-laptop');

    timerRef.current = window.setTimeout(() => {
      setScene('desk');
      setActiveSection('home');
      setPhase('idle');
      timerRef.current = null;
    }, getCameraDurationMs());
  }, [scene, phase, clearTimer]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && scene === 'laptop') {
        if (activeSection !== 'home') {
          setActiveSection('home');
        } else {
          exitToDesk();
        }
      } else if ((event.key === 'Enter' || event.key === ' ') && scene === 'desk' && phase === 'idle') {
        if (document.activeElement === document.body) {
          event.preventDefault();
          enterLaptop();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [scene, phase, activeSection, enterLaptop, exitToDesk]);

  useEffect(() => clearTimer, [clearTimer]);

  return {
    scene,
    phase,
    activeSection,
    setActiveSection,
    enterLaptop,
    exitToDesk,
    isTransitioning: phase !== 'idle',
  };
}
