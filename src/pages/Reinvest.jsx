import { useNavigate } from 'react-router-dom';
import Reveal from '../components/Reveal.jsx';
import Icon from '../components/Icon.jsx';
import Button from '../components/ui/Button.jsx';
import { Card, ProgressBar, PageHeader, SectionTitle } from '../components/ui/Primitives.jsx';
import useNow from '../hooks/useNow.js';
import { useGame } from '../store/gameStore.js';
import { useUI } from '../store/uiStore.js';
import { reinvestGain, totalSharesFor, PRESTIGE_BONUS, REINVEST_DIV } from '../lib/economy.js';
import { formatMoney } from '../lib/format.js';
import { sfx } from '../lib/fx.js';

const KV = ({ k, v }) => <div className="list-row"><span className="muted">{k}</span><strong>{v}</strong></div>;

function ReinvestInner() {
  useNow(1000);
  const nav = useNavigate();
  const s = useGame.getState();
  const gain = reinvestGain(s);
  const cur = totalSharesFor(s.stats.lifetime);
  const lo = cur * cur * REINVEST_DIV;
  const hi = (cur + 1) * (cur + 1) * REINVEST_DIV;
  const prog = Math.max(0, Math.min(1, (s.stats.lifetime - lo) / (hi - lo)));
  const pct = (n) => Math.round(n * PRESTIGE_BONUS * 100) + '%';
  const m = (v) => formatMoney(v, s.settings.currencySymbol, s.settings.numberFormat);

  const run = async () => {
    const g = useGame.getState();
    if (g.settings.confirmReinvest) {
      const ok = await useUI.getState().confirm({
        title: 'Reinvest now?',
        text: 'Money, businesses, upgrades and staff reset. You gain ' + reinvestGain(g) + ' shares, a permanent income bonus.',
        confirmLabel: 'Reinvest',
        danger: true,
      });
      if (!ok) return;
    }
    const r = useGame.getState().reinvest();
    if (r.ok) { sfx('reward'); nav('/'); } else sfx('error');
  };

  return (
    <div className="stack">
      <PageHeader title="Reinvest" subtitle="Trade progress for permanent power" icon="Repeat" />
      <Card gold={gain >= 1}>
        <div className="offline-hero">
          <span className="muted">Shares available now</span>
          <span className="big gold">+{gain}</span>
          <span className="mute small">Each share adds {Math.round(PRESTIGE_BONUS * 100)}% to all income</span>
        </div>
        <Button block variant="gold" disabled={gain < 1} onClick={run}><Icon name="Repeat" size={18} />Reinvest</Button>
      </Card>
      <SectionTitle>Next share</SectionTitle>
      <Card>
        <ProgressBar value={prog} tone="gold" label="Progress to next share" />
        <p className="mute small mt-s">Next share at {m(hi)} lifetime earnings</p>
      </Card>
      <SectionTitle>Your shares</SectionTitle>
      <Card>
        <KV k="Shares owned" v={s.shares} />
        <KV k="Current bonus" v={'+' + pct(s.shares)} />
        <KV k="Bonus after reinvest" v={'+' + pct(s.shares + gain)} />
        <KV k="Times reinvested" v={s.reinvests} />
      </Card>
      <SectionTitle>What happens</SectionTitle>
      <Card>
        <p className="muted small"><strong>Resets:</strong> money, business levels, upgrades, staff and active boosts.</p>
        <p className="muted small mt-s"><strong>Kept:</strong> shares, achievements, milestones, player level, daily streak, statistics and settings.</p>
      </Card>
    </div>
  );
}

export default function Reinvest() {
  return <Reveal><ReinvestInner /></Reveal>;
}
