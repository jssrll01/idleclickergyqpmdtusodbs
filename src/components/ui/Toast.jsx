import Icon from '../Icon.jsx';
import { useUI } from '../../store/uiStore.js';

const DEFAULT_ICON = { info: 'Info', success: 'Check', reward: 'Gift', warn: 'AlertTriangle' };

export default function ToastHost() {
  const toasts = useUI((s) => s.toasts);
  const dismiss = useUI((s) => s.dismiss);
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={'toast ' + t.kind}>
          <span className="t-ico"><Icon name={t.icon || DEFAULT_ICON[t.kind] || 'Info'} size={20} /></span>
          <div className="t-body">
            <div className="t-title">{t.title}</div>
            {t.text ? <div className="t-text">{t.text}</div> : null}
          </div>
          {t.action ? (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => { t.action.onClick(); dismiss(t.id); }}>{t.action.label}</button>
          ) : (
            <button type="button" className="icon-btn" aria-label="Dismiss" onClick={() => dismiss(t.id)}><Icon name="X" size={16} /></button>
          )}
        </div>
      ))}
    </div>
  );
}
