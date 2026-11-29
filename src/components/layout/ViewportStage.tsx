import { useEffect, useState, type ReactNode } from 'react';
import styles from './ViewportStage.module.css';

const DESIGN_WIDTH = 1440;
const DESIGN_HEIGHT = 1024;
const MAX_WIDE_ZOOM = 1.14;
const MOBILE_BREAKPOINT = 860;

interface ViewportStageProps {
  children: ReactNode;
}

interface StageLayout {
  isMobile: boolean;
  scale: number;
}

function computeStageLayout(): StageLayout {
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  if (vw <= MOBILE_BREAKPOINT) {
    return { isMobile: true, scale: 1 };
  }

  const scaleX = vw / DESIGN_WIDTH;
  const scaleY = vh / DESIGN_HEIGHT;

  if (scaleX > scaleY) {
    return { isMobile: false, scale: Math.min(scaleX, scaleY * MAX_WIDE_ZOOM) };
  }

  return { isMobile: false, scale: scaleX };
}

export function ViewportStage({ children }: ViewportStageProps) {
  const [layout, setLayout] = useState<StageLayout>(() =>
    typeof window !== 'undefined' ? computeStageLayout() : { isMobile: false, scale: 1 }
  );

  useEffect(() => {
    const handleResize = () => {
      setLayout(computeStageLayout());
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  return (
    <main className={styles.viewport}>
      <div
        className={`${styles.stage} ${layout.isMobile ? styles.stageMobile : ''}`}
        style={
          layout.isMobile
            ? undefined
            : { transform: `translate(-50%, -50%) scale(${layout.scale})` }
        }
      >
        {children}
      </div>
    </main>
  );
}
