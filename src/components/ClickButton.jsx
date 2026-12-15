import { memo, useRef } from 'react';
import Icon from './Icon.jsx';
import AnimatedNumber from './AnimatedNumber.jsx';
import { ProgressBar } from './ui/Primitives.jsx';
import { useGame } from '../store/gameStore.js';
import { formatNumber } from '../lib/format.js';
import { sfx, haptic } from '../lib/fx.js';

const MAX_FX = 14;

function spawn(area, x, y, text, crit, kind) {
  const el = document.createElement('span');
  el.className = 'fx fx-' + kind + (crit ? ' crit' : '');
  if (text) el.textContent = text;
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  el.addEventListener('animationend', () => el.remove());
  setTimeout(() => el.remove(), 1400);
  area.appendChild(el);
  const all = area.querySelectorAll('.fx');
  for (let i = 0; i < all.length - MAX_FX; i++) all[i].remove();
}

export const ComboMeter = memo(function ComboMeter() {
  const combo = useGame((s) => s.combo);
  const cap = useGame((s) => s.derived.comboCap);
  return (
    <div className="combo">
      <div className="row">
        <span className="muted small grow"><Icon name="Flame" size={14} /> Combo</span>
        <strong>{'x' + (1 + combo * 0.02).toFixed(2)}</strong>
      </div>
      <div className="mt-s"><ProgressBar value={combo / Math.max(1, cap)} tone="gold" label="Combo meter" /></div>
    </div>
  );
});

function ClickButton() {
  const area = useRef(null);
  const logo = useGame((s) => s.profile.logo);
  const value = useGame((s) => s.derived.clickValue);

  const tap = (cx, cy) => {
    const el = area.current;
    if (!el) return;
    const g = useGame.getState();
    const r = g.click();
    const st = g.settings;
    sfx(r.crit ? 'crit' : 'click');
    haptic(r.crit ? 22 : 8);
    const box = el.getBoundingClientRect();
    const x = cx - box.left;
    const y = cy - box.top;
    if (st.floatingText) spawn(el, x, y - 24, '+' + st.currencySymbol + formatNumber(r.gain, st.numberFormat), r.crit, 'float');
    if (st.clickEffect !== 'float') spawn(el, x, y, '', r.crit, st.clickEffect);
  };

  const onDown = (e) => {
    if (e.button > 0) return;
    tap(e.clientX, e.clientY);
  };
  const onKey = (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
      e.preventDefault();
      const b = e.currentTarget.getBoundingClientRect();
      tap(b.left + b.width / 2, b.top + b.height / 2);
    }
  };

  return (
    <div className="click-area" ref={area}>
      <button id="tap-btn" type="button" className="tap" aria-label="Tap to earn money" onPointerDown={onDown} onKeyDown={onKey}>
        <Icon name={logo} size={52} strokeWidth={1.75} />
        <span className="tap-label">Tap to earn</span>
        <span className="tap-val"><AnimatedNumber value={value} money prefix="+" /></span>
      </button>
    </div>
  );
}

export default memo(ClickButton);
