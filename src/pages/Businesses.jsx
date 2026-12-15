import { memo, useState } from 'react';
import Reveal from '../components/Reveal.jsx';
import Icon from '../components/Icon.jsx';
import Button from '../components/ui/Button.jsx';
import { Segmented, Select } from '../components/ui/Controls.jsx';
import { ProgressBar, PageHeader, EmptyState } from '../components/ui/Primitives.jsx';
import { useGame } from '../store/gameStore.js';
import { useUI } from '../store/uiStore.js';
import { BUSINESSES, BUSINESS_MAP, MAX_LEVEL, MILESTONE_LEVELS } from '../data/businesses.js';
import { costOf, maxAffordable, nextMilestone } from '../lib/economy.js';
import { formatMoney, formatNumber, formatDuration, formatMult } from '../lib/format.js';
import { sfx, haptic } from '../lib/fx.js';

const MODES = [{ value: '1', label: 'x1' }, { value: '10', label: 'x10' }, { value: '100', label: 'x100' }, { value: 'max', label: 'Max' }];
const SORTS = [{ value: 'tier', label: 'Sort: Tier' }, { value: 'income', label: 'Sort: Income' }, { value: 'cost', label: 'Sort: Cost' }];
const FILTERS = [{ value: 'all', label: 'Show: All' }, { value: 'affordable', label: 'Show: Affordable' }, { value: 'owned', label: 'Show: Owned' }];
const LAYOUTS = [{ value: 'list', label: 'List' }, { value: 'grid', label: 'Grid' }];

const BusinessCard = memo(function BusinessCard({ id, mode }) {
  const def = BUSINESS_MAP[id];
  const idx = BUSINESSES.indexOf(def);
  const b = useGame((s) => s.businesses[id]);
  const pb = useGame((s) => s.derived.perBiz[id]);
  const sym = useGame((s) => s.settings.currencySymbol);
  const style = useGame((s) => s.settings.numberFormat);
  const prevOwned = useGame((s) => idx === 0 || s.businesses[BUSINESSES[idx - 1].id].level > 0);
  const nMax = useGame((s) => (mode === 'max' ? maxAffordable(def, s.businesses[id].level, s.money, s.derived.perBiz[id].costMult) : 0));
  const [n, setN] = useState(0);
  const room = MAX_LEVEL - b.level;
  const want = Math.max(1, Math.min(room, mode === 'max' ? nMax : Number(mode)));
  const cost = b.unlocked ? costOf(def, b.level, want, pb.costMult) : def.unlockCost;
  const afford = useGame((s) => (b.unlocked ? room > 0 : true) && s.money >= cost);
  const eta = useGame((s) => {
    const need = cost - s.money;
    if (need <= 0) return 0;
    return s.derived.totalIps > 0 ? Math.ceil(need / s.derived.totalIps) : -1;
  });

  const buy = async () => {
    const g = useGame.getState();
    if (!b.unlocked) {
      const r = g.unlockBusiness(id);
      if (r.ok) { sfx('buy'); haptic(15); setN((x) => x + 1); }
      else {
        sfx('error');
        if (r.reason === 'locked') g && useUI.getState().toast({ kind: 'warn', title: 'Not yet', text: 'Buy a level of ' + BUSINESSES[idx - 1].name + ' first.', icon: 'Lock' });
      }
      return;
    }
    if (g.settings.confirmLarge && g.money >= 1e4 && cost >= g.money * 0.8) {
      const ok = await useUI.getState().confirm({ title: 'Large purchase', text: 'This uses most of your balance (' + formatMoney(cost, sym, style) + '). Continue?', confirmLabel: 'Buy' });
      if (!ok) return;
    }
    const r = useGame.getState().buyBusiness(id, mode);
    if (r.ok) { sfx('buy'); haptic(10); setN((x) => x + 1); } else sfx('error');
  };

  const etaText = eta > 0 ? 'Affordable in ' + formatDuration(eta) : eta < 0 ? 'Earn income to afford this' : '';

  if (!b.unlocked) {
    return (
      <div className="card item rel locked">
        {n > 0 ? <span key={n} className="buy-flash" /> : null}
        <div className="item-top">
          <span className="ph-icon"><Icon name="Lock" size={20} /></span>
          <div className="grow">
            <strong>{def.name}</strong>
            <p className="muted small desc">{def.desc}</p>
          </div>
        </div>
        <Button block disabled={!(afford && prevOwned)} onClick={buy}>Unlock for {formatMoney(def.unlockCost, sym, style)}</Button>
        <p className="mute small">{!prevOwned ? 'Requires a level of ' + BUSINESSES[idx - 1].name : etaText}</p>
      </div>
    );
  }

  const nm = nextMilestone(b.level);
  const prevM = [0].concat(MILESTONE_LEVELS).filter((m) => m <= b.level).pop();
  const prog = nm ? (b.level - prevM) / (nm - prevM) : 1;
  const gain = def.baseIncome * pb.mult * want;
  return (
    <div className={'card item rel' + (afford ? ' afford' : '')}>
      {n > 0 ? <span key={n} className="buy-flash" /> : null}
      <div className="item-top">
        <span className="ph-icon"><Icon name={def.icon} size={20} /></span>
        <div className="grow">
          <div className="row"><strong className="grow">{def.name}</strong><span className="pill">Lv {b.level}</span></div>
          <p className="muted small desc">{def.desc}</p>
        </div>
      </div>
      <div className="item-meta">
        <span>Income <strong className="accent-text">{sym + formatNumber(pb.ips, style)}/s</strong></span>
        <span>{formatMult(pb.mult)}{pb.manager ? ' | Managed' : ''}</span>
      </div>
      <div>
        <ProgressBar value={prog} tone="gold" label="Milestone progress" />
        <p className="mute small mt-s">{nm ? 'Next milestone at level ' + nm + ' (x2 income)' : 'All milestones reached'}</p>
      </div>
      {room > 0 ? (
        <Button block disabled={!afford} onClick={buy}>Buy x{want} for {formatMoney(cost, sym, style)}</Button>
      ) : (
        <Button block variant="ghost" disabled>Max level</Button>
      )}
      <p className="mute small">{room > 0 ? '+' + sym + formatNumber(gain, style) + '/s from this purchase' : ''}{!afford && room > 0 && etaText ? ' | ' + etaText : ''}</p>
    </div>
  );
});

function BusinessesInner() {
  const mode = useGame((s) => s.settings.buyMode);
  const sort = useGame((s) => s.settings.bizSort);
  const filter = useGame((s) => s.settings.bizFilter);
  const layout = useGame((s) => s.settings.cardLayout);
  const upd = useGame((s) => s.updateSettings);
  const key = useGame((s) => {
    let list = BUSINESSES.map((b) => b.id);
    const cost1 = (id) => costOf(BUSINESS_MAP[id], s.businesses[id].level, 1, s.derived.perBiz[id].costMult);
    if (filter === 'owned') list = list.filter((id) => s.businesses[id].level > 0);
    else if (filter === 'affordable') list = list.filter((id) => s.businesses[id].unlocked && s.money >= cost1(id));
    if (sort === 'income') list.sort((a, b) => s.derived.perBiz[b].ips - s.derived.perBiz[a].ips);
    else if (sort === 'cost') list.sort((a, b) => cost1(a) - cost1(b));
    return list.join(',');
  });
  const ids = key ? key.split(',') : [];
  return (
    <div className="stack">
      <PageHeader title="Businesses" subtitle="Level up to earn more every second" icon="Store" />
      <Segmented label="Buy amount" options={MODES} value={mode} onChange={(v) => upd({ buyMode: v })} />
      <div className="grid2">
        <Select label="Sort businesses" value={sort} options={SORTS} onChange={(v) => upd({ bizSort: v })} />
        <Select label="Filter businesses" value={filter} options={FILTERS} onChange={(v) => upd({ bizFilter: v })} />
      </div>
      <Segmented label="Card layout" options={LAYOUTS} value={layout} onChange={(v) => upd({ cardLayout: v })} />
      {ids.length === 0 ? <EmptyState icon="Store" title="Nothing to show" text="Change the filter to see more businesses." /> : (
        <div className={(layout === 'grid' ? 'biz-grid' : 'stack') + ' stagger'}>
          {ids.map((id, i) => <div key={id} style={{ '--k': i }}><BusinessCard id={id} mode={mode} /></div>)}
        </div>
      )}
    </div>
  );
}

export default function Businesses() {
  return <Reveal><BusinessesInner /></Reveal>;
}
