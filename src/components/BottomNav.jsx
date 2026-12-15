import { NavLink, useLocation } from 'react-router-dom';
import Icon from './Icon.jsx';
import { NAV_ITEMS } from '../lib/routes.js';
import { useGame } from '../store/gameStore.js';
import { claimableCount } from '../lib/progress.js';

export default function BottomNav() {
  const { pathname } = useLocation();
  const claims = useGame((s) => claimableCount(s));
  let idx = NAV_ITEMS.findIndex((i) => i.path === pathname);
  if (idx < 0) idx = NAV_ITEMS.length - 1;
  return (
    <nav className="nav" aria-label="Main" style={{ '--i': idx }}>
      <span className="nav-ind" aria-hidden="true" />
      {NAV_ITEMS.map((it, n) => (
        <NavLink key={it.path} to={it.path} end className={'nav-item' + (n === idx ? ' active' : '')} aria-label={it.label}>
          <Icon name={it.icon} size={22} />
          <span>{it.label}</span>
          {it.path === '/more' && claims > 0 ? <span className="badge" aria-label={claims + ' rewards ready'}>{claims > 9 ? '9+' : claims}</span> : null}
        </NavLink>
      ))}
    </nav>
  );
}
