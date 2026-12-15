import { useRef } from 'react';

export default function Button({ variant = 'primary', size, block, className = '', onClick, disabled, children, ...rest }) {
  const ref = useRef(null);

  const onDown = (e) => {
    const el = ref.current;
    if (!el || disabled) return;
    const r = el.getBoundingClientRect();
    const d = Math.max(r.width, r.height) * 1.2;
    const s = document.createElement('span');
    s.className = 'ripple';
    s.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (e.clientX - r.left - d / 2) + 'px;top:' + (e.clientY - r.top - d / 2) + 'px';
    s.addEventListener('animationend', () => s.remove());
    el.appendChild(s);
  };

  const cls = ['btn', 'btn-' + variant, size === 'sm' ? 'btn-sm' : '', block ? 'btn-block' : '', className].filter(Boolean).join(' ');
  return (
    <button ref={ref} type="button" className={cls} disabled={disabled} onPointerDown={onDown} onClick={onClick} {...rest}>
      {children}
    </button>
  );
}
