import { useEffect, useRef } from 'react';
import Icon from '../Icon.jsx';
import Button from './Button.jsx';
import { useUI } from '../../store/uiStore.js';

export default function Modal({ open, onClose, title, children, footer, variant = 'modal', dismissible = true, label }) {
  const ref = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.activeElement;
    const root = ref.current;
    if (root) root.focus();
    const onKey = (e) => {
      if (e.key === 'Escape' && dismissible && closeRef.current) { e.stopPropagation(); closeRef.current(); return; }
      if (e.key !== 'Tab' || !root) return;
      const f = root.querySelectorAll('button,[href],input,[tabindex]:not([tabindex="-1"])');
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (prev && prev.focus) prev.focus();
    };
  }, [open, dismissible]);

  if (!open) return null;
  return (
    <div
      className={'overlay' + (variant === 'modal' ? ' center' : '')}
      onPointerDown={(e) => { if (e.target === e.currentTarget && dismissible && onClose) onClose(); }}
    >
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={label || title} className={'panel panel-' + variant}>
        {title ? (
          <div className="panel-head">
            <h2>{title}</h2>
            {dismissible ? <button type="button" className="icon-btn" aria-label="Close" onClick={onClose}><Icon name="X" size={20} /></button> : null}
          </div>
        ) : null}
        <div className="panel-body">{children}</div>
        {footer ? <div className="panel-foot">{footer}</div> : null}
      </div>
    </div>
  );
}

export function Sheet(props) {
  return <Modal {...props} variant="sheet" />;
}

export function ConfirmHost() {
  const req = useUI((s) => s.confirmReq);
  const resolve = useUI((s) => s.resolveConfirm);
  return (
    <Modal
      open={!!req}
      onClose={() => resolve(false)}
      title={req ? req.title : ''}
      footer={req ? (
        <>
          <Button variant="ghost" onClick={() => resolve(false)}>{req.cancelLabel || 'Cancel'}</Button>
          <Button variant={req.danger ? 'danger' : 'primary'} onClick={() => resolve(true)}>{req.confirmLabel || 'Confirm'}</Button>
        </>
      ) : null}
    >
      <p className="muted">{req ? req.text : ''}</p>
    </Modal>
  );
}
