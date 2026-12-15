import Modal from './ui/Modal.jsx';
import Button from './ui/Button.jsx';
import Icon from './Icon.jsx';
import { useUI } from '../store/uiStore.js';
import { useGame } from '../store/gameStore.js';
import { BUSINESS_MAP } from '../data/businesses.js';
import { formatNumber, formatDuration, formatPercent } from '../lib/format.js';

export default function OfflineSummary() {
  const o = useUI((s) => s.offline);
  const clear = useUI((s) => s.clearOffline);
  const sym = useGame((s) => s.settings.currencySymbol);
  const style = useGame((s) => s.settings.numberFormat);
  const rows = o
    ? Object.entries(o.by).filter((e) => e[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 6)
    : [];
  return (
    <Modal open={!!o} onClose={clear} title="Welcome back" footer={<Button onClick={clear}>Collect</Button>}>
      {o ? (
        <div>
          <div className="offline-hero">
            <span className="muted">Your business earned</span>
            <span className="big">{sym + formatNumber(o.total, style)}</span>
            <span className="mute">while you were away for {formatDuration(o.away)}</span>
          </div>
          <div className="list-row"><span className="muted"><Icon name="Clock" size={14} /> Time counted</span><strong>{formatDuration(o.counted)}</strong></div>
          <div className="list-row"><span className="muted"><Icon name="Gauge" size={14} /> Offline efficiency</span><strong>{formatPercent(o.eff)}</strong></div>
          {o.capped ? <p className="mute" style={{ marginTop: 8 }}>Your offline cap was reached. Upgrade Night Shift to earn for longer.</p> : null}
          {rows.length ? <h3 className="section-title" style={{ margin: '16px 0 4px' }}>By business</h3> : null}
          {rows.map((r) => (
            <div className="list-row" key={r[0]}>
              <span>{BUSINESS_MAP[r[0]] ? BUSINESS_MAP[r[0]].name : r[0]}</span>
              <strong className="accent-text">{sym + formatNumber(r[1], style)}</strong>
            </div>
          ))}
        </div>
      ) : null}
    </Modal>
  );
}
