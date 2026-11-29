import { useEffect, useRef, useState } from 'react';
import { MENU_ITEMS } from '@/data/portfolioData';
import type { MenuItemId, TransitionPhase } from '@/types/portfolio';
import styles from './SectionPanels.module.css';

interface MenuHomeProps {
  phase: TransitionPhase;
  onStart: () => void;
  onExit: () => void;
}

const NODE_IDS: Record<MenuItemId, string> = {
  start: '10:33',
  'no-options': '10:25',
  exit: '25:74',
};

const ITEM_CLASS: Record<MenuItemId, string> = {
  start: styles.navStart,
  'no-options': styles.navNoOptions,
  exit: styles.navExit,
};

const ITEM_SFX: Record<MenuItemId, string> = {
  start: 'confirm',
  'no-options': 'denied',
  exit: 'back',
};

export function MenuHome({ phase, onStart, onExit }: MenuHomeProps) {
  const [shakingOptions, setShakingOptions] = useState(false);
  const enteredViaCameraRef = useRef(phase === 'entering-laptop');

  useEffect(() => {
    if (!shakingOptions) return;
    const timer = window.setTimeout(() => setShakingOptions(false), 380);
    return () => window.clearTimeout(timer);
  }, [shakingOptions]);

  const handleSelect = (id: MenuItemId) => {
    if (id === 'start') {
      onStart();
    } else if (id === 'exit') {
      onExit();
    } else {
      setShakingOptions(false);
      window.requestAnimationFrame(() => setShakingOptions(true));
    }
  };

  const layerClass = [
    styles.menuLayer,
    enteredViaCameraRef.current ? styles.menuCameraArrival : '',
    phase === 'exiting-laptop' ? styles.menuExiting : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={layerClass}>
      <h1 className={styles.welcomeTitle} data-node-id="10:24">
        Welcome
      </h1>

      <nav className={styles.menuNav} aria-label="Main portfolio menu">
        {MENU_ITEMS.map((item) => {
          const isShaking = item.id === 'no-options' && shakingOptions;
          return (
            <button
              key={item.id}
              type="button"
              className={`${styles.navButton} ${ITEM_CLASS[item.id]} ${isShaking ? styles.noOptionsShake : ''}`}
              onClick={() => handleSelect(item.id)}
              data-node-id={NODE_IDS[item.id]}
              data-sfx={ITEM_SFX[item.id]}
            >
              <span className={styles.navCaret} aria-hidden="true">
                ▸
              </span>
              {item.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
