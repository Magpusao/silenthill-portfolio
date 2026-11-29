import bgLaptop from '@/assets/images/bg-laptop.webp';
import { NAV_ITEMS } from '@/data/portfolioData';
import { MenuHome } from '@/components/sections/MenuHome';
import { AboutPanel } from '@/components/sections/AboutPanel';
import { ProjectsPanel } from '@/components/sections/ProjectsPanel';
import { ContactPanel } from '@/components/sections/ContactPanel';
import type { NavSectionId, TransitionPhase } from '@/types/portfolio';
import styles from './LaptopScene.module.css';

interface LaptopSceneProps {
  phase: TransitionPhase;
  activeSection: NavSectionId;
  onSelectSection: (section: NavSectionId) => void;
  onExitToDesk: () => void;
}

export function LaptopScene({
  phase,
  activeSection,
  onSelectSection,
  onExitToDesk,
}: LaptopSceneProps) {
  const motionClass =
    phase === 'entering-laptop'
      ? styles.entering
      : phase === 'exiting-laptop'
        ? styles.exiting
        : '';

  return (
    <section
      className={`${styles.scene} ${motionClass}`}
      aria-label="Portfolio laptop interface"
      data-node-id="9:22"
    >
      <div className={styles.zoomLayer}>
        <div className={styles.backgroundWrapper} data-node-id="9:20">
          <img
            src={bgLaptop}
            alt="Close-up pixel art laptop screen on wooden desk"
            className={styles.backgroundImage}
          />
        </div>

        {activeSection === 'home' && (
          <MenuHome
            phase={phase}
            onStart={() => onSelectSection('about')}
            onExit={onExitToDesk}
          />
        )}

        {activeSection !== 'home' && (
          <div className={styles.screenViewport}>
            <div className={styles.screenTopBar}>
              <button
                type="button"
                className={styles.navActionButton}
                onClick={() => onSelectSection('home')}
                data-sfx="back"
              >
                ← Menu
              </button>

              <nav className={styles.sectionTabs} aria-label="Portfolio sections">
                {NAV_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`${styles.sectionTab} ${activeSection === item.id ? styles.sectionTabActive : ''}`}
                    onClick={() => onSelectSection(item.id)}
                    data-sfx="tab"
                  >
                    {item.label}
                  </button>
                ))}
              </nav>
            </div>

            {activeSection === 'about' && <AboutPanel />}
            {activeSection === 'projects' && <ProjectsPanel />}
            {activeSection === 'contact' && <ContactPanel />}
          </div>
        )}
      </div>
    </section>
  );
}
