import { useEffect } from 'react';

const isField = (t) => !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable === true);

export default function useProtection() {
  useEffect(() => {
    const stop = (e) => { e.preventDefault(); };
    const onSelect = (e) => { if (!isField(e.target)) e.preventDefault(); };
    const onKey = (e) => {
      const k = String(e.key || '').toLowerCase();
      const mod = e.ctrlKey || e.metaKey;
      const fn = /^f\d{1,2}$/.test(k);
      const tools = (mod && e.shiftKey && ['i', 'j', 'c', 'k', 'm'].indexOf(k) !== -1) || (e.metaKey && e.altKey && ['i', 'j', 'c', 'u'].indexOf(k) !== -1);
      const source = mod && ['u', 's', 'p'].indexOf(k) !== -1;
      const zoom = mod && ['+', '-', '=', '0'].indexOf(k) !== -1;
      if (fn || tools || source || zoom) { e.preventDefault(); e.stopPropagation(); }
    };
    const onTouchMove = (e) => { if (e.touches && e.touches.length > 1) e.preventDefault(); };
    const onWheel = (e) => { if (e.ctrlKey) e.preventDefault(); };
    const opts = { passive: false };
    document.addEventListener('contextmenu', stop);
    document.addEventListener('selectstart', onSelect);
    document.addEventListener('dragstart', stop);
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('touchmove', onTouchMove, opts);
    document.addEventListener('wheel', onWheel, opts);
    ['gesturestart', 'gesturechange', 'gestureend'].forEach((n) => document.addEventListener(n, stop, opts));
    return () => {
      document.removeEventListener('contextmenu', stop);
      document.removeEventListener('selectstart', onSelect);
      document.removeEventListener('dragstart', stop);
      document.removeEventListener('keydown', onKey, true);
      document.removeEventListener('touchmove', onTouchMove, opts);
      document.removeEventListener('wheel', onWheel, opts);
      ['gesturestart', 'gesturechange', 'gestureend'].forEach((n) => document.removeEventListener(n, stop, opts));
    };
  }, []);
}
