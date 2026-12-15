import Icon from '../Icon.jsx';

export function Card({ children, className = '', gold = false, ...rest }) {
  return <div className={'card ' + (gold ? 'gold-edge ' : '') + className} {...rest}>{children}</div>;
}

export function ProgressBar({ value = 0, tone = 'accent', label }) {
  const v = Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
  return (
    <div className={'bar' + (tone === 'gold' ? ' gold' : '')} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v * 100)}>
      <i style={{ '--p': v }} />
    </div>
  );
}

export function PageHeader({ title, subtitle, icon, right }) {
  return (
    <div className="page-head">
      {icon ? <span className="ph-icon"><Icon name={icon} size={20} /></span> : null}
      <div className="grow">
        <h1>{title}</h1>
        {subtitle ? <p>{subtitle}</p> : null}
      </div>
      {right}
    </div>
  );
}

export function SectionTitle({ children }) {
  return <h2 className="section-title">{children}</h2>;
}

export function EmptyState({ icon = 'Info', title, text }) {
  return (
    <div className="card empty">
      <Icon name={icon} size={28} />
      <h2>{title}</h2>
      {text ? <p>{text}</p> : null}
    </div>
  );
}
