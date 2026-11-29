import { useEffect, useState } from 'react';
import {
  isSfxEnabled,
  subscribeSfxEnabled,
  toggleSfxEnabled,
} from '@/utils/soundEffects';
import styles from './SfxToggle.module.css';

export function SfxToggle() {
  const [sfxOn, setSfxOn] = useState(() => isSfxEnabled());

  useEffect(() => subscribeSfxEnabled(setSfxOn), []);

  return (
    <aside
      className={styles.dock}
      data-bgm-control="true"
      aria-label="Sound effects control"
    >
      <button
        type="button"
        className={`${styles.switchButton} ${sfxOn ? styles.active : ''}`}
        onClick={() => toggleSfxEnabled()}
        aria-pressed={sfxOn}
        aria-label={sfxOn ? 'Turn sound effects off' : 'Turn sound effects on'}
        title={sfxOn ? 'Turn button sound effects off' : 'Turn button sound effects on'}
        data-sfx="none"
      >
        <span className={styles.track} aria-hidden="true">
          <span className={styles.thumb} />
        </span>
        <span className={styles.label}>{sfxOn ? 'SFX ON' : 'SFX OFF'}</span>
      </button>
    </aside>
  );
}
