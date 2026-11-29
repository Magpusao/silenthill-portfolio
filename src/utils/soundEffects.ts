export type SoundEffectType =
  | 'click'
  | 'confirm'
  | 'back'
  | 'denied'
  | 'tab'
  | 'toggle';

const SFX_STORAGE_KEY = 'silenthill-sfx-enabled';

interface AudioEngine {
  ctx: AudioContext;
  dryBus: GainNode;
  wetBus: GainNode;
}

let engine: AudioEngine | null = null;
let sfxEnabled = loadInitialSfxEnabled();
const listeners = new Set<(enabled: boolean) => void>();

function loadInitialSfxEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const saved = window.localStorage.getItem(SFX_STORAGE_KEY);
    return saved === null ? true : saved === 'true';
  } catch {
    return true;
  }
}

/**
 * Generates a dark, metallic corridor impulse response for haunting PS2-era echo.
 */
function createHauntingImpulse(ctx: AudioContext, duration = 0.95): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < length; i++) {
      const t = i / length;
      const decay = Math.pow(1 - t, 2.6);
      const flutter = 0.8 + 0.2 * Math.sin(i * 0.045 + ch * 1.3);
      const white = Math.random() * 2 - 1;
      lp = lp * 0.65 + white * 0.35;
      data[i] = lp * decay * flutter;
    }
  }

  return buffer;
}

function getAudioEngine(): AudioEngine | null {
  if (typeof window === 'undefined') return null;
  if (!engine) {
    const AudioContextCtor =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextCtor) return null;

    const ctx = new AudioContextCtor();

    // Gentle limiter so loud chimes + echo never clip even on rapid clicks
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -10;
    compressor.knee.value = 12;
    compressor.ratio.value = 6;
    compressor.attack.value = 0.002;
    compressor.release.value = 0.12;
    compressor.connect(ctx.destination);

    // Master bus — clearly audible above background music
    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.95;

    const masterFilter = ctx.createBiquadFilter();
    masterFilter.type = 'lowpass';
    masterFilter.frequency.value = 6200;

    masterFilter.connect(masterGain);
    masterGain.connect(compressor);

    // Dry path
    const dryBus = ctx.createGain();
    dryBus.gain.value = 1.0;
    dryBus.connect(masterFilter);

    // Haunting metallic reverb path
    const convolver = ctx.createConvolver();
    convolver.buffer = createHauntingImpulse(ctx, 0.95);

    const wetFilter = ctx.createBiquadFilter();
    wetFilter.type = 'bandpass';
    wetFilter.frequency.value = 1800;
    wetFilter.Q.value = 0.55;

    const wetBus = ctx.createGain();
    wetBus.gain.value = 0.72;

    wetBus.connect(convolver);
    convolver.connect(wetFilter);
    wetFilter.connect(masterFilter);

    engine = { ctx, dryBus, wetBus };
  }

  return engine;
}

/**
 * Unlocks / resumes the Web Audio context early (e.g. on pointerdown) so
 * subsequent clicks fire with zero latency.
 */
export function unlockAudioEngine(): void {
  const eng = getAudioEngine();
  if (eng && eng.ctx.state === 'suspended') {
    eng.ctx.resume().catch(() => {});
  }
}

export function isSfxEnabled(): boolean {
  return sfxEnabled;
}

export function setSfxEnabled(enabled: boolean): void {
  if (sfxEnabled === enabled) return;
  sfxEnabled = enabled;
  try {
    window.localStorage.setItem(SFX_STORAGE_KEY, String(enabled));
  } catch {
    // Ignore storage errors in restricted environments
  }
  listeners.forEach((listener) => listener(sfxEnabled));
}

export function toggleSfxEnabled(): boolean {
  const next = !sfxEnabled;
  setSfxEnabled(next);
  if (next) {
    playSoundEffect('toggle');
  }
  return next;
}

export function subscribeSfxEnabled(
  listener: (enabled: boolean) => void
): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Plays a single metallic / resonant partial routed to both dry and haunting echo buses.
 */
function playPartial(
  eng: AudioEngine,
  options: {
    type: OscillatorType;
    startFreq: number;
    endFreq?: number;
    startTime: number;
    duration: number;
    peakGain: number;
    attack?: number;
    reverbSend?: number;
  }
) {
  const {
    type,
    startFreq,
    endFreq,
    startTime,
    duration,
    peakGain,
    attack = 0.003,
    reverbSend = 0.75,
  } = options;

  const { ctx, dryBus, wetBus } = eng;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(startFreq, startTime);
  if (endFreq !== undefined && endFreq !== startFreq) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(20, endFreq),
      startTime + duration
    );
  }

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(peakGain, startTime + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(gain);
  gain.connect(dryBus);

  if (reverbSend > 0) {
    const send = ctx.createGain();
    send.gain.value = reverbSend;
    gain.connect(send);
    send.connect(wetBus);
  }

  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

/**
 * Plays a filtered radio-static burst / crackle (pocket radio texture).
 */
function playRadioStatic(
  eng: AudioEngine,
  options: {
    startTime: number;
    duration: number;
    peakGain: number;
    centerFreq: number;
    q?: number;
    crackle?: boolean;
    reverbSend?: number;
  }
) {
  const {
    startTime,
    duration,
    peakGain,
    centerFreq,
    q = 1.0,
    crackle = false,
    reverbSend = 0.45,
  } = options;

  const { ctx, dryBus, wetBus } = eng;
  const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < sampleCount; i++) {
    const t = i / sampleCount;
    const env = Math.pow(1 - t, 1.5);
    let sample = Math.random() * 2 - 1;
    if (crackle && Math.random() > 0.84) {
      sample *= 2.2;
    }
    data[i] = Math.max(-1, Math.min(1, sample * env));
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(centerFreq, startTime);
  filter.Q.setValueAtTime(q, startTime);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(peakGain, startTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(dryBus);

  if (reverbSend > 0) {
    const send = ctx.createGain();
    send.gain.value = reverbSend;
    gain.connect(send);
    send.connect(wetBus);
  }

  noise.start(startTime);
  noise.stop(startTime + duration + 0.02);
}

function scheduleSound(eng: AudioEngine, type: SoundEffectType): void {
  const now = eng.ctx.currentTime + 0.005;

  switch (type) {
    case 'confirm': {
      // Iconic SH2 metallic glass/bell confirm chime with eerie detuned overtone & echo
      playRadioStatic(eng, {
        startTime: now,
        duration: 0.04,
        peakGain: 0.32,
        centerFreq: 2500,
        q: 1.1,
        crackle: true,
        reverbSend: 0.6,
      });

      // Fundamental cold steel tone (D5)
      playPartial(eng, {
        type: 'sine',
        startFreq: 587.33,
        endFreq: 584,
        startTime: now,
        duration: 0.5,
        peakGain: 0.55,
        attack: 0.004,
        reverbSend: 1.0,
      });

      // Slightly detuned twin for eerie metallic beating
      playPartial(eng, {
        type: 'triangle',
        startFreq: 591.5,
        endFreq: 588.5,
        startTime: now + 0.004,
        duration: 0.42,
        peakGain: 0.34,
        attack: 0.005,
        reverbSend: 0.95,
      });

      // Inharmonic bell partial (~2.75x) for that haunting PS2 chime shimmer
      playPartial(eng, {
        type: 'sine',
        startFreq: 1618,
        endFreq: 1605,
        startTime: now + 0.006,
        duration: 0.36,
        peakGain: 0.26,
        attack: 0.003,
        reverbSend: 1.0,
      });

      // Minor-sixth haunting follow-up shimmer (Bb5)
      playPartial(eng, {
        type: 'sine',
        startFreq: 932.33,
        endFreq: 926,
        startTime: now + 0.06,
        duration: 0.52,
        peakGain: 0.36,
        attack: 0.012,
        reverbSend: 1.0,
      });
      break;
    }

    case 'back': {
      // Eerie descending hollow metallic chime + dark radio hiss
      playRadioStatic(eng, {
        startTime: now,
        duration: 0.055,
        peakGain: 0.3,
        centerFreq: 1500,
        q: 1.0,
        reverbSend: 0.6,
      });

      // Descending minor/tritone interval (F4 -> B3)
      playPartial(eng, {
        type: 'triangle',
        startFreq: 349.23,
        endFreq: 334,
        startTime: now,
        duration: 0.22,
        peakGain: 0.48,
        attack: 0.004,
        reverbSend: 0.85,
      });

      playPartial(eng, {
        type: 'sine',
        startFreq: 246.94,
        endFreq: 228,
        startTime: now + 0.055,
        duration: 0.38,
        peakGain: 0.52,
        attack: 0.006,
        reverbSend: 1.0,
      });

      playPartial(eng, {
        type: 'sine',
        startFreq: 1046,
        endFreq: 980,
        startTime: now,
        duration: 0.2,
        peakGain: 0.16,
        attack: 0.003,
        reverbSend: 0.9,
      });
      break;
    }

    case 'denied': {
      // Locked rusty door clunk + raspy pocket-radio static burst ("No Options")
      playRadioStatic(eng, {
        startTime: now,
        duration: 0.2,
        peakGain: 0.52,
        centerFreq: 1850,
        q: 0.85,
        crackle: true,
        reverbSend: 0.75,
      });

      // Heavy hollow metallic thud
      playPartial(eng, {
        type: 'sawtooth',
        startFreq: 122,
        endFreq: 72,
        startTime: now,
        duration: 0.16,
        peakGain: 0.45,
        attack: 0.002,
        reverbSend: 0.8,
      });

      // Dissonant metallic rattle
      playPartial(eng, {
        type: 'triangle',
        startFreq: 215,
        endFreq: 165,
        startTime: now + 0.06,
        duration: 0.18,
        peakGain: 0.38,
        attack: 0.003,
        reverbSend: 0.85,
      });
      break;
    }

    case 'tab': {
      // Crisp dark SH2 cursor move — hollow metallic tick + micro radio static
      playRadioStatic(eng, {
        startTime: now,
        duration: 0.03,
        peakGain: 0.32,
        centerFreq: 2800,
        q: 1.2,
        crackle: true,
        reverbSend: 0.5,
      });

      playPartial(eng, {
        type: 'triangle',
        startFreq: 880,
        endFreq: 830,
        startTime: now,
        duration: 0.12,
        peakGain: 0.4,
        attack: 0.002,
        reverbSend: 0.8,
      });

      playPartial(eng, {
        type: 'sine',
        startFreq: 2380,
        endFreq: 2290,
        startTime: now,
        duration: 0.09,
        peakGain: 0.18,
        attack: 0.002,
        reverbSend: 0.85,
      });
      break;
    }

    case 'toggle': {
      // Analog CRT / cassette switch click with metallic spring ping
      playRadioStatic(eng, {
        startTime: now,
        duration: 0.036,
        peakGain: 0.4,
        centerFreq: 2200,
        q: 1.0,
        crackle: true,
        reverbSend: 0.55,
      });

      playPartial(eng, {
        type: 'triangle',
        startFreq: 420,
        endFreq: 560,
        startTime: now,
        duration: 0.1,
        peakGain: 0.42,
        attack: 0.002,
        reverbSend: 0.75,
      });

      playPartial(eng, {
        type: 'sine',
        startFreq: 1480,
        endFreq: 1440,
        startTime: now + 0.008,
        duration: 0.14,
        peakGain: 0.2,
        attack: 0.002,
        reverbSend: 0.9,
      });
      break;
    }

    case 'click':
    default: {
      // Dark metallic resonant tap + subtle radio crackle & haunting tail
      playRadioStatic(eng, {
        startTime: now,
        duration: 0.035,
        peakGain: 0.35,
        centerFreq: 2400,
        q: 1.1,
        crackle: true,
        reverbSend: 0.55,
      });

      playPartial(eng, {
        type: 'triangle',
        startFreq: 523.25,
        endFreq: 492,
        startTime: now,
        duration: 0.18,
        peakGain: 0.46,
        attack: 0.002,
        reverbSend: 0.85,
      });

      playPartial(eng, {
        type: 'sine',
        startFreq: 1442,
        endFreq: 1405,
        startTime: now + 0.003,
        duration: 0.2,
        peakGain: 0.22,
        attack: 0.002,
        reverbSend: 0.95,
      });
      break;
    }
  }
}

/**
 * Synthesizes Silent Hill 2 / PS2-inspired eerie menu sound effects:
 * metallic resonant chimes, haunting corridor echo, and dark radio static clicks.
 */
export function playSoundEffect(type: SoundEffectType = 'click'): void {
  if (!sfxEnabled) return;

  const eng = getAudioEngine();
  if (!eng) return;

  if (eng.ctx.state === 'suspended') {
    eng.ctx
      .resume()
      .then(() => {
        scheduleSound(eng, type);
      })
      .catch(() => {});
    return;
  }

  scheduleSound(eng, type);
}
