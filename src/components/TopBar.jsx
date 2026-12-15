import Icon from './Icon.jsx';
import AnimatedNumber from './AnimatedNumber.jsx';
import { useGame } from '../store/gameStore.js';
import { rankFor } from '../lib/progress.js';

export default function TopBar() {
  const company = useGame((s) => s.profile.company);
  const logo = useGame((s) => s.profile.logo);
  const level = useGame((s) => s.player.level);
  const money = useGame((s) => s.money);
  const ips = useGame((s) => s.derived.totalIps);
  return (
    <header className="topbar">
      <div className="tb-row">
        <div className="tb-brand">
          <span className="tb-logo"><Icon name={logo} size={18} /></span>
          <span className="tb-name">{company}</span>
        </div>
        <span className="pill"><Icon name="Star" size={12} /> Lv {level} <span className="dim">{rankFor(level)}</span></span>
      </div>
      <div className="tb-money">
        <AnimatedNumber className="money-big" value={money} money />
        <span className="ips"><AnimatedNumber value={ips} money suffix="/s" /></span>
      </div>
    </header>
  );
}
