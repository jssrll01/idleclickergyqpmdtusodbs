import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../store/gameStore.js';
import { NAV_ITEMS } from '../lib/routes.js';
import { sfx, unlockAudio } from '../lib/fx.js';

export default function useShortcuts() {
  const nav = useNavigate();
  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || e.ctrlKey || e.metaKey || e.altKey) return;
      if (document.querySelector('.overlay')) return;
      const k = e.key;
      if (k === ' ' && tag !== 'BUTTON' && tag !== 'A') {
        e.preventDefault();
        if (e.repeat) return;
        const el = document.getElementById('tap-btn');
        if (el) {
          const r = el.getBoundingClientRect();
          el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }));
        } else {
          const res = useGame.getState().click();
          sfx(res.crit ? 'crit' : 'click');
        }
        return;
      }
      const n = Number(k);
      if (n >= 1 && n <= NAV_ITEMS.length) { nav(NAV_ITEMS[n - 1].path); return; }
      if (k === 'b' || k === 'B') {
        const r = useGame.getState().activateBoost();
        sfx(r.ok ? 'reward' : 'error');
      }
    };
    const unlock = () => unlockAudio();
    document.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', unlock, { passive: true });
    return () => {
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', unlock);
    };
  }, [nav]);
}
