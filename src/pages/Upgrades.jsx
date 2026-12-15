import { memo, useState } from 'react';
import Reveal from '../components/Reveal.jsx';
import Icon from '../components/Icon.jsx';
import Button from '../components/ui/Button.jsx';
import { Segmented, Toggle } from '../components/ui/Controls.jsx';
import { Card, ProgressBar, PageHeader, SectionTitle } from '../components/ui/Primitives.jsx';
import { useGame } from '../store/gameStore.js';
import { useUI } from '../store/uiStore.js';
import { UPGRADES, UPGRADE_MAP } from '../data/upgrades.js';
import { BUSINESSES, BUSINESS_MAP } from '../data/businesses.js';
import { upgradeCost, upgradeReqMet } from '../lib/economy.js';
import { formatMoney } from '../lib/format.js';
import { sfx, haptic } from '../lib/fx.js';

const GROUPS = [{ value: 'click', label: 'Click' }, { value: 'global', label: 'Global' }, { value: 'business', label: 'Business' }, { value: 'research', label: 'Research' }];
const MODES = [{ value: '1', label: 'x1' }, { value: '10', label: 'x10' }, { value: '100', label: 'x100' }, { value: 'max', label: 'Max' }];
const BY_GROUP = { click: [], global: [], business: [], research: [] };
for (const u of UPGRADES) BY_GROUP[u.group].push(u);

function maxPlan(u, lvl, money) {
  let n = 0;
  let cost = 0;
  for (let i = lvl; i < u.maxLevel; i++) {
    const c = upgradeCost(u, i);
    if (cost + c > money) break;
    cost += c;
    n++;
  }
  return n;
}

const UpgradeCard = memo(function UpgradeCard({ id, mode }) {
  const u = UPGRADE_MAP[id];
  const lvl = useGame((s) => s.upgrades[id] | 0);
  const met = useGame((s) => upgradeReqMet(s, u));
  const sym = useGame((s) => s.settings.currencySymbol);
  const style = useGame((s) => s.settings.numberFormat);
  const nMax = useGame((s) => (mode === 'max' ? maxPlan(u, s.upgrades[id] | 0, s.money) : 0));
  const [n, setN] = useState(0);
  const room = u.maxLevel - lvl;
  const want = room <= 0 ? 0 : mode === 'max' ? Math.max(1, nMax) : Math.min(room, Number(mode));
  let cost = 0;
  for (let i = 0; i < want; i++) cost += upgradeCost(u, lvl + i);
  const afford = useGame((s) => want > 0 && s.money >= cost);

  const buy = () => {
    const g = useGame.getState();
    let done = 0;
    for (let i = 0; i < want; i++) {
      const r = g.buyUpgrade(id);
      if (!r.ok) break;
      done++;
    }
    if (done) { sfx('buy'); haptic(10); setN((x) => x + 1); } else sfx('error');
  };

  const reqText = u.req.map((r) => UPGRADE_MAP[r[0]].name + ' Lv ' + r[1]).join(', ');
  return (
    <div className={'card item rel' + (afford && met ? ' afford' : '') + (met ? '' : ' locked')}>
      {n > 0 ? <span key={n} className="buy-flash" /> : null}
      <div className="item-top">
        <span className="ph-icon"><Icon name={met ? u.icon : 'Lock'} size={20} /></span>
        <div className="grow">
          <div className="row"><strong className="grow">{u.name}</strong><span className="pill">{lvl} / {u.maxLevel}</span></div>
          <p className="muted small">{u.desc}</p>
        </div>
      </div>
      <ProgressBar value={lvl / u.maxLevel} label={u.name + ' level'} />
      {room <= 0 ? <Button block variant="ghost" disabled>Maxed</Button> : !met ? <Button block variant="ghost" disabled>Requires {reqText}</Button> : (
        <Button block disabled={!afford} onClick={buy}>Buy x{want} for {formatMoney(cost, sym, style)}</Button>
      )}
    </div>
  );
});

function UpgradesInner() {
  const [tab, setTab] = useState('click');
  const mode = useGame((s) => s.settings.buyMode);
  const auto = useGame((s) => s.settings.autoBuyUpgrades);
  const upd = useGame((s) => s.updateSettings);
  const unlocked = useGame((s) => BUSINESSES.filter((b) => s.businesses[b.id].unlocked).map((b) => b.id).join(','));

  const cheapest = () => {
    const g = useGame.getState();
    let pick = null;
    let pc = Infinity;
    for (const u of UPGRADES) {
      const l = g.upgrades[u.id] | 0;
      if (l >= u.maxLevel || !upgradeReqMet(g, u)) continue;
      const c = upgradeCost(u, l);
      if (c <= g.money && c < pc) { pc = c; pick = u; }
    }
    if (!pick) {
      sfx('error');
      useUI.getState().toast({ kind: 'warn', title: 'Nothing affordable', text: 'No upgrade fits your balance yet.', icon: 'Wallet' });
      return;
    }
    if (g.buyUpgrade(pick.id).ok) {
      sfx('buy');
      haptic(10);
      useUI.getState().toast({ kind: 'success', title: pick.name, text: 'Upgrade purchased.', icon: pick.icon });
    }
  };

  let content;
  if (tab === 'business') {
    const ids = unlocked ? unlocked.split(',') : [];
    content = ids.map((bid) => (
      <div key={bid} className="stack">
        <SectionTitle>{BUSINESS_MAP[bid].name}</SectionTitle>
        {UPGRADES.filter((u) => u.target === bid).map((u) => <UpgradeCard key={u.id} id={u.id} mode={mode} />)}
      </div>
    ));
  } else {
    content = BY_GROUP[tab].map((u) => <UpgradeCard key={u.id} id={u.id} mode={mode} />);
  }

  return (
    <div className="stack">
      <PageHeader title="Upgrades" subtitle="Permanent boosts for every part of your company" icon="TrendingUp" />
      <Card>
        <div className="set-row">
          <div className="grow"><div className="t">Auto-buy cheapest</div><div className="mute small">Buys one upgrade per second when it costs under 25% of your balance</div></div>
          <Toggle checked={auto} onChange={(v) => upd({ autoBuyUpgrades: v })} label="Auto-buy cheapest upgrade" />
        </div>
        <div className="mt"><Button block variant="ghost" onClick={cheapest}><Icon name="ShoppingBag" size={18} />Buy cheapest now</Button></div>
      </Card>
      <Segmented label="Buy amount" options={MODES} value={mode} onChange={(v) => upd({ buyMode: v })} />
      <Segmented label="Upgrade group" options={GROUPS} value={tab} onChange={setTab} />
      <div className="stack">{content}</div>
      {tab === 'business' && !unlocked ? <p className="muted">Unlock a business to see its upgrades.</p> : null}
    </div>
  );
}

export default function Upgrades() {
  return <Reveal><UpgradesInner /></Reveal>;
}
