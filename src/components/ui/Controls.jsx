import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Icon from '../Icon.jsx';

export function Toggle({ checked, onChange, label }) {
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} className="toggle" onClick={() => onChange(!checked)} />;
}

export function Segmented({ options, value, onChange, label }) {
  const i = Math.max(0, options.findIndex((o) => o.value === value));
  return (
    <div className="seg" role="radiogroup" aria-label={label} style={{ '--n': options.length, '--i': i }}>
      <span className="seg-ind" aria-hidden="true" />
      {options.map((o) => (
        <button key={String(o.value)} type="button" role="radio" aria-checked={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Select({ value, options, onChange, label }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState(null);
  const root = useRef(null);
  const btn = useRef(null);
  const list = useRef(null);

  const place = () => {
    const b = btn.current;
    if (!b) return;
    const r = b.getBoundingClientRect();
    const want = Math.min(260, options.length * 40 + 10);
    const below = window.innerHeight - r.bottom - 12;
    const above = r.top - 12;
    const up = below < want && above > below;
    const room = Math.max(120, Math.min(260, up ? above : below));
    setPos({
      left: r.left,
      width: r.width,
      top: up ? 'auto' : r.bottom + 6,
      bottom: up ? window.innerHeight - r.top + 6 : 'auto',
      maxHeight: room,
    });
  };

  useLayoutEffect(() => {
    if (open) place();
    else setPos(null);
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const down = (e) => {
      const t = e.target;
      if (root.current && root.current.contains(t)) return;
      if (list.current && list.current.contains(t)) return;
      setOpen(false);
    };
    const key = (e) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); } };
    const scroll = (e) => { if (list.current && list.current.contains(e.target)) return; setOpen(false); };
    const resize = () => setOpen(false);
    document.addEventListener('pointerdown', down);
    document.addEventListener('keydown', key, true);
    window.addEventListener('scroll', scroll, true);
    window.addEventListener('resize', resize);
    return () => {
      document.removeEventListener('pointerdown', down);
      document.removeEventListener('keydown', key, true);
      window.removeEventListener('scroll', scroll, true);
      window.removeEventListener('resize', resize);
    };
  }, [open]);

  const cur = options.find((o) => o.value === value) || options[0];
  return (
    <div className="select" ref={root}>
      <button ref={btn} type="button" className="select-btn" aria-haspopup="listbox" aria-expanded={open} aria-label={label} onClick={() => setOpen((o) => !o)}>
        <span>{cur ? cur.label : ''}</span>
        <Icon name="ChevronDown" size={16} className="chev" />
      </button>
      {open && pos ? createPortal(
        <ul ref={list} className="select-list float" role="listbox" aria-label={label} style={pos}>
          {options.map((o) => (
            <li key={String(o.value)} role="presentation">
              <button type="button" role="option" aria-selected={o.value === value} className="select-opt" onClick={() => { onChange(o.value); setOpen(false); }}>
                <span>{o.label}</span>
                {o.value === value ? <Icon name="Check" size={16} /> : null}
              </button>
            </li>
          ))}
        </ul>,
        document.body
      ) : null}
    </div>
  );
}
