import Icon from './Icon.jsx';
import { useGame } from '../store/gameStore.js';
import { rewardCash } from '../lib/progress.js';
import { formatNumber, formatDuration } from '../lib/format.js';

export default function RewardChips({ reward }) {
  const ips = useGame((s) => s.derived.totalIps);
  const sym = useGame((s) => s.settings.currencySymbol);
  const style = useGame((s) => s.settings.numberFormat);
  const cash = rewardCash({ totalIps: ips }, reward);
  return (
    <div className="chips">
      {cash > 0 ? <span className="chip gold"><Icon name="Coins" size={12} />{sym + formatNumber(cash, style)}</span> : null}
      {reward.xp ? <span className="chip"><Icon name="Star" size={12} />{reward.xp} XP</span> : null}
      {reward.mult ? <span className="chip"><Icon name="TrendingUp" size={12} />+{Math.round(reward.mult * 100)}% income</span> : null}
      {reward.boost ? <span className="chip"><Icon name="Zap" size={12} />x{reward.boost.mult} for {formatDuration(reward.boost.secs)}</span> : null}
    </div>
  );
}
