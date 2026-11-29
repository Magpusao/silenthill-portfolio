import { PORTFOLIO_DATA } from '@/data/portfolioData';
import styles from './SectionPanels.module.css';

interface ContactPanelProps {
  onBack: () => void;
}

export function ContactPanel({ onBack }: ContactPanelProps) {
  const { contact } = PORTFOLIO_DATA;

  return (
    <article className={styles.panel}>
      <header className={styles.panelHeader}>
        <button type="button" className={styles.backButton} onClick={onBack} data-sfx="back">
          ← Menu
        </button>
        <h2 className={styles.panelTitle}>{contact.heading}</h2>
      </header>

      <p className={styles.contactMessage}>{contact.message}</p>

      <ul className={styles.contactList}>
        {contact.links.map((link) => (
          <li key={link.label}>
            <a
              href={link.href}
              className={styles.contactRow}
              target={link.href.startsWith('http') ? '_blank' : undefined}
              rel={link.href.startsWith('http') ? 'noreferrer' : undefined}
              data-sfx="click"
            >
              <span className={styles.contactLabel}>{link.label}</span>
              <span className={styles.contactValue}>{link.value} ↗</span>
            </a>
          </li>
        ))}
      </ul>
    </article>
  );
}
