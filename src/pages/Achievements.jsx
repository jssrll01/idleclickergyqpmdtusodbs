import { memo, useState } from 'react';
import Reveal from '../components/Reveal.jsx';
import ClaimRow from '../components/ClaimRow.jsx';
import Button from '../components/ui/Button.jsx';
import { Segmented } from '../components/ui/Controls.jsx';
import { Card, ProgressBar, PageHeader, EmptyState } from '../components/ui/Primitives.jsx';
import { useGame } from '../store/gameStore.js';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { getMetric } from '../lib/progress.js';
import { sfx } from '../lib/fx.js';

const FILTERS = [{ value: 'all', label: 'All' }, { value: 'ready', label: 'Ready' }, { value: 'claimed', label: 'Claimed' }];

const AchRow = memo(function AchRow({ a, index }) {
  const permille = useGame((s) => Math.min(1000, Math.floor((getMetric(s, a.metric) / a.target) * 1000)));
  const claimed = useGame((s) => !!s.achievements[a.id]);
  const claim = useGame((s) => s.claimAchievement);
  return <ClaimRow id={a.id} icon={a.icon} name={a.name} desc={a.desc} permille={permille} claimed={claimed} reward={a.reward} onClaim={claim} index={index} />;
});

function AchievementsInner() {
  const [f, setF] = useState('all');
  const readyKey = useGame((s) => ACHIEVEMENTS.filter((a) => !s.achievements[a.id] && getMetric(s, a.metric) >= a.target).map((a) => a.id).join(','));
  const doneKey = useGame((s) => Object.keys(s.achievements).join(','));
  const ready = readyKey ? readyKey.split(',') : [];
  const done = doneKey ? doneKey.split(',') : [];
  let list = ACHIEVEMENTS;
  if (f === 'ready') list = ACHIEVEMENTS.filter((a) => ready.indexOf(a.id) >= 0);
  else if (f === 'claimed') list = ACHIEVEMENTS.filter((a) => done.indexOf(a.id) >= 0);
  else list = ACHIEVEMENTS.slice().sort((a, b) => (ready.indexOf(b.id) >= 0 ? 1 : 0) - (ready.indexOf(a.id) >= 0 ? 1 : 0) || (done.indexOf(a.id) >= 0 ? 1 : 0) - (done.indexOf(b.id) >= 0 ? 1 : 0));

  const claimAll = () => {
    const g = useGame.getState();
    let n = 0;
    for (const id of ready) if (g.claimAchievement(id).ok) n++;
    if (n) sfx('reward');
  };

  return (
    <div className="stack">
      <PageHeader title="Achievements" subtitle={done.length + ' of ' + ACHIEVEMENTS.length + ' claimed'} icon="Trophy" />
      <Card>
        <ProgressBar value={done.length / ACHIEVEMENTS.length} tone="gold" label="Achievements claimed" />
        <div className="mt"><Button block variant="gold" disabled={ready.length === 0} onClick={claimAll}>Claim all ({ready.length})</Button></div>
      </Card>
      <Segmented label="Filter achievements" options={FILTERS} value={f} onChange={setF} />
      {list.length === 0 ? <EmptyState icon="Trophy" title="Nothing here yet" text="Keep playing to unlock more." /> : (
        <div className="stack stagger">{list.map((a, i) => <div key={a.id} style={{ '--k': i }}><AchRow a={a} index={i} /></div>)}</div>
      )}
    </div>
  );
}

export default function Achievements() {
  return <Reveal><AchievementsInner /></Reveal>;
}
