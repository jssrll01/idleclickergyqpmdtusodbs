import { useEffect, useLayoutEffect, useRef } from 'react';
import { useGame } from '../store/gameStore.js';
import { formatNumber } from '../lib/format.js';
import { safe } from '../lib/num.js';

export default function AnimatedNumber({ value, money = false, prefix = '', suffix = '', className = '', flash = false }) {
  const ref = useRef(null);
  const st = useRef({ shown: safe(value), raf: 0, last: safe(value), flashAt: 0 });
  const style = useGame((s) => s.settings.numberFormat);
  const sym = useGame((s) => s.settings.currencySymbol);
  const motion = useGame((s) => s.settings.motion);
  const fmt = useRef(null);
  fmt.current = (v) => prefix + (money ? sym : '') + formatNumber(v, style) + suffix;

  useLayoutEffect(() => {
    if (ref.current) ref.current.textContent = fmt.current(st.current.shown);
  }, [style, sym, prefix, suffix, money]);

  useEffect(() => {
    const o = st.current;
    const el = ref.current;
    const target = safe(value);
    const prev = o.last;
    o.last = target;
    if (!el) return undefined;
    if (flash && target !== prev) {
      const now = performance.now();
      const big = Math.abs(target - prev) > Math.abs(prev) * 0.02;
      if (big && now - o.flashAt > 700) {
        o.flashAt = now;
        el.classList.remove('num-up', 'num-down');
        void el.offsetWidth;
        el.classList.add(target > prev ? 'num-up' : 'num-down');
      }
    }
    cancelAnimationFrame(o.raf);
    if (motion !== 'normal') {
      o.shown = target;
      el.textContent = fmt.current(target);
      return undefined;
    }
    const from = o.shown;
    if (from === target) return undefined;
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 320);
      const e = 1 - Math.pow(1 - k, 3);
      o.shown = from + (target - from) * e;
      el.textContent = fmt.current(o.shown);
      if (k < 1) o.raf = requestAnimationFrame(step);
      else o.shown = target;
    };
    o.raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(o.raf);
  }, [value, motion, flash]);

  useEffect(() => () => cancelAnimationFrame(st.current.raf), []);

  return <span ref={ref} className={'num ' + className} />;
}
