import { memo } from 'react';
import Reveal from '../components/Reveal.jsx';
import Icon from '../components/Icon.jsx';
import ClickButton, { ComboMeter } from '../components/ClickButton.jsx';
import AnimatedNumber from '../components/AnimatedNumber.jsx';
import Button from '../components/ui/Button.jsx';
import { Card, ProgressBar, SectionTitle } from '../components/ui/Primitives.jsx';
import useNow from '../hooks/useNow.js';
import { useGame } from '../store/gameStore.js';
import { useUI } from '../store/uiStore.js';
import { BUSINESSES } from '../data/businesses.js';
import { BOOST_COOLDOWN } from '../data/events.js';
import { costOf } from '../lib/economy.js';
import { formatDuration, formatMoney } from '../lib/format.js';
import { xpForLevel, rankFor, nextRank } from '../lib/progress.js';
import { sfx, haptic } from '../lib/fx.js';

const STATS = {
  ips: { label: 'Income per second', icon: 'TrendingUp', sel: (s) => s.derived.totalIps, kind: 'money', suffix: '/s' },
  perClick: { label: 'Income per tap', icon: 'MousePointerClick', sel: (s) => s.derived.clickValue, kind: 'money' },
  lifetime: { label: 'Lifetime earnings', icon: 'Coins', sel: (s) => s.stats.lifetime, kind: 'money' },
  level: { label: 'Player level', icon: 'Star', sel: (s) => s.player.level, kind: 'text', text: (v) => 'Lv ' + v },
  clicks: { label: 'Total taps', icon: 'Hand', sel: (s) => s.stats.clicks, kind: 'num' },
  playtime: { label: 'Play time', icon: 'Clock', sel: (s) => Math.floor(s.stats.playSeconds / 60), kind: 'text', text: (v) => formatDuration(v * 60) },
  bestIps: { label: 'Best income rate', icon: 'Award', sel: (s) => s.stats.bestIps, kind: 'money', suffix: '/s' },
  businesses: { label: 'Businesses owned', icon: 'Store', sel: (s) => BUSINESSES.reduce((n, b) => n + (s.businesses[b.id].unlocked ? 1 : 0), 0), kind: 'text', text: (v) => v + ' / ' + BUSINESSES.length },
};

const StatTile = memo(function StatTile({ id }) {
  const d = STATS[id];
  const v = useGame(d.sel);
  return (
    <div className="card stat">
      <span className="stat-k"><Icon name={d.icon} size={14} /> {d.label}</span>
      <span className="stat-v">
        {d.kind === 'text' ? d.text(v) : <AnimatedNumber value={v} money={d.kind === 'money'} suffix={d.suffix || ''} />}
      </span>
    </div>
  );
});

function quickBuy() {
  const s = useGame.getState();
  let best = null;
  let bp = Infinity;
  for (const b of BUSINESSES) {
    const st = s.businesses[b.id];
    if (!st.unlocked) continue;
    const pb = s.derived.perBiz[b.id];
    const cost = costOf(b, st.level, 1, pb.costMult);
    if (cost > s.money) continue;
    const p = cost / (b.baseIncome * pb.mult);
    if (p < bp) { bp = p; best = b; }
  }
  if (!best) {
    sfx('error');
    useUI.getState().toast({ kind: 'warn', title: 'Nothing affordable', text: 'Earn a little more first.', icon: 'Wallet' });
    return;
  }
  const r = s.buyBusiness(best.id, 1);
  if (r.ok) { sfx('buy'); haptic(10); }
}

function BoostButton() {
  const now = useNow(1000);
  const cd = useGame((s) => s.cooldowns.boost);
  const left = Math.max(0, Math.ceil((Math.min(cd, now + BOOST_COOLDOWN * 1000) - now) / 1000));
  const onClick = () => {
    const r = useGame.getState().activateBoost();
    if (r.ok) { sfx('reward'); haptic(20); } else sfx('error');
  };
  return (
    <Button variant="gold" disabled={left > 0} onClick={onClick}>
      <Icon name="Zap" size={18} />{left > 0 ? formatDuration(left) : 'Boost x2'}
    </Button>
  );
}

function Effects() {
  const now = useNow(1000);
  const effects = useGame((s) => s.effects);
  const live = effects.filter((e) => e.until > now);
  return (
    <div className="chips fx-strip" aria-live="polite">
      {live.length === 0 ? <span className="chip">No active boosts</span> : live.map((e) => (
        <span key={e.id} className={'chip ' + (e.mult >= 1 ? 'good' : 'bad')}>
          <Icon name={e.kind === 'click' ? 'MousePointerClick' : 'TrendingUp'} size={12} />
          {e.label} x{e.mult} {formatDuration((e.until - now) / 1000)}
        </span>
      ))}
    </div>
  );
}

function NextGoal() {
  const idx = useGame((s) => BUSINESSES.findIndex((b) => !s.businesses[b.id].unlocked));
  const def = idx >= 0 ? BUSINESSES[idx] : null;
  const money = useGame((s) => (def ? Math.min(def.unlockCost, s.money) : 0));
  const ips = useGame((s) => s.derived.totalIps);
  const sym = useGame((s) => s.settings.currencySymbol);
  const style = useGame((s) => s.settings.numberFormat);
  if (!def) {
    return (
      <Card>
        <div className="row">
          <span className="ph-icon"><Icon name="Crown" size={20} /></span>
          <div className="grow"><strong>Full ladder unlocked</strong><p className="muted small">Reinvest to push your empire even further.</p></div>
        </div>
      </Card>
    );
  }
  const left = def.unlockCost - money;
  const eta = left <= 0 ? 'Ready to unlock' : ips > 0 ? 'About ' + formatDuration(left / ips) : 'Earn more to continue';
  return (
    <Card>
      <div className="row">
        <span className="ph-icon"><Icon name={def.icon} size={20} /></span>
        <div className="grow">
          <strong>Next unlock: {def.name}</strong>
          <p className="muted small">{formatMoney(def.unlockCost, sym, style)} and one level of the business before it</p>
        </div>
      </div>
      <div className="mt"><ProgressBar value={money / def.unlockCost} label="Progress to next unlock" /></div>
      <p className="mute small mt-s">{eta}</p>
    </Card>
  );
}

function LevelCard() {
  const level = useGame((s) => s.player.level);
  const xp = useGame((s) => Math.floor(s.player.xp));
  const name = useGame((s) => s.profile.name);
  const avatar = useGame((s) => s.profile.avatar);
  const need = xpForLevel(level);
  const nr = nextRank(level);
  return (
    <Card>
      <div className="row">
        <span className="ph-icon"><Icon name={avatar} size={20} /></span>
        <div className="grow">
          <strong>{name} - {rankFor(level)}</strong>
          <p className="muted small">{nr ? 'Next rank: ' + nr[1] + ' at level ' + nr[0] : 'Top rank reached'}</p>
        </div>
        <span className="pill">Lv {level}</span>
      </div>
      <div className="mt"><ProgressBar value={xp / need} label="Experience" /></div>
      <p className="mute small mt-s">{xp} / {need} XP</p>
    </Card>
  );
}

function Activity() {
  const log = useGame((s) => s.log);
  return (
    <Card>
      {log.length === 0 ? <p className="muted">Your recent events will appear here.</p> : log.slice(0, 6).map((e, i) => (
        <div className="list-row" key={e.t + '-' + i}>
          <span>{e.text}</span>
          <span className="mute small">{new Date(e.t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
      ))}
    </Card>
  );
}

function DashboardInner() {
  const stats = useGame((s) => s.settings.dashStats);
  return (
    <div className="stack">
      <Card className="hero">
        <ClickButton />
        <ComboMeter />
      </Card>
      <div className="quick">
        <BoostButton />
        <Button onClick={quickBuy}><Icon name="ShoppingBag" size={18} />Quick buy</Button>
      </div>
      <Effects />
      <div className="stat-grid">{stats.map((id) => (STATS[id] ? <StatTile key={id} id={id} /> : null))}</div>
      <NextGoal />
      <LevelCard />
      <SectionTitle>Recent activity</SectionTitle>
      <Activity />
    </div>
  );
}

export default function Dashboard() {
  return <Reveal variant="hero"><DashboardInner /></Reveal>;
}
