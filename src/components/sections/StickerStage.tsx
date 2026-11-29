import { useEffect, useState, type CSSProperties } from 'react';
import imgDemobulldog from '@/assets/images/projects/stickers/demobulldog.png';
import imgEcollectHighfive from '@/assets/images/projects/stickers/ecollect-highfive.png';
import imgEcollectMascot from '@/assets/images/projects/stickers/ecollect-mascot.png';
import imgBlockyGameover from '@/assets/images/projects/stickers/blocky-gameover.png';
import imgBlockyCone from '@/assets/images/projects/stickers/blocky-cone.png';
import type { StickerPackId } from '@/types/portfolio';
import styles from './StickerStage.module.css';

interface StickerItem {
  id: string;
  label: string;
  caption: string;
  src: string;
}

interface StickerPackConfig {
  badgeText: string;
  glow: string;
  accent: string;
  stickers: readonly StickerItem[];
}

const STICKER_PACKS: Record<StickerPackId, StickerPackConfig> = {
  demobulldog: {
    badgeText: 'STRANGER THINGS · EVENT STICKER',
    glow: 'rgba(218, 68, 83, 0.2)',
    accent: '#f0c438',
    stickers: [
      {
        id: 'demobulldog',
        label: 'Demobulldog',
        caption: 'Student Council event sticker — Stranger Things theme',
        src: imgDemobulldog,
      },
    ],
  },
  ecollect: {
    badgeText: 'HACKATHON BOOTH · 2 STICKERS',
    glow: 'rgba(138, 206, 62, 0.18)',
    accent: '#9bd646',
    stickers: [
      {
        id: 'ecollect-highfive',
        label: '01 · Team High-Five',
        caption: 'Ecollect smart bin mascot celebrating with a teammate',
        src: imgEcollectHighfive,
      },
      {
        id: 'ecollect-mascot',
        label: '02 · Ecollect Mascot',
        caption: 'Kawaii Ecollect booth sticker for the hackathon',
        src: imgEcollectMascot,
      },
    ],
  },
  blocky: {
    badgeText: 'JBECP MASCOT · 2 STICKERS',
    glow: 'rgba(186, 64, 92, 0.2)',
    accent: '#d9768d',
    stickers: [
      {
        id: 'blocky-gameover',
        label: '01 · Game Over',
        caption: 'JBECP mascot Blocky crying over a Tetris Game Over',
        src: imgBlockyGameover,
      },
      {
        id: 'blocky-cone',
        label: '02 · Blocky Peek',
        caption: 'Smiling Blocky mascot sticker for JBECP',
        src: imgBlockyCone,
      },
    ],
  },
};

interface StickerStageProps {
  packId: StickerPackId;
  mode: 'preview' | 'interactive';
}

export function StickerStage({ packId, mode }: StickerStageProps) {
  const pack = STICKER_PACKS[packId];
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [showDieCut, setShowDieCut] = useState(true);
  const [popCount, setPopCount] = useState(0);

  useEffect(() => {
    setSelectedIndex(0);
    setPopCount(0);
  }, [packId]);

  const activeSticker = pack.stickers[selectedIndex] ?? pack.stickers[0];

  const themeVars = {
    '--sticker-glow': pack.glow,
    '--sticker-accent': pack.accent,
  } as CSSProperties;

  if (mode === 'preview') {
    const isSingle = pack.stickers.length === 1;
    return (
      <div className={styles.previewArena} style={themeVars}>
        <div className={styles.dotGrid} aria-hidden="true" />
        <div className={styles.previewBadge}>
          <span className={styles.statusDot} />
          {pack.badgeText}
        </div>
        <div className={styles.previewPack}>
          {isSingle ? (
            <img
              src={pack.stickers[0].src}
              alt={pack.stickers[0].label}
              className={`${styles.previewStickerSingle} ${styles.dieCut}`}
              draggable={false}
            />
          ) : (
            pack.stickers.map((sticker, idx) => (
              <img
                key={sticker.id}
                src={sticker.src}
                alt={sticker.label}
                className={`${styles.previewStickerPair} ${styles.dieCut} ${
                  idx === 0 ? styles.previewStickerLeft : styles.previewStickerRight
                }`}
                draggable={false}
              />
            ))
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.interactiveRoot} style={themeVars}>
      <div
        className={styles.interactiveArena}
        onClick={() => setPopCount((prev) => prev + 1)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setPopCount((prev) => prev + 1);
          }
        }}
        aria-label="Click sticker to bounce"
      >
        <div className={styles.dotGrid} aria-hidden="true" />
        <div className={styles.arenaHud}>
          <span className={styles.hudPill}>
            <span className={styles.statusDot} />
            {activeSticker.label.toUpperCase()}
          </span>
          <span className={styles.hudHint}>Click sticker to pop</span>
        </div>

        <div
          key={`${activeSticker.id}-${popCount}`}
          className={`${styles.interactiveStickerWrap} ${popCount > 0 ? styles.popBounce : ''}`}
        >
          <img
            src={activeSticker.src}
            alt={activeSticker.label}
            className={`${styles.interactiveSticker} ${showDieCut ? styles.dieCut : styles.rawArt}`}
            draggable={false}
          />
        </div>
      </div>

      <div className={styles.controlBar}>
        <span className={styles.captionText}>{activeSticker.caption}</span>
        <button
          type="button"
          className={`${styles.toggleBtn} ${showDieCut ? styles.toggleBtnActive : ''}`}
          onClick={() => setShowDieCut((prev) => !prev)}
        >
          {showDieCut ? 'Die-Cut Border: ON' : 'Die-Cut Border: OFF'}
        </button>
      </div>

      {pack.stickers.length > 1 && (
        <div className={styles.packStrip} aria-label="Sticker pack selector">
          {pack.stickers.map((sticker, idx) => {
            const isCurrent = idx === selectedIndex;
            return (
              <button
                key={sticker.id}
                type="button"
                className={`${styles.packCell} ${isCurrent ? styles.packCellActive : ''}`}
                onClick={() => {
                  setSelectedIndex(idx);
                  setPopCount((prev) => prev + 1);
                }}
              >
                <img
                  src={sticker.src}
                  alt={sticker.label}
                  className={styles.packThumb}
                  draggable={false}
                />
                <span>{sticker.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
