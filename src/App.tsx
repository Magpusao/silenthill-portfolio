import { useEffect } from 'react';
import bgLaptop from '@/assets/images/bg-laptop.webp';
import { BackgroundMusic } from '@/components/audio/BackgroundMusic';
import { SfxToggle } from '@/components/audio/SfxToggle';
import { ViewportStage } from '@/components/layout/ViewportStage';
import stageStyles from '@/components/layout/ViewportStage.module.css';
import { DeskScene } from '@/components/scenes/DeskScene';
import { LaptopScene } from '@/components/scenes/LaptopScene';
import { useSceneTransition } from '@/hooks/useSceneTransition';
import { useButtonSounds } from '@/hooks/useButtonSounds';

export function App() {
  useButtonSounds();

  const {
    scene,
    phase,
    activeSection,
    setActiveSection,
    enterLaptop,
    exitToDesk,
  } = useSceneTransition();

  // Pre-decode close-up laptop texture so clicking Play has zero image-decode hitch
  useEffect(() => {
    const img = new Image();
    img.src = bgLaptop;
    img.decode?.().catch(() => {});
  }, []);

  const showDesk = scene === 'desk' || phase !== 'idle';
  const showLaptop = scene === 'laptop' || phase !== 'idle';

  return (
    <>
      <ViewportStage>
        {showDesk && <DeskScene phase={phase} onPlay={enterLaptop} />}
        {showLaptop && (
          <LaptopScene
            phase={phase}
            activeSection={activeSection}
            onSelectSection={setActiveSection}
            onExitToDesk={exitToDesk}
          />
        )}
        {phase !== 'idle' && (
          <div
            key={phase}
            className={stageStyles.portalVignette}
            aria-hidden="true"
          />
        )}
      </ViewportStage>
      <SfxToggle />
      <BackgroundMusic videoId="TkGALUCgEw0" />
    </>
  );
}

export default App;
