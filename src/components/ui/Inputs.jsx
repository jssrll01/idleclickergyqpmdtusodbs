import { useRef } from 'react';
import Icon from '../Icon.jsx';

export function Row({ title, hint, stack = false, children }) {
  return (
    <div className={stack ? 'set-col' : 'set-row'}>
      <div className="grow">
        <div className="t">{title}</div>
        {hint ? <div className="mute small">{hint}</div> : null}
      </div>
      {children}
    </div>
  );
}

export function Slider({ value, min = 0, max = 1, step = 0.05, onChange, label }) {
  const ref = useRef(null);
  const pct = max > min ? (value - min) / (max - min) : 0;
  const setFrom = (x) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const t = Math.min(1, Math.max(0, (x - r.left) / Math.max(1, r.width)));
    const v = Math.round((min + t * (max - min)) / step) * step;
    onChange(Math.min(max, Math.max(min, Number(v.toFixed(4)))));
  };
  const onDown = (e) => {
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* optional */ }
    setFrom(e.clientX);
  };
  const onMove = (e) => { if (e.buttons) setFrom(e.clientX); };
  const onKey = (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); onChange(Math.max(min, Number((value - step).toFixed(4)))); }
    else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); onChange(Math.min(max, Number((value + step).toFixed(4)))); }
  };
  return (
    <div ref={ref} className="slider" role="slider" tabIndex={0} aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} onPointerDown={onDown} onPointerMove={onMove} onKeyDown={onKey}>
      <span className="slider-fill" style={{ transform: 'scaleX(' + pct + ')' }} />
      <span className="slider-knob" style={{ left: 'calc(' + pct * 100 + '% - 12px)' }} />
    </div>
  );
}

export function Stepper({ value, min, max, step = 1, onChange, label, unit = '' }) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" className="icon-btn" aria-label={'Decrease ' + label} disabled={value <= min} onClick={() => onChange(Math.max(min, value - step))}><Icon name="Minus" size={16} /></button>
      <span className="stepper-val">{value}{unit}</span>
      <button type="button" className="icon-btn" aria-label={'Increase ' + label} disabled={value >= max} onClick={() => onChange(Math.min(max, value + step))}><Icon name="Plus" size={16} /></button>
    </div>
  );
}
