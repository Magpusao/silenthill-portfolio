import { useCallback, useEffect, useRef, useState } from 'react';
import downIdle from '@/assets/images/projects/pixel-character/down-idle.png';
import downWalk1 from '@/assets/images/projects/pixel-character/down-walk-1.png';
import downWalk2 from '@/assets/images/projects/pixel-character/down-walk-2.png';
import upWalk1 from '@/assets/images/projects/pixel-character/up-walk-1.png';
import upWalk2 from '@/assets/images/projects/pixel-character/up-walk-2.png';
import leftIdle from '@/assets/images/projects/pixel-character/left-idle.png';
import leftWalk1 from '@/assets/images/projects/pixel-character/left-walk-1.png';
import leftWalk2 from '@/assets/images/projects/pixel-character/left-walk-2.png';
import rightIdle from '@/assets/images/projects/pixel-character/right-idle.png';
import rightWalk1 from '@/assets/images/projects/pixel-character/right-walk-1.png';
import rightWalk2 from '@/assets/images/projects/pixel-character/right-walk-2.png';
import styles from './PixelCharacterStage.module.css';

type Direction = 'down' | 'right' | 'up' | 'left';

interface SpriteSet {
  idle: string;
  walk: readonly string[];
}

const SPRITES: Record<Direction, SpriteSet> = {
  down: {
    idle: downIdle,
    walk: [downIdle, downWalk1, downIdle, downWalk2],
  },
  right: {
    idle: rightIdle,
    walk: [rightIdle, rightWalk1, rightIdle, rightWalk2],
  },
  up: {
    idle: upWalk1,
    walk: [upWalk1, upWalk2],
  },
  left: {
    idle: leftIdle,
    walk: [leftIdle, leftWalk1, leftIdle, leftWalk2],
  },
};

const SPRITE_SHEET_FRAMES = [
  { id: 'down-idle', label: 'Down Idle', src: downIdle },
  { id: 'down-1', label: 'Down 1', src: downWalk1 },
  { id: 'down-2', label: 'Down 2', src: downWalk2 },
  { id: 'right-idle', label: 'Right Idle', src: rightIdle },
  { id: 'right-1', label: 'Right 1', src: rightWalk1 },
  { id: 'right-2', label: 'Right 2', src: rightWalk2 },
  { id: 'up-1', label: 'Up 1', src: upWalk1 },
  { id: 'up-2', label: 'Up 2', src: upWalk2 },
  { id: 'left-idle', label: 'Left Idle', src: leftIdle },
  { id: 'left-1', label: 'Left 1', src: leftWalk1 },
  { id: 'left-2', label: 'Left 2', src: leftWalk2 },
] as const;

const PREVIEW_DIRECTIONS: readonly Direction[] = ['down', 'right', 'up', 'left'];
const FPS_OPTIONS = [6, 8, 12] as const;

interface PixelCharacterStageProps {
  mode: 'preview' | 'interactive';
}

export function PixelCharacterStage({ mode }: PixelCharacterStageProps) {
  const [direction, setDirection] = useState<Direction>('down');
  const [frameIndex, setFrameIndex] = useState(0);
  const [isMoving, setIsMoving] = useState(true);
  const [autoWalk, setAutoWalk] = useState(true);
  const [fps, setFps] = useState<(typeof FPS_OPTIONS)[number]>(8);
  const [pos, setPos] = useState({ x: 50, y: 52 });

  const activeKeysRef = useRef<Set<Direction>>(new Set());
  const autoWalkRef = useRef(autoWalk);
  autoWalkRef.current = autoWalk;

  // Preload all sprite frames so frame swaps never flicker
  useEffect(() => {
    SPRITE_SHEET_FRAMES.forEach((frame) => {
      const img = new Image();
      img.src = frame.src;
    });
  }, []);

  // Preview mode: cycle through all 4 directions smoothly
  useEffect(() => {
    if (mode !== 'preview') return;
    let dirIdx = 0;
    setDirection('down');
    setIsMoving(true);

    const dirTimer = window.setInterval(() => {
      dirIdx = (dirIdx + 1) % PREVIEW_DIRECTIONS.length;
      setDirection(PREVIEW_DIRECTIONS[dirIdx]);
      setFrameIndex(0);
    }, 1800);

    return () => window.clearInterval(dirTimer);
  }, [mode]);

  // Walk cycle frame ticker
  useEffect(() => {
    if (!isMoving) {
      setFrameIndex(0);
      return;
    }

    const cycleLen = SPRITES[direction].walk.length;
    const intervalMs = Math.round(1000 / (mode === 'preview' ? 7 : fps));
    const timer = window.setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % cycleLen);
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [direction, isMoving, fps, mode]);

  // Interactive mode: keyboard controls (WASD + Arrow keys)
  useEffect(() => {
    if (mode !== 'interactive') return;

    const mapKeyToDir = (key: string): Direction | null => {
      switch (key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          return 'up';
        case 'ArrowDown':
        case 's':
        case 'S':
          return 'down';
        case 'ArrowLeft':
        case 'a':
        case 'A':
          return 'left';
        case 'ArrowRight':
        case 'd':
        case 'D':
          return 'right';
        default:
          return null;
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const dir = mapKeyToDir(e.key);
      if (!dir) return;
      e.preventDefault();
      if (autoWalkRef.current) {
        setAutoWalk(false);
      }
      activeKeysRef.current.add(dir);
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const dir = mapKeyToDir(e.key);
      if (!dir) return;
      activeKeysRef.current.delete(dir);
    };

    const handleBlur = () => {
      activeKeysRef.current.clear();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, [mode]);

  // Interactive mode: 60fps position & patrol loop
  useEffect(() => {
    if (mode !== 'interactive') return;

    let rafId = 0;
    let lastTime = performance.now();
    let patrolX = 50;
    let patrolY = 52;
    let patrolLeg: Direction = 'right';

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const pressed = activeKeysRef.current;
      if (pressed.size > 0) {
        let dx = 0;
        let dy = 0;
        if (pressed.has('left')) dx -= 1;
        if (pressed.has('right')) dx += 1;
        if (pressed.has('up')) dy -= 1;
        if (pressed.has('down')) dy += 1;

        if (dx !== 0 || dy !== 0) {
          const len = Math.hypot(dx, dy);
          const speedX = 28; // % per second
          const speedY = 42;
          setPos((prev) => {
            const nextX = Math.max(10, Math.min(90, prev.x + (dx / len) * speedX * dt));
            const nextY = Math.max(22, Math.min(82, prev.y + (dy / len) * speedY * dt));
            patrolX = nextX;
            patrolY = nextY;
            return { x: nextX, y: nextY };
          });

          if (Math.abs(dx) >= Math.abs(dy)) {
            setDirection(dx > 0 ? 'right' : 'left');
          } else {
            setDirection(dy > 0 ? 'down' : 'up');
          }
          setIsMoving(true);
        } else {
          setIsMoving(false);
        }
      } else if (autoWalkRef.current) {
        const speedX = 16;
        const speedY = 24;
        if (patrolLeg === 'right') {
          patrolX += speedX * dt;
          if (patrolX >= 70) {
            patrolX = 70;
            patrolLeg = 'down';
          }
        } else if (patrolLeg === 'down') {
          patrolY += speedY * dt;
          if (patrolY >= 68) {
            patrolY = 68;
            patrolLeg = 'left';
          }
        } else if (patrolLeg === 'left') {
          patrolX -= speedX * dt;
          if (patrolX <= 30) {
            patrolX = 30;
            patrolLeg = 'up';
          }
        } else {
          patrolY -= speedY * dt;
          if (patrolY <= 36) {
            patrolY = 36;
            patrolLeg = 'right';
          }
        }
        setDirection(patrolLeg);
        setIsMoving(true);
        setPos({ x: patrolX, y: patrolY });
      } else {
        setIsMoving(false);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [mode]);

  const startHoldDir = useCallback((dir: Direction) => {
    setAutoWalk(false);
    activeKeysRef.current.add(dir);
  }, []);

  const stopHoldDir = useCallback((dir: Direction) => {
    activeKeysRef.current.delete(dir);
  }, []);

  const currentSprite = isMoving
    ? SPRITES[direction].walk[frameIndex % SPRITES[direction].walk.length]
    : SPRITES[direction].idle;

  if (mode === 'preview') {
    return (
      <div className={styles.previewArena}>
        <div className={styles.gridFloor} aria-hidden="true" />
        <div className={styles.previewBadge}>
          <span className={styles.statusDot} />
          WALK · {direction.toUpperCase()}
        </div>
        <div className={styles.previewCharacterWrap}>
          <div className={styles.groundShadow} aria-hidden="true" />
          <img
            src={currentSprite}
            alt={`Pixel character walking ${direction}`}
            className={styles.previewSprite}
            draggable={false}
          />
        </div>
      </div>
    );
  }

  return (
    <div className={styles.interactiveRoot}>
      <div className={styles.interactiveArena}>
        <div className={styles.gridFloor} aria-hidden="true" />
        <div className={styles.arenaHud}>
          <span className={styles.hudPill}>
            <span className={styles.statusDot} />
            {isMoving ? `WALK · ${direction.toUpperCase()}` : `IDLE · ${direction.toUpperCase()}`}
          </span>
          <span className={styles.hudHint}>Use WASD or Arrow Keys to walk</span>
        </div>

        <div
          className={styles.characterEntity}
          style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
        >
          <div className={styles.groundShadow} aria-hidden="true" />
          <img
            src={currentSprite}
            alt={`Pixel character facing ${direction}`}
            className={styles.interactiveSprite}
            draggable={false}
          />
        </div>
      </div>

      <div className={styles.controlBar}>
        <div className={styles.dpad} role="group" aria-label="Directional pad">
          <button
            type="button"
            className={`${styles.dpadBtn} ${styles.dpadUp}`}
            onPointerDown={() => startHoldDir('up')}
            onPointerUp={() => stopHoldDir('up')}
            onPointerLeave={() => stopHoldDir('up')}
            onPointerCancel={() => stopHoldDir('up')}
            aria-label="Walk up"
          >
            ▲
          </button>
          <button
            type="button"
            className={`${styles.dpadBtn} ${styles.dpadLeft}`}
            onPointerDown={() => startHoldDir('left')}
            onPointerUp={() => stopHoldDir('left')}
            onPointerLeave={() => stopHoldDir('left')}
            onPointerCancel={() => stopHoldDir('left')}
            aria-label="Walk left"
          >
            ◀
          </button>
          <button
            type="button"
            className={`${styles.dpadBtn} ${styles.dpadDown}`}
            onPointerDown={() => startHoldDir('down')}
            onPointerUp={() => stopHoldDir('down')}
            onPointerLeave={() => stopHoldDir('down')}
            onPointerCancel={() => stopHoldDir('down')}
            aria-label="Walk down"
          >
            ▼
          </button>
          <button
            type="button"
            className={`${styles.dpadBtn} ${styles.dpadRight}`}
            onPointerDown={() => startHoldDir('right')}
            onPointerUp={() => stopHoldDir('right')}
            onPointerLeave={() => stopHoldDir('right')}
            onPointerCancel={() => stopHoldDir('right')}
            aria-label="Walk right"
          >
            ▶
          </button>
        </div>

        <div className={styles.controlGroup}>
          <button
            type="button"
            className={`${styles.toggleBtn} ${autoWalk ? styles.toggleBtnActive : ''}`}
            onClick={() => setAutoWalk((prev) => !prev)}
          >
            {autoWalk ? 'Auto-Walk: ON' : 'Auto-Walk: OFF'}
          </button>

          <div className={styles.fpsGroup} role="group" aria-label="Animation speed">
            {FPS_OPTIONS.map((option) => (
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
      </div>

      <div className={styles.spriteStrip} aria-label="Sprite sheet frames">
        {SPRITE_SHEET_FRAMES.map((frame) => {
          const isCurrent = frame.src === currentSprite;
          return (
            <div
              key={frame.id}
              className={`${styles.stripCell} ${isCurrent ? styles.stripCellActive : ''}`}
              title={frame.label}
            >
              <img
                src={frame.src}
                alt={frame.label}
                className={styles.stripSprite}
                draggable={false}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
