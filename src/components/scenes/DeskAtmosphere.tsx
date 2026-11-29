import { useEffect, useRef } from 'react';
import styles from './DeskAtmosphere.module.css';

const STAGE_W = 1440;
const STAGE_H = 1024;
const MAX_4K_SCALE = 3840 / STAGE_W;

function computeRenderScale(): number {
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  const stageScale = Math.max(
    window.innerWidth / STAGE_W,
    window.innerHeight / STAGE_H,
    1
  );
  return Math.min(Math.max(dpr * stageScale, 2), MAX_4K_SCALE);
}

// Exact glass pane rectangles in 1440x1024 stage coordinates (measured from bg-desk.png)
// Clipping to these lets wind, leaves, and red petals pass naturally behind the wooden mullions.
const WINDOW_PANES: readonly [number, number, number, number][] = [
  // Top transom row
  [94, 0, 134, 121],
  [250, 0, 116, 121],
  [394, 0, 803, 121],
  [1225, 0, 128, 121],
  // Center wide pane
  [394, 143, 803, 553],
  // Left & right side panes (3 rows)
  [94, 143, 134, 162],
  [250, 143, 116, 162],
  [1225, 143, 128, 162],
  [94, 326, 134, 169],
  [250, 326, 116, 169],
  [1225, 326, 128, 169],
  [94, 517, 134, 179],
  [250, 517, 116, 179],
  [1225, 517, 128, 179],
];

const LEAF_COLORS = ['#4c1116', '#61171e', '#731e24', '#380c10', '#7d262b'];
const RED_PETAL_COLORS = ['#5e1218', '#781820', '#8c222a', '#460d12', '#992b32'];

interface FoliageParticle {
  kind: 'leaf' | 'petal';
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  flipPhase: number;
  flipSpeed: number;
  swayPhase: number;
  swayAmp: number;
  color: string;
  alpha: number;
  depth: number;
}

interface WindStreak {
  x: number;
  y: number;
  length: number;
  speed: number;
  amp: number;
  freq: number;
  phase: number;
  thickness: number;
  maxAlpha: number;
  life: number;
  duration: number;
}

interface MistMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  phase: number;
}

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function spawnFoliage(initialSpread: boolean): FoliageParticle {
  // Predominantly red petals with some crimson autumn maple leaves
  const kind: FoliageParticle['kind'] = Math.random() < 0.36 ? 'leaf' : 'petal';
  const depth = rand(0.55, 1.15);

  const spawnFromLeft = Math.random() < 0.25;
  const x = initialSpread
    ? rand(90, 1350)
    : spawnFromLeft
      ? rand(60, 160)
      : rand(90, 1020);
  const y = initialSpread
    ? rand(10, 670)
    : spawnFromLeft
      ? rand(20, 420)
      : rand(-25, 130);

  return {
    kind,
    x,
    y,
    vx: rand(22, 54) * depth,
    vy: (kind === 'leaf' ? rand(24, 46) : rand(16, 36)) * depth,
    size: (kind === 'leaf' ? rand(7, 11.5) : rand(5.5, 9.5)) * depth,
    rot: rand(0, Math.PI * 2),
    vRot: rand(-1.7, 1.7),
    flipPhase: rand(0, Math.PI * 2),
    flipSpeed: rand(1.5, 3.3),
    swayPhase: rand(0, Math.PI * 2),
    swayAmp: rand(14, 32),
    color:
      kind === 'leaf'
        ? LEAF_COLORS[Math.floor(Math.random() * LEAF_COLORS.length)]
        : RED_PETAL_COLORS[Math.floor(Math.random() * RED_PETAL_COLORS.length)],
    alpha: rand(0.62, 0.94) * Math.min(1, depth + 0.12),
    depth,
  };
}

function spawnWindStreak(initialSpread: boolean): WindStreak {
  const duration = rand(3.2, 5.8);
  return {
    x: initialSpread ? rand(80, 1100) : rand(-140, 260),
    y: rand(55, 635),
    length: rand(150, 320),
    speed: rand(170, 290),
    amp: rand(6, 15),
    freq: rand(0.015, 0.026),
    phase: rand(0, Math.PI * 2),
    thickness: rand(1.2, 2.4),
    maxAlpha: rand(0.08, 0.18),
    life: initialSpread ? rand(0, duration) : 0,
    duration,
  };
}

function spawnMistMote(): MistMote {
  return {
    x: rand(94, 1350),
    y: rand(20, 680),
    vx: rand(14, 36),
    vy: rand(-4, 10),
    radius: rand(1.2, 2.4),
    alpha: rand(0.12, 0.3),
    phase: rand(0, Math.PI * 2),
  };
}

function drawMapleLeaf(ctx: CanvasRenderingContext2D, size: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.lineTo(size * 0.24, -size * 0.42);
  ctx.lineTo(size * 0.88, -size * 0.48);
  ctx.lineTo(size * 0.44, -size * 0.04);
  ctx.lineTo(size * 0.72, size * 0.42);
  ctx.lineTo(size * 0.16, size * 0.26);
  ctx.lineTo(0, size * 0.72);
  ctx.lineTo(-size * 0.16, size * 0.26);
  ctx.lineTo(-size * 0.72, size * 0.42);
  ctx.lineTo(-size * 0.44, -size * 0.04);
  ctx.lineTo(-size * 0.88, -size * 0.48);
  ctx.lineTo(-size * 0.24, -size * 0.42);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(62, 18, 22, 0.7)';
  ctx.lineWidth = Math.max(1, size * 0.12);
  ctx.beginPath();
  ctx.moveTo(0, size * 0.52);
  ctx.lineTo(0, size * 1.05);
  ctx.stroke();
}

function drawRedPetal(ctx: CanvasRenderingContext2D, size: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  // Soft tapered red petal silhouette with gentle tip notch
  ctx.moveTo(-size * 0.85, 0);
  ctx.bezierCurveTo(
    -size * 0.45,
    -size * 0.65,
    size * 0.55,
    -size * 0.62,
    size * 0.88,
    -size * 0.08
  );
  ctx.quadraticCurveTo(size * 0.62, 0, size * 0.88, size * 0.1);
  ctx.bezierCurveTo(
    size * 0.52,
    size * 0.64,
    -size * 0.45,
    size * 0.62,
    -size * 0.85,
    0
  );
  ctx.closePath();
  ctx.fill();

  // Subtle crimson highlight
  ctx.fillStyle = 'rgba(245, 140, 146, 0.22)';
  ctx.beginPath();
  ctx.ellipse(-size * 0.08, -size * 0.12, size * 0.42, size * 0.16, -0.15, 0, Math.PI * 2);
  ctx.fill();
}

interface DeskAtmosphereProps {
  paused?: boolean;
}

export function DeskAtmosphere({ paused = false }: DeskAtmosphereProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const foliage: FoliageParticle[] = Array.from({ length: 34 }, () =>
      spawnFoliage(true)
    );
    const windStreaks: WindStreak[] = Array.from({ length: 9 }, () =>
      spawnWindStreak(true)
    );
    const mistMotes: MistMote[] = Array.from({ length: 18 }, () =>
      spawnMistMote()
    );

    let renderScale = computeRenderScale();
    const syncCanvasResolution = () => {
      renderScale = computeRenderScale();
      const targetW = Math.round(STAGE_W * renderScale);
      const targetH = Math.round(STAGE_H * renderScale);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
    };

    syncCanvasResolution();

    let animId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const drawFrame = (dt: number) => {
      elapsed += dt;
      ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
      ctx.clearRect(0, 0, STAGE_W, STAGE_H);

      // Periodic autumn wind gusts outside the window
      const gust =
        0.72 +
        0.38 * Math.sin(elapsed * 0.48) +
        0.28 * Math.sin(elapsed * 1.18 + 1.4);

      // 1. WINDOW LAYER (clipped strictly to glass panes, behind wooden mullions)
      ctx.save();
      ctx.beginPath();
      for (const [px, py, pw, ph] of WINDOW_PANES) {
        ctx.rect(px, py, pw, ph);
      }
      ctx.clip();

      // 1a-0. Slow creeping Silent Hill fog banks drifting outside the window
      const fogBands = [
        { baseY: 625, rx: 420, ry: 120, speed: 12, phase: 0.4, alpha: 0.11 },
        { baseY: 545, rx: 360, ry: 95, speed: -9, phase: 2.3, alpha: 0.08 },
        { baseY: 430, rx: 480, ry: 110, speed: 7, phase: 4.1, alpha: 0.055 },
      ];
      for (const fb of fogBands) {
        const cx =
          720 +
          Math.sin(elapsed * 0.09 + fb.phase) * 260 +
          ((elapsed * fb.speed) % 1600) * 0.15;
        const cy = fb.baseY + Math.cos(elapsed * 0.14 + fb.phase) * 14;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(1, fb.ry / fb.rx);
        const fogGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, fb.rx);
        fogGrad.addColorStop(0, `rgba(156, 146, 148, ${fb.alpha.toFixed(3)})`);
        fogGrad.addColorStop(0.55, `rgba(128, 118, 122, ${(fb.alpha * 0.45).toFixed(3)})`);
        fogGrad.addColorStop(1, 'rgba(110, 100, 104, 0)');
        ctx.fillStyle = fogGrad;
        ctx.beginPath();
        ctx.arc(0, 0, fb.rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 1a. Wind streaks sweeping across window glass
      for (let i = 0; i < windStreaks.length; i++) {
        const s = windStreaks[i];
        s.life += dt;
        s.x += s.speed * (0.75 + gust * 0.45) * dt;
        s.y += 14 * dt;

        const t = s.life / s.duration;
        if (t >= 1 || s.x - s.length > 1380) {
          windStreaks[i] = spawnWindStreak(false);
          continue;
        }

        const fade = Math.sin(t * Math.PI);
        const alpha = s.maxAlpha * 0.72 * fade * (0.65 + gust * 0.4);
        const grad = ctx.createLinearGradient(s.x - s.length, s.y, s.x, s.y);
        grad.addColorStop(0, 'rgba(176, 162, 158, 0)');
        grad.addColorStop(0.45, `rgba(176, 162, 158, ${alpha.toFixed(3)})`);
        grad.addColorStop(0.85, `rgba(188, 176, 172, ${(alpha * 0.85).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(188, 176, 172, 0)');

        ctx.strokeStyle = grad;
        ctx.lineWidth = s.thickness;
        ctx.lineCap = 'round';
        ctx.beginPath();
        const steps = 16;
        for (let k = 0; k <= steps; k++) {
          const frac = k / steps;
          const x = s.x - s.length * (1 - frac);
          const y =
            s.y +
            Math.sin(x * s.freq + s.phase + elapsed * 1.6) * s.amp +
            frac * 18;
          if (k === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // 1b. Subtle mist motes drifting outside
      for (const m of mistMotes) {
        m.x += m.vx * gust * dt;
        m.y += (m.vy + Math.sin(elapsed * 1.2 + m.phase) * 6) * dt;
        if (m.x > 1365) {
          m.x = 88;
          m.y = rand(20, 680);
        }
        if (m.y > 690) m.y = 20;
        if (m.y < 10) m.y = 680;

        ctx.fillStyle = `rgba(180, 166, 162, ${(m.alpha * 0.75 * (0.7 + 0.3 * Math.sin(elapsed * 2 + m.phase))).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 1c. Falling red petals & crimson autumn maple leaves from the tree
      for (let i = 0; i < foliage.length; i++) {
        const p = foliage[i];
        p.swayPhase += dt * (1.2 + p.depth * 0.5);
        p.flipPhase += dt * p.flipSpeed;
        p.rot += p.vRot * dt;

        const windPush = p.vx * (0.65 + gust * 0.7);
        const swayX = Math.sin(p.swayPhase) * p.swayAmp;
        p.x += (windPush + swayX) * dt;
        p.y += (p.vy + Math.cos(p.swayPhase * 1.3) * 8) * dt;

        if (p.y > 708 || p.x > 1385) {
          foliage[i] = spawnFoliage(false);
          continue;
        }

        const bottomFade = p.y > 640 ? Math.max(0, (696 - p.y) / 56) : 1;
        const alpha = p.alpha * bottomFade;
        if (alpha <= 0.01) continue;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, 0.42 + 0.58 * Math.abs(Math.cos(p.flipPhase)));
        ctx.globalAlpha = alpha;

        if (p.kind === 'leaf') {
          drawMapleLeaf(ctx, p.size, p.color);
        } else {
          drawRedPetal(ctx, p.size, p.color);
        }

        ctx.restore();
      }

      ctx.restore();
    };

    const handleResize = () => {
      syncCanvasResolution();
      if (prefersReducedMotion) {
        drawFrame(0);
      }
    };
    window.addEventListener('resize', handleResize);

    if (prefersReducedMotion) {
      drawFrame(0.016);
      return () => window.removeEventListener('resize', handleResize);
    }

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (!pausedRef.current) {
        drawFrame(dt);
      }
      animId = window.requestAnimationFrame(tick);
    };

    animId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={STAGE_W}
      height={STAGE_H}
      className={styles.canvas}
      aria-hidden="true"
    />
  );
}
