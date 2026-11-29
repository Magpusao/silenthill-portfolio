import { useEffect, useState } from 'react';
import aboutPortrait from '@/assets/images/about-portrait.jpg';
import { PORTFOLIO_DATA } from '@/data/portfolioData';
import styles from './SectionPanels.module.css';

interface AboutPanelProps {
  onBack: () => void;
}

export function AboutPanel({ onBack }: AboutPanelProps) {
  const { about, ownerName, role } = PORTFOLIO_DATA;
  const [photoOpen, setPhotoOpen] = useState(false);

  useEffect(() => {
    if (!photoOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPhotoOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [photoOpen]);

  return (
    <article className={styles.panel}>
      <header className={styles.panelHeader}>
        <button type="button" className={styles.backButton} onClick={onBack} data-sfx="back">
          ← Menu
        </button>
        <h2 className={styles.panelTitle}>{about.heading}</h2>
      </header>

      <div className={styles.aboutIdentity}>
        <button
          type="button"
          className={styles.portraitButton}
          onClick={() => setPhotoOpen(true)}
          aria-label={`View ${ownerName} photo`}
          data-sfx="confirm"
        >
          <img
            src={aboutPortrait}
            alt={ownerName}
            className={styles.portraitImage}
            width={84}
            height={84}
            draggable={false}
          />
          <span className={styles.portraitZoomHint} aria-hidden="true">
            ↗
          </span>
        </button>
        <div className={styles.portraitCaption}>
          <span className={styles.portraitName}>{ownerName}</span>
          <span className={styles.portraitRole}>{role}</span>
        </div>
      </div>

      <div className={styles.prose}>
        {about.paragraphs.map((text) => (
          <p key={text}>{text}</p>
        ))}
      </div>

      <section className={styles.stackSection} aria-label={about.stackHeading}>
        <h3 className={styles.stackHeading}>{about.stackHeading}</h3>
        <div className={styles.skillGroups}>
          {about.skillGroups.map((group) => (
            <div key={group.category} className={styles.skillGroup}>
              <h4 className={styles.skillCategory}>{group.category}</h4>
              <div className={styles.skillList}>
                {group.items.map((skill) => (
                  <span key={skill} className={styles.skillTag}>
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
      {photoOpen && (
        <div
          className={styles.lightboxBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label={`${ownerName} photo`}
          onClick={() => setPhotoOpen(false)}
        >
          <div
            className={styles.portraitLightboxCard}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.lightboxHeader}>
              <div>
                <h3 className={styles.lightboxTitle}>{ownerName}</h3>
                <p className={styles.lightboxSub}>{role}</p>
              </div>
              <button
                type="button"
                className={styles.backButton}
                onClick={() => setPhotoOpen(false)}
                data-sfx="back"
              >
                ✕ Close
              </button>
            </div>
            <div className={styles.portraitLightboxBody}>
              <img
                src={aboutPortrait}
                alt={ownerName}
                className={styles.portraitLightboxImage}
                draggable={false}
              />
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
