import { useEffect } from 'react';
import { useGame, rt, saveNow } from '../store/gameStore.js';

export default function useGameLoop() {
  const secs = useGame((s) => s.settings.autoSaveSec);

  useEffect(() => {
    let raf = 0;
    let alive = true;
    rt.lastTick = Date.now();
    useGame.getState().ensureChallenges();
    const loop = () => {
      if (!alive) return;
      useGame.getState().tick(Date.now());
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const onVis = () => { if (document.hidden) saveNow(); else useGame.getState().ensureChallenges(); };
    const onHide = () => { saveNow(); };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('pagehide', onHide);
    window.addEventListener('beforeunload', onHide);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pagehide', onHide);
      window.removeEventListener('beforeunload', onHide);
    };
  }, []);

  useEffect(() => {
    const id = setInterval(saveNow, Math.max(5, secs) * 1000);
    return () => clearInterval(id);
  }, [secs]);
}
