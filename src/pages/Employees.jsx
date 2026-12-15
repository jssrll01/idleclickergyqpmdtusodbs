import { memo } from 'react';
import Reveal from '../components/Reveal.jsx';
import Icon from '../components/Icon.jsx';
import Button from '../components/ui/Button.jsx';
import { Select } from '../components/ui/Controls.jsx';
import { Card, ProgressBar, PageHeader, SectionTitle, EmptyState } from '../components/ui/Primitives.jsx';
import { useGame } from '../store/gameStore.js';
import { useUI } from '../store/uiStore.js';
import { ROLES, ROLE_MAP, MAX_STAFF, MAX_EMP_LEVEL, EFFECT_PER_LEVEL } from '../data/employees.js';
import { BUSINESSES, BUSINESS_MAP } from '../data/businesses.js';
import { hireCost, trainCost } from '../lib/economy.js';
import { formatMoney } from '../lib/format.js';
import { sfx, haptic } from '../lib/fx.js';

const effectText = (r, lvl) => {
  const p = Math.round(EFFECT_PER_LEVEL[r] * lvl * 100);
  if (r === 'manager') return '+' + p + '% income, buys up to ' + lvl + ' level(s) per second';
  if (r === 'accountant') return '-' + p + '% purchase cost';
  if (r === 'marketer') return '+' + p + '% income';
  if (r === 'engineer') return '+' + p + '% income for every business';
  return '-' + p + '% training cost';
};

const toast = (t) => useUI.getState().toast(t);

const HireCard = memo(function HireCard({ role }) {
  const count = useGame((s) => s.employees.filter((x) => x.role === role.id).length);
  const full = useGame((s) => s.employees.length >= MAX_STAFF);
  const d = useGame((s) => s.derived);
  const sym = useGame((s) => s.settings.currencySymbol);
  const style = useGame((s) => s.settings.numberFormat);
  const cost = hireCost(role, count, d);
  const afford = useGame((s) => s.money >= cost);
  const hire = () => {
    const r = useGame.getState().hireEmployee(role.id);
    if (r.ok) { sfx('buy'); haptic(12); } else {
      sfx('error');
      if (r.reason === 'full') toast({ kind: 'warn', title: 'Team is full', text: 'You can employ up to ' + MAX_STAFF + ' people.', icon: 'Users' });
    }
  };
  return (
    <div className={'card item' + (afford && !full ? ' afford' : '')}>
      <div className="item-top">
        <span className="ph-icon"><Icon name={role.icon} size={20} /></span>
        <div className="grow">
          <div className="row"><strong className="grow">{role.name}</strong><span className="pill">{count} hired</span></div>
          <p className="muted small">{role.desc}</p>
        </div>
      </div>
      <Button block disabled={full || !afford} onClick={hire}>Hire for {formatMoney(cost, sym, style)}</Button>
    </div>
  );
});

const EmployeeCard = memo(function EmployeeCard({ e }) {
  const role = ROLE_MAP[e.role];
  const d = useGame((s) => s.derived);
  const sym = useGame((s) => s.settings.currencySymbol);
  const style = useGame((s) => s.settings.numberFormat);
  const maxed = e.level >= MAX_EMP_LEVEL;
  const cost = maxed ? 0 : trainCost(role, e.level, d);
  const afford = useGame((s) => !maxed && s.money >= cost);
  const list = useGame((s) => BUSINESSES.filter((b) => s.businesses[b.id].unlocked).map((b) => b.id).join(','));
  const options = [{ value: '', label: 'Unassigned' }].concat((list ? list.split(',') : []).map((id) => ({ value: id, label: BUSINESS_MAP[id].name })));
  const train = () => {
    const r = useGame.getState().trainEmployee(e.uid);
    if (r.ok) { sfx('buy'); haptic(10); } else sfx('error');
  };
  const assign = (v) => {
    const r = useGame.getState().assignEmployee(e.uid, v || null);
    if (!r.ok) {
      sfx('error');
      toast({ kind: 'warn', title: 'Slot taken', text: 'Another ' + role.name + ' already works there.', icon: 'Users' });
    }
  };
  return (
    <div className="card item">
      <div className="item-top">
        <span className="ph-icon"><Icon name={role.icon} size={20} /></span>
        <div className="grow">
          <div className="row"><strong className="grow">{e.name}</strong><span className="pill">Lv {e.level}</span></div>
          <p className="muted small">{role.name} | {effectText(e.role, e.level)}</p>
        </div>
      </div>
      <ProgressBar value={e.level / MAX_EMP_LEVEL} label="Training level" />
      {role.scope === 'business' ? <Select label={'Assign ' + e.name} value={e.assigned || ''} options={options} onChange={assign} /> : <p className="mute small">Works across the whole company.</p>}
      {maxed ? <Button block variant="ghost" disabled>Fully trained</Button> : <Button block variant="ghost" disabled={!afford} onClick={train}>Train for {formatMoney(cost, sym, style)}</Button>}
    </div>
  );
});

function EmployeesInner() {
  const staff = useGame((s) => s.employees);
  return (
    <div className="stack">
      <PageHeader title="Staff" subtitle={staff.length + ' of ' + MAX_STAFF + ' positions filled'} icon="Users" />
      <SectionTitle>Roster</SectionTitle>
      {staff.length === 0 ? <EmptyState icon="Users" title="No employees yet" text="Hire your first team member below." /> : (
        <div className="stack stagger">{staff.map((e, i) => <div key={e.uid} style={{ '--k': i }}><EmployeeCard e={e} /></div>)}</div>
      )}
      <SectionTitle>Hire</SectionTitle>
      <div className="stack">{ROLES.map((r) => <HireCard key={r.id} role={r} />)}</div>
      <Card><p className="muted small">Each business can have one Manager, one Accountant and one Marketer. Engineers and Trainers help the whole company.</p></Card>
    </div>
  );
}

export default function Employees() {
  return <Reveal><EmployeesInner /></Reveal>;
}
