import { memo, useState } from 'react';
import Icon from './Icon.jsx';
import Button from './ui/Button.jsx';
import { ProgressBar } from './ui/Primitives.jsx';
import RewardChips from './RewardChips.jsx';
import { sfx, haptic } from '../lib/fx.js';

function ClaimRow({ id, icon, name, desc, permille, claimed, reward, onClaim, index = 0 }) {
  const [flash, setFlash] = useState(false);
  const ready = !claimed && permille >= 1000;
  const claim = () => {
    const r = onClaim(id);
    if (r && r.ok) { setFlash(true); sfx('reward'); haptic(25); }
  };
  const cls = 'card claim' + (ready ? ' ready' : '') + (claimed ? ' done' : '') + (flash ? ' unlock' : '');
  return (
    <div className={cls} style={{ '--k': Math.min(index, 12) }}>
      <div className="row">
        <span className={'ph-icon' + (claimed ? ' gold-ico' : '')}><Icon name={claimed ? 'Check' : icon} size={20} /></span>
        <div className="grow">
          <strong>{name}</strong>
          <p className="muted small">{desc}</p>
        </div>
        {claimed ? <span className="chip gold">Claimed</span> : ready ? <Button variant="gold" size="sm" onClick={claim}>Claim</Button> : <span className="mute small">{Math.floor(permille / 10)}%</span>}
      </div>
      {claimed ? null : (
        <div className="claim-meta">
          <ProgressBar value={permille / 1000} tone={ready ? 'gold' : 'accent'} label={name + ' progress'} />
          <RewardChips reward={reward} />
        </div>
      )}
    </div>
  );
}

export default memo(ClaimRow);
