import { useState } from 'react';
import { PORTFOLIO_DATA } from '@/data/portfolioData';
import { PixelCharacterStage } from './PixelCharacterStage';
import { PixelCreatureStage } from './PixelCreatureStage';
import { StickerStage } from './StickerStage';
import styles from './SectionPanels.module.css';

interface ProjectsPanelProps {
  onBack: () => void;
}

export function ProjectsPanel({ onBack }: ProjectsPanelProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const activeProject = PORTFOLIO_DATA.projects[activeIndex];
  const isPixelCharacter = activeProject.kind === 'pixel-character';
  const isPixelCreature = activeProject.kind === 'pixel-creature' && Boolean(activeProject.creatureId);
  const isStickerPack = activeProject.kind === 'sticker-pack' && Boolean(activeProject.stickerPackId);
  const isInteractiveSprite = isPixelCharacter || isPixelCreature;

  return (
    <article className={styles.panel}>
      <header className={styles.panelHeader}>
        <button type="button" className={styles.backButton} onClick={onBack} data-sfx="back">
          ← Menu
        </button>
        <h2 className={styles.panelTitle}>Projects</h2>
        <span className={styles.projectCounter}>
          {String(activeIndex + 1).padStart(2, '0')} / {String(PORTFOLIO_DATA.projects.length).padStart(2, '0')}
        </span>
      </header>

      <div className={styles.projectShowcase}>
        {/* Locomotive-inspired interactive editorial index list */}
        <ul className={styles.projectIndexList} role="listbox" aria-label="Project list">
          {PORTFOLIO_DATA.projects.map((project, idx) => {
            const isActive = idx === activeIndex;
            return (
              <li
                key={project.id}
                style={{ animationDelay: `${idx * 65}ms` }}
                className={styles.projectIndexItem}
              >
                <button
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  className={`${styles.projectIndexRow} ${isActive ? styles.projectIndexRowActive : ''}`}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onFocus={() => setActiveIndex(idx)}
                  onClick={() => setActiveIndex(idx)}
                  data-sfx="tab"
                >
                  <span className={styles.projectIndexNum}>{String(idx + 1).padStart(2, '0')}</span>
                  <span className={styles.projectIndexTitle}>{project.title}</span>
                  <span className={styles.projectIndexArrow} aria-hidden="true">
                    →
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        {/* Unseen Studio / Vucko-inspired animated design preview stage */}
        <section
          key={activeProject.id}
          className={styles.projectStage}
          aria-live="polite"
        >
          <button
            type="button"
            className={`${styles.designFrame} ${activeProject.isFullPage ? styles.designFrameScrollable : ''}`}
            onClick={() => setExpanded(true)}
            data-sfx="confirm"
            aria-label={
              isInteractiveSprite
                ? `Play interactive ${activeProject.title} animation`
                : isStickerPack
                  ? `Inspect ${activeProject.title} sticker pack`
                  : `Inspect ${activeProject.title} full design`
            }
          >
            {isPixelCharacter ? (
              <PixelCharacterStage mode="preview" />
            ) : isPixelCreature && activeProject.creatureId ? (
              <PixelCreatureStage creature={activeProject.creatureId} mode="preview" />
            ) : isStickerPack && activeProject.stickerPackId ? (
              <StickerStage packId={activeProject.stickerPackId} mode="preview" />
            ) : (
              <img
                src={activeProject.image}
                alt={`${activeProject.title} UI/UX design preview`}
                className={styles.designImage}
              />
            )}
            <span className={styles.designHint}>
              {isPixelCharacter
                ? 'Click to play & control ↗'
                : isPixelCreature
                  ? 'Click to play & inspect ↗'
                  : isStickerPack
                    ? 'Click to inspect stickers ↗'
                    : activeProject.isFullPage
                      ? 'Hover to pan · Click to expand ↗'
                      : 'Click to expand ↗'}
            </span>
          </button>

          <div className={styles.stageBody}>
            <div className={styles.projectMeta}>
              <h3 className={styles.projectTitle}>{activeProject.title}</h3>
              <span className={styles.projectYear}>{activeProject.year}</span>
            </div>
            <p className={styles.projectRole}>{activeProject.role}</p>
            <p className={styles.projectSummary}>{activeProject.summary}</p>
            <div className={styles.projectFooter}>
              <div className={styles.stackList}>
                {activeProject.stack.map((tech) => (
                  <span key={tech} className={styles.stackTag}>
                    {tech}
                  </span>
                ))}
              </div>
              <button
                type="button"
                className={styles.projectLink}
                onClick={() => setExpanded(true)}
                data-sfx="confirm"
              >
                {isInteractiveSprite
                  ? 'Play Demo ↗'
                  : isStickerPack
                    ? 'View Stickers ↗'
                    : 'Full Design ↗'}
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Full scrollable design or interactive sprite lightbox inside the laptop viewport */}
      {expanded && (
        <div
          className={styles.lightboxBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label={`${activeProject.title} preview`}
          onClick={() => setExpanded(false)}
        >
          <div
            className={styles.lightboxCard}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.lightboxHeader}>
              <div>
                <h3 className={styles.lightboxTitle}>{activeProject.title}</h3>
                <p className={styles.lightboxSub}>{activeProject.role}</p>
              </div>
              <button
                type="button"
                className={styles.backButton}
                onClick={() => setExpanded(false)}
                data-sfx="back"
              >
                ✕ Close
              </button>
            </div>
            <div className={styles.lightboxScroll}>
              {isPixelCharacter ? (
                <PixelCharacterStage mode="interactive" />
              ) : isPixelCreature && activeProject.creatureId ? (
                <PixelCreatureStage creature={activeProject.creatureId} mode="interactive" />
              ) : isStickerPack && activeProject.stickerPackId ? (
                <StickerStage packId={activeProject.stickerPackId} mode="interactive" />
              ) : (
                <img
                  src={activeProject.image}
                  alt={`${activeProject.title} full page design`}
                  className={styles.lightboxImage}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
