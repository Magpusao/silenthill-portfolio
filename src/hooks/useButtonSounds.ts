import { useEffect } from 'react';
import {
  playSoundEffect,
  unlockAudioEngine,
  type SoundEffectType,
} from '@/utils/soundEffects';

const VALID_SFX: ReadonlySet<string> = new Set<SoundEffectType>([
  'click',
  'confirm',
  'back',
  'denied',
  'tab',
  'toggle',
]);

/**
 * Attaches a global delegated click listener so every button (and interactive
 * role="button" / [data-sfx] element) plays a Silent Hill 2-inspired UI sound effect on click.
 * Elements can customize the sound with `data-sfx="confirm" | "back" | "denied" | "tab" | "toggle" | "click" | "none"`.
 */
export function useButtonSounds(): void {
  useEffect(() => {
    const handleUnlock = () => {
      unlockAudioEngine();
    };

    const handleClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;

      const interactive = target.closest<HTMLElement>(
        'button, [role="button"], [data-sfx]'
      );
      if (!interactive) return;

      if (
        interactive instanceof HTMLButtonElement &&
        interactive.disabled
      ) {
        return;
      }
      if (interactive.getAttribute('aria-disabled') === 'true') {
        return;
      }

      const customSfx = interactive.dataset.sfx;
      if (customSfx === 'none') return;

      const effect: SoundEffectType =
        customSfx && VALID_SFX.has(customSfx)
          ? (customSfx as SoundEffectType)
          : 'click';

      playSoundEffect(effect);
    };

    document.addEventListener('pointerdown', handleUnlock, { capture: true });
    document.addEventListener('touchstart', handleUnlock, { capture: true, passive: true });
    document.addEventListener('keydown', handleUnlock, { capture: true });
    document.addEventListener('click', handleClick, { capture: true });
    return () => {
      document.removeEventListener('pointerdown', handleUnlock, { capture: true });
      document.removeEventListener('touchstart', handleUnlock, { capture: true });
      document.removeEventListener('keydown', handleUnlock, { capture: true });
      document.removeEventListener('click', handleClick, { capture: true });
    };
  }, []);
}

