import Reveal from '../components/Reveal.jsx';
import Icon from '../components/Icon.jsx';
import { LineChart } from '../components/Charts.jsx';
import { Card, ProgressBar, PageHeader, SectionTitle } from '../components/ui/Primitives.jsx';
import useNow from '../hooks/useNow.js';
import { useGame } from '../store/gameStore.js';
import { session } from '../lib/session.js';
import { BUSINESSES } from '../data/businesses.js';
import { formatMoney, formatNumber, formatDuration } from '../lib/format.js';

const KV = ({ k, v }) => <div className="list-row"><span className="muted">{k}</span><strong>{v}</strong></div>;

function Tile({ icon, k, v }) {
  return (
    <div className="card stat">
      <span className="stat-k"><Icon name={icon} size={14} /> {k}</span>
      <span className="stat-v">{v}</span>
    </div>
  );
}

function StatisticsInner() {
  const now = useNow(1000);
  const s = useGame.getState();
  const sym = s.settings.currencySymbol;
  const st = s.settings.numberFormat;
  const m = (v) => formatMoney(v, sym, st);
  const fmtY = (v) => sym + formatNumber(v, st);
  const stats = s.stats;
  const d = s.derived;
  const owned = BUSINESSES.filter((b) => s.businesses[b.id].unlocked).length;
  const total = BUSINESSES.reduce((a, b) => a + stats.bizEarned[b.id], 0) || 1;
  const rows = BUSINESSES.map((b) => ({ b, earned: stats.bizEarned[b.id], pb: d.perBiz[b.id], lvl: s.businesses[b.id].level }))
    .filter((r) => r.lvl > 0 || r.earned > 0)
    .sort((a, b) => b.earned - a.earned);
  const idx = BUSINESSES.findIndex((b) => !s.businesses[b.id].unlocked);
  const next = idx >= 0 ? BUSINESSES[idx] : null;
  const left = next ? next.unlockCost - s.money : 0;
  const eta = !next ? 'All unlocked' : left <= 0 ? 'Ready now' : d.totalIps > 0 ? formatDuration(left / d.totalIps) : 'Earn more';
  const sessionSec = Math.max(0, (now - session.startedAt) / 1000);

  return (
    <div className="stack">
      <PageHeader title="Statistics" subtitle="How your company is performing" icon="BarChart3" />
      <div className="stat-grid">
        <Tile icon="Coins" k="Lifetime earnings" v={m(stats.lifetime)} />
        <Tile icon="Wallet" k="Current balance" v={m(s.money)} />
        <Tile icon="TrendingUp" k="Income per second" v={m(d.totalIps) + '/s'} />
        <Tile icon="MousePointerClick" k="Income per tap" v={m(d.clickValue)} />
        <Tile icon="Hand" k="Total taps" v={formatNumber(stats.clicks, st)} />
        <Tile icon="Clock" k="Play time" v={formatDuration(stats.playSeconds)} />
        <Tile icon="Store" k="Businesses owned" v={owned + ' / ' + BUSINESSES.length} />
        <Tile icon="Cog" k="Upgrades bought" v={formatNumber(stats.upgradesBought, st)} />
      </div>

      <SectionTitle>Income over time</SectionTitle>
      <Card><LineChart history={stats.history} col={1} id="gi" fmt={fmtY} label="Income per second over time" /></Card>
      <SectionTitle>Lifetime earnings over time</SectionTitle>
      <Card><LineChart history={stats.history} col={2} id="gl" fmt={fmtY} label="Lifetime earnings over time" /></Card>

      <SectionTitle>Profit by business</SectionTitle>
      <Card>
        {rows.length === 0 ? <p className="muted">Buy your first business level to see a breakdown.</p> : rows.map((r) => (
          <div className="share-row" key={r.b.id}>
            <div className="row"><strong className="grow">{r.b.name}</strong><span className="mute small">Lv {r.lvl}</span></div>
            <ProgressBar value={r.earned / total} label={r.b.name + ' share of earnings'} />
            <div className="item-meta"><span>Earned {m(r.earned)}</span><span>{m(r.pb.ips)}/s</span></div>
          </div>
        ))}
      </Card>

      <SectionTitle>This session</SectionTitle>
      <Card>
        <KV k="Session length" v={formatDuration(sessionSec)} />
        <KV k="Earned this session" v={m(Math.max(0, stats.lifetime - session.lifetime0))} />
        <KV k="Taps this session" v={formatNumber(Math.max(0, stats.clicks - session.clicks0), st)} />
        <KV k="Upgrades this session" v={Math.max(0, stats.upgradesBought - session.upgrades0)} />
      </Card>

      <SectionTitle>Records</SectionTitle>
      <Card>
        <KV k="Best income rate" v={m(stats.bestIps) + '/s'} />
        <KV k="Earned this run" v={m(stats.run)} />
        <KV k="Critical taps" v={formatNumber(stats.critClicks, st)} />
        <KV k="Lucky bonuses collected" v={stats.dropsCollected} />
        <KV k="Boosts used" v={stats.boostsUsed} />
        <KV k="Earned while away" v={m(stats.offlineEarned)} />
        <KV k="Employees hired" v={stats.employeesHired} />
        <KV k="Reinvests" v={s.reinvests + ' (' + s.shares + ' shares)'} />
        <KV k="Next unlock" v={next ? next.name + ' in ' + eta : eta} />
        <KV k="Playing since" v={new Date(s.meta.createdAt).toLocaleDateString()} />
      </Card>
    </div>
  );
}

export default function Statistics() {
  return <Reveal variant="stats"><StatisticsInner /></Reveal>;
}
