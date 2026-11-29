import bgDesk from '@/assets/images/bg-desk.webp';
import { DeskAtmosphere } from '@/components/scenes/DeskAtmosphere';
import type { TransitionPhase } from '@/types/portfolio';
import styles from './DeskScene.module.css';

interface DeskSceneProps {
  phase: TransitionPhase;
  onPlay: () => void;
}

export function DeskScene({ phase, onPlay }: DeskSceneProps) {
  const motionClass =
    phase === 'entering-laptop'
      ? styles.zoomingIn
      : phase === 'exiting-laptop'
        ? styles.zoomingOut
        : '';

  const playClass =
    phase === 'entering-laptop'
      ? styles.playExiting
      : phase === 'exiting-laptop'
        ? styles.playEntering
        : '';

  return (
    <section
      className={`${styles.scene} ${motionClass}`}
      aria-label="Portfolio desk intro"
      data-node-id="2:8"
    >
      <div className={styles.artLayer}>
        <div className={styles.backgroundWrapper} data-node-id="11:36">
          <div className={styles.backdropExtend} aria-hidden="true" />
          <svg
            className={styles.windowTopFrame}
            viewBox="0 0 1024 40"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {/* Outer dark outline */}
            <rect x="28" y="0" width="968" height="40" fill="#090907" />
            {/* Outer wood casing */}
            <rect x="33" y="4" width="959" height="36" fill="#191512" />
            {/* Middle wood bevel ridge */}
            <rect x="45" y="16" width="936" height="24" fill="#3e2b25" />
            {/* Inner wood recess */}
            <rect x="49" y="20" width="927" height="20" fill="#181411" />
            {/* Inner wood bevel */}
            <rect x="61" y="31" width="907" height="9" fill="#392721" />
            {/* Inner dark outline meeting the glass */}
            <rect x="64" y="35" width="900" height="5" fill="#0a0907" />
          </svg>
          <img
            src={bgDesk}
            alt="Pixel art autumn window and wooden desk with a laptop"
            className={styles.backgroundImage}
          />
        </div>

        <DeskAtmosphere paused={phase !== 'idle'} />

        {/* Clickable laptop screen overlay so clicking anywhere on the laptop starts */}
        <button
          type="button"
          className={styles.screenHitArea}
          onClick={onPlay}
          aria-label="Enter portfolio"
          data-sfx="confirm"
        />

        <button
          type="button"
          className={`${styles.playButton} ${playClass}`}
          onClick={onPlay}
          data-node-id="10:31"
          data-sfx="confirm"
        >
          Play
        </button>
      </div>
    </section>
  );
}
