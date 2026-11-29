import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import frog1 from '@/assets/images/projects/frog-doge/frame-1.png';
import frog2 from '@/assets/images/projects/frog-doge/frame-2.png';
import frog3 from '@/assets/images/projects/frog-doge/frame-3.png';
import cobraIdle from '@/assets/images/projects/cobra/idle.png';
import cobraFlick from '@/assets/images/projects/cobra/flick.png';
import cobraBlink from '@/assets/images/projects/cobra/blink.png';
import cobraTongue from '@/assets/images/projects/cobra/tongue.png';
import sparrowUp from '@/assets/images/projects/sparrow/wings-up.png';
import sparrowMid from '@/assets/images/projects/sparrow/wings-mid.png';
import sparrowDown from '@/assets/images/projects/sparrow/wings-down.png';
import batUp from '@/assets/images/projects/bat/wings-up.png';
import batBlink from '@/assets/images/projects/bat/tuck-blink.png';
import batDown from '@/assets/images/projects/bat/wings-down.png';
import type { PixelCreatureId } from '@/types/portfolio';
import styles from './PixelCreatureStage.module.css';

interface SpriteFrame {
  id: string;
  label: string;
  src: string;
}

interface CreatureConfig {
  name: string;
  badgeText: string;
  actionLabel: string;
  actionHint: string;
  frames: readonly SpriteFrame[];
  sequence: readonly number[];
  actionStepIndex: number;
  previewFps: number;
  defaultFps: number;
  fpsOptions: readonly number[];
  glow: string;
  accent: string;
  ring: string;
  motionClass: string;
  burstClass: string;
  ambientEffect: 'pond' | 'none' | 'wind' | 'sonar';
  flyingShadow?: boolean;
}

const CREATURES: Record<PixelCreatureId, CreatureConfig> = {
  'frog-doge': {
    name: 'Frog Doge',
    badgeText: 'IDLE · BLEP',
    actionLabel: 'Ribbit!',
    actionHint: 'Click or press Space to hop',
    frames: [
      { id: 'idle', label: '01 · Idle', src: frog1 },
      { id: 'blep-1', label: '02 · Blep', src: frog2 },
      { id: 'blep-2', label: '03 · Mlem', src: frog3 },
    ],
    sequence: [0, 0, 1, 2, 1],
    actionStepIndex: 3,
    previewFps: 5,
    defaultFps: 6,
    fpsOptions: [4, 6, 10],
    glow: 'rgba(132, 168, 118, 0.16)',
    accent: '#92b87a',
    ring: 'rgba(146, 184, 122, 0.34)',
    motionClass: styles.motionBob,
    burstClass: styles.burstHop,
    ambientEffect: 'pond',
  },
  cobra: {
    name: 'Venom Cobra',
    badgeText: 'COIL · HISS',
    actionLabel: 'Strike!',
    actionHint: 'Click or press Space to strike',
    frames: [
      { id: 'idle', label: '01 · Coil', src: cobraIdle },
      { id: 'flick', label: '02 · Flick', src: cobraFlick },
      { id: 'blink', label: '03 · Flash', src: cobraBlink },
      { id: 'tongue', label: '04 · Hiss', src: cobraTongue },
    ],
    sequence: [0, 0, 1, 3, 1, 0, 2, 0],
    actionStepIndex: 3,
    previewFps: 6,
    defaultFps: 6,
    fpsOptions: [4, 6, 10],
    glow: 'rgba(104, 156, 86, 0.18)',
    accent: '#82b968',
    ring: 'rgba(130, 185, 104, 0.38)',
    motionClass: styles.motionCoil,
    burstClass: styles.burstStrike,
    ambientEffect: 'none',
  },
  sparrow: {
    name: 'Forest Sparrow',
    badgeText: 'FLIGHT · FLAP',
    actionLabel: 'Swoop!',
    actionHint: 'Click or press Space to swoop',
    frames: [
      { id: 'up', label: '01 · Upstroke', src: sparrowUp },
      { id: 'mid', label: '02 · Mid-Flap', src: sparrowMid },
      { id: 'down', label: '03 · Glide', src: sparrowDown },
    ],
    sequence: [0, 1, 2, 1],
    actionStepIndex: 0,
    previewFps: 7,
    defaultFps: 8,
    fpsOptions: [5, 8, 12],
    glow: 'rgba(182, 152, 134, 0.16)',
    accent: '#c9a68f',
    ring: 'rgba(201, 166, 143, 0.35)',
    motionClass: styles.motionGlide,
    burstClass: styles.burstSwoop,
    ambientEffect: 'wind',
    flyingShadow: true,
  },
  bat: {
    name: 'Shadow Bat',
    badgeText: 'NIGHT · FLUTTER',
    actionLabel: 'Screech!',
    actionHint: 'Click or press Space to screech',
    frames: [
      { id: 'up', label: '01 · Spread', src: batUp },
      { id: 'blink', label: '02 · Blink', src: batBlink },
      { id: 'down', label: '03 · Sweep', src: batDown },
    ],
    sequence: [0, 2, 0, 2, 1],
    actionStepIndex: 0,
    previewFps: 6,
    defaultFps: 7,
    fpsOptions: [5, 7, 11],
    glow: 'rgba(138, 120, 184, 0.18)',
    accent: '#a996d6',
    ring: 'rgba(169, 150, 214, 0.36)',
    motionClass: styles.motionFlutter,
    burstClass: styles.burstScreech,
    ambientEffect: 'sonar',
    flyingShadow: true,
  },
};

interface PixelCreatureStageProps {
  creature: PixelCreatureId;
  mode: 'preview' | 'interactive';
}

export function PixelCreatureStage({ creature, mode }: PixelCreatureStageProps) {
  const config = CREATURES[creature];
  const [stepIndex, setStepIndex] = useState(0);
  const [manualFrameIndex, setManualFrameIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [fps, setFps] = useState(config.defaultFps);
  const [actionCount, setActionCount] = useState(0);

  // Reset playback state when switching creatures
  useEffect(() => {
    setStepIndex(0);
    setManualFrameIndex(null);
    setIsPlaying(true);
    setFps(config.defaultFps);
    setActionCount(0);
  }, [creature, config.defaultFps]);

  // Preload all sprite frames so frame swaps never flicker
  useEffect(() => {
    config.frames.forEach((frame) => {
      const img = new Image();
      img.src = frame.src;
    });
  }, [config.frames]);

  // Loop animation frames
  useEffect(() => {
    if (!isPlaying) return;
    const rate = mode === 'preview' ? config.previewFps : fps;
    const intervalMs = Math.round(1000 / rate);
    const timer = window.setInterval(() => {
      setStepIndex((prev) => (prev + 1) % config.sequence.length);
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [isPlaying, fps, mode, config.previewFps, config.sequence.length]);

  const triggerAction = useCallback(() => {
    setActionCount((prev) => prev + 1);
    setManualFrameIndex(null);
    setIsPlaying(true);
    setStepIndex(config.actionStepIndex);
  }, [config.actionStepIndex]);

  // Spacebar triggers interactive burst
  useEffect(() => {
    if (mode !== 'interactive') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        triggerAction();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mode, triggerAction]);

  const activeFrameIndex =
    manualFrameIndex !== null ? manualFrameIndex : config.sequence[stepIndex % config.sequence.length];
  const currentFrame = config.frames[activeFrameIndex] ?? config.frames[0];

  const themeVars = {
    '--creature-glow': config.glow,
    '--creature-accent': config.accent,
    '--creature-ring': config.ring,
    '--frame-count': String(config.frames.length),
  } as CSSProperties;

  const renderAmbient = () => {
    if (config.ambientEffect === 'pond') {
      return (
        <>
          <div className={styles.ambientRing} aria-hidden="true" />
          <div className={styles.ambientRingDelayed} aria-hidden="true" />
        </>
      );
    }
    if (config.ambientEffect === 'sonar') {
      return (
        <>
          <div className={styles.sonarRing} aria-hidden="true" />
          <div className={styles.sonarRingDelayed} aria-hidden="true" />
        </>
      );
    }
    return null;
  };

  if (mode === 'preview') {
    return (
      <div className={styles.previewArena} style={themeVars}>
        <div className={styles.gridFloor} aria-hidden="true" />
        {config.ambientEffect === 'wind' && (
          <div className={styles.windLayer} aria-hidden="true">
            <span className={`${styles.windStreak} ${styles.windStreak1}`} />
            <span className={`${styles.windStreak} ${styles.windStreak2}`} />
            <span className={`${styles.windStreak} ${styles.windStreak3}`} />
          </div>
        )}
        <div className={styles.previewBadge}>
          <span className={styles.statusDot} />
          {config.badgeText}
        </div>
        <div className={styles.spriteStageWrap}>
          {renderAmbient()}
          <div
            className={`${styles.groundShadow} ${config.flyingShadow ? styles.flyingShadow : ''}`}
            aria-hidden="true"
          />
          <img
            src={currentFrame.src}
            alt={`${config.name} pixel sprite`}
            className={`${styles.previewSprite} ${config.motionClass}`}
            draggable={false}
          />
        </div>
      </div>
    );
  }

  return (
    <div className={styles.interactiveRoot} style={themeVars}>
      <div
        className={styles.interactiveArena}
        onClick={triggerAction}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            triggerAction();
          }
        }}
        aria-label={config.actionHint}
      >
        <div className={styles.gridFloor} aria-hidden="true" />
        {config.ambientEffect === 'wind' && (
          <div className={styles.windLayer} aria-hidden="true">
            <span className={`${styles.windStreak} ${styles.windStreak1}`} />
            <span className={`${styles.windStreak} ${styles.windStreak2}`} />
            <span className={`${styles.windStreak} ${styles.windStreak3}`} />
          </div>
        )}
        <div className={styles.arenaHud}>
          <span className={styles.hudPill}>
            <span className={styles.statusDot} />
            {isPlaying
              ? `LOOP · ${currentFrame.label.toUpperCase()}`
              : `PAUSED · ${currentFrame.label.toUpperCase()}`}
          </span>
          <span className={styles.hudHint}>{config.actionHint}</span>
        </div>

        <div
          key={actionCount}
          className={`${styles.spriteStageWrap} ${actionCount > 0 ? config.burstClass : ''}`}
        >
          {renderAmbient()}
          {actionCount > 0 && config.ambientEffect === 'sonar' && (
            <div className={styles.burstSonar} aria-hidden="true" />
          )}
          {actionCount > 0 && config.ambientEffect !== 'sonar' && (
            <div className={styles.burstRing} aria-hidden="true" />
          )}
          <div
            className={`${styles.groundShadow} ${config.flyingShadow ? styles.flyingShadow : ''}`}
            aria-hidden="true"
          />
          <img
            src={currentFrame.src}
            alt={`${config.name} sprite frame: ${currentFrame.label}`}
            className={`${styles.interactiveSprite} ${config.motionClass} ${!isPlaying ? styles.motionPaused : ''}`}
            draggable={false}
          />
        </div>
      </div>

      <div className={styles.controlBar}>
        <div className={styles.controlGroup}>
          <button
            type="button"
            className={`${styles.toggleBtn} ${isPlaying ? styles.toggleBtnActive : ''}`}
            onClick={() => {
              setManualFrameIndex(null);
              setIsPlaying((prev) => !prev);
            }}
          >
            {isPlaying ? 'Pause' : 'Play'}
          </button>
          <button type="button" className={styles.toggleBtn} onClick={triggerAction}>
            {config.actionLabel}
          </button>
        </div>

        <div className={styles.fpsGroup} role="group" aria-label="Animation speed">
          {config.fpsOptions.map((option) => (
            <button
              key={option}
              type="button"
              className={`${styles.fpsBtn} ${fps === option ? styles.fpsBtnActive : ''}`}
              onClick={() => setFps(option)}
            >
              {option} FPS
            </button>
          ))}
        </div>
      </div>

      <div className={styles.spriteStrip} aria-label="Sprite sheet frames">
        {config.frames.map((frame, idx) => {
          const isCurrent = idx === activeFrameIndex;
          return (
            <button
              key={frame.id}
              type="button"
              className={`${styles.stripCell} ${isCurrent ? styles.stripCellActive : ''}`}
              onClick={() => {
                setIsPlaying(false);
                setManualFrameIndex(idx);
              }}
              title={`Inspect ${frame.label}`}
            >
              <img
                src={frame.src}
                alt={frame.label}
                className={styles.stripSprite}
                draggable={false}
              />
              <span>{frame.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
