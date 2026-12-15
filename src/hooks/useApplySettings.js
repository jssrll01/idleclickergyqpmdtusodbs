import { useEffect } from 'react';
import { useGame } from '../store/gameStore.js';

export default function useApplySettings() {
  const accent = useGame((s) => s.settings.accent);
  const motion = useGame((s) => s.settings.motion);
  const density = useGame((s) => s.settings.density);
  const lefty = useGame((s) => s.settings.leftHanded);

  useEffect(() => {
    const el = document.documentElement;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    el.dataset.accent = accent;
    el.dataset.motion = motion === 'normal' && mq.matches ? 'reduced' : motion;
    el.dataset.density = density;
    el.dataset.hand = lefty ? 'left' : 'right';
  }, [accent, motion, density, lefty]);
}
