import { useCallback, useEffect, useRef, useState } from 'react';
import styles from './BackgroundMusic.module.css';

interface YTPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  setVolume: (volume: number) => void;
  getPlayerState: () => number;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  destroy: () => void;
}

interface YTPlayerEvent {
  target: YTPlayer;
  data?: number;
}

interface YTNamespace {
  Player: new (
    element: HTMLElement | HTMLIFrameElement,
    options: {
      events?: {
        onReady?: (event: YTPlayerEvent) => void;
        onStateChange?: (event: YTPlayerEvent) => void;
        onError?: (event: YTPlayerEvent) => void;
      };
    }
  ) => YTPlayer;
  PlayerState: {
    UNSTARTED: -1;
    ENDED: 0;
    PLAYING: 1;
    PAUSED: 2;
    BUFFERING: 3;
    CUED: 5;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<YTNamespace> | null = null;

function loadYouTubeIframeAPI(): Promise<YTNamespace> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window is not available'));
  }

  if (window.YT?.Player) {
    return Promise.resolve(window.YT);
  }

  if (ytApiPromise) {
    return ytApiPromise;
  }

  ytApiPromise = new Promise<YTNamespace>((resolve, reject) => {
    const previousCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previousCallback?.();
      if (window.YT?.Player) {
        resolve(window.YT);
      } else {
        reject(new Error('YouTube IFrame API failed to initialize'));
      }
    };

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    if (!existingScript) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => {
        ytApiPromise = null;
        reject(new Error('Failed to load YouTube IFrame API script'));
      };
      document.head.appendChild(script);
    }
  });

  return ytApiPromise;
}

function buildEmbedUrl(videoId: string): string {
  const params = new URLSearchParams({
    enablejsapi: '1',
    autoplay: '1',
    mute: '1',
    loop: '1',
    playlist: videoId,
    controls: '0',
    disablekb: '1',
    fs: '0',
    iv_load_policy: '3',
    modestbranding: '1',
    playsinline: '1',
    rel: '0',
  });

  if (window.location.origin && window.location.origin !== 'null') {
    params.set('origin', window.location.origin);
  }

  return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
}

interface BackgroundMusicProps {
  videoId?: string;
  defaultVolume?: number;
}

export function BackgroundMusic({
  videoId = 'TkGALUCgEw0',
  defaultVolume = 50,
}: BackgroundMusicProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const isReadyRef = useRef(false);
  const userPausedRef = useRef(false);
  const wantsAudioRef = useRef(false);
  const volumeRef = useRef(defaultVolume);

  const [isAudible, setIsAudible] = useState(false);
  const [volume, setVolume] = useState(defaultVolume);

  useEffect(() => {
    volumeRef.current = volume;
  }, [volume]);

  const unmuteAndPlay = useCallback(() => {
    const player = playerRef.current;
    if (!player || !isReadyRef.current) return;
    try {
      if (volumeRef.current > 0) {
        player.unMute();
        player.setVolume(volumeRef.current);
      } else {
        player.mute();
      }
      player.playVideo();
      setIsAudible(volumeRef.current > 0);
    } catch {
      // Ignore transient player state errors
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const host = hostRef.current;
    if (!host) return;

    isReadyRef.current = false;
    host.innerHTML = '';

    loadYouTubeIframeAPI()
      .then((YT) => {
        if (cancelled) return;

        // Build the <iframe> explicitly after YT API is ready so the postMessage
        // handshake never races, while setting required size, allow, and referrerPolicy.
        const iframe = document.createElement('iframe');
        iframe.id = 'yt-bgm-player';
        iframe.src = buildEmbedUrl(videoId);
        iframe.width = '240';
        iframe.height = '240';
        iframe.title = 'Background music player';
        iframe.allow =
          'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
        iframe.referrerPolicy = 'strict-origin-when-cross-origin';
        iframe.setAttribute('frameborder', '0');
        iframe.tabIndex = -1;
        host.appendChild(iframe);

        const player = new YT.Player(iframe, {
          events: {
            onReady: (event) => {
              if (cancelled) return;
              playerRef.current = event.target;
              isReadyRef.current = true;
              event.target.setVolume(volumeRef.current);

              if (userPausedRef.current) {
                event.target.pauseVideo();
                setIsAudible(false);
              } else if (wantsAudioRef.current) {
                if (volumeRef.current > 0) {
                  event.target.unMute();
                  event.target.setVolume(volumeRef.current);
                }
                event.target.playVideo();
                setIsAudible(volumeRef.current > 0);
              } else {
                // Start muted immediately so audio is buffered & ready on first click
                event.target.mute();
                event.target.playVideo();
              }
            },
            onStateChange: (event) => {
              if (cancelled) return;
              const state = event.data;
              if (state === YT.PlayerState.PLAYING) {
                const muted = event.target.isMuted?.() ?? true;
                setIsAudible(!muted && volumeRef.current > 0);
              } else if (state === YT.PlayerState.PAUSED) {
                setIsAudible(false);
              } else if (state === YT.PlayerState.ENDED) {
                event.target.seekTo(0, true);
                event.target.playVideo();
              }
            },
            onError: (event) => {
              console.warn('[BackgroundMusic] YouTube player error:', event.data);
              setIsAudible(false);
            },
          },
        });

        playerRef.current = player;
      })
      .catch((err) => {
        console.warn('[BackgroundMusic] Failed to load YouTube API:', err);
      });

    return () => {
      cancelled = true;
      isReadyRef.current = false;
      const player = playerRef.current;
      playerRef.current = null;
      if (player) {
        try {
          player.destroy();
        } catch {
          // Ignore teardown errors during React StrictMode double-mount
        }
      }
      host.innerHTML = '';
    };
  }, [videoId]);

  // Unmute & play on the first click or keydown anywhere on the page
  useEffect(() => {
    if (isAudible) return;

    const handleUserGesture = (event: Event) => {
      if (userPausedRef.current) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('[data-bgm-control="true"]')) return;
      wantsAudioRef.current = true;
      unmuteAndPlay();
    };

    window.addEventListener('click', handleUserGesture, { capture: true });
    window.addEventListener('keydown', handleUserGesture, { capture: true });

    return () => {
      window.removeEventListener('click', handleUserGesture, { capture: true });
      window.removeEventListener('keydown', handleUserGesture, {
        capture: true,
      });
    };
  }, [isAudible, unmuteAndPlay]);

  const handleToggle = () => {
    if (isAudible) {
      userPausedRef.current = true;
      wantsAudioRef.current = false;
      const player = playerRef.current;
      if (player && isReadyRef.current) {
        try {
          player.pauseVideo();
        } catch {
          // Ignore transient errors
        }
      }
      setIsAudible(false);
    } else {
      userPausedRef.current = false;
      wantsAudioRef.current = true;
      if (volumeRef.current === 0) {
        setVolume(defaultVolume);
        volumeRef.current = defaultVolume;
      }
      unmuteAndPlay();
    }
  };

  const handleVolumeChange = (nextVolume: number) => {
    setVolume(nextVolume);
    volumeRef.current = nextVolume;
    const player = playerRef.current;
    if (!player || !isReadyRef.current) return;

    try {
      if (nextVolume === 0) {
        player.mute();
        setIsAudible(false);
      } else {
        userPausedRef.current = false;
        wantsAudioRef.current = true;
        player.unMute();
        player.setVolume(nextVolume);
        player.playVideo();
        setIsAudible(true);
      }
    } catch {
      // Ignore transient errors
    }
  };

  return (
    <>
      <div
        ref={hostRef}
        className={styles.hiddenPlayer}
        aria-hidden="true"
      />

      <aside
        className={styles.dock}
        data-bgm-control="true"
        aria-label="Background music controls"
      >
        <button
          type="button"
          className={`${styles.toggleButton} ${isAudible ? styles.playing : ''}`}
          onClick={handleToggle}
          aria-pressed={isAudible}
          aria-label={isAudible ? 'Mute background music' : 'Play background music'}
          title="La petite fille de la mer — Vangelis"
          data-sfx="toggle"
        >
          <span className={styles.bars} aria-hidden="true">
            <span className={styles.bar} />
            <span className={styles.bar} />
            <span className={styles.bar} />
          </span>
          <span className={styles.label}>
            {isAudible ? 'BGM ON' : 'BGM OFF'}
          </span>
        </button>

        <div className={styles.volumeWrap}>
          <input
            type="range"
            min={0}
            max={100}
            value={volume}
            onChange={(e) => handleVolumeChange(Number(e.target.value))}
            className={styles.volumeSlider}
            aria-label="Background music volume"
          />
        </div>
      </aside>
    </>
  );
}
