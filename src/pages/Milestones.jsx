import { memo, useEffect, useState } from 'react';
import Reveal from '../components/Reveal.jsx';
import ClaimRow from '../components/ClaimRow.jsx';
import { Segmented } from '../components/ui/Controls.jsx';
import { Card, PageHeader, EmptyState } from '../components/ui/Primitives.jsx';
import useNow from '../hooks/useNow.js';
import { useGame } from '../store/gameStore.js';
import { LONG_MILESTONES, SHORT_MAP, CHALLENGE_REWARD } from '../data/milestones.js';
import { getMetric, challengeProgress } from '../lib/progress.js';
import { formatDuration } from '../lib/format.js';

const TABS = [{ value: 'daily', label: 'Challenges' }, { value: 'long', label: 'Long-term' }];

const ChallengeRow = memo(function ChallengeRow({ it, index }) {
  const t = SHORT_MAP[it.tid];
  const permille = useGame((s) => Math.min(1000, Math.floor((challengeProgress(s, it) / it.target) * 1000)));
  const claim = useGame((s) => s.claimChallenge);
  return <ClaimRow id={index} icon={t.icon} name={t.text(it.target)} desc="Daily challenge" permille={permille} claimed={it.claimed} reward={CHALLENGE_REWARD} onClaim={claim} index={index} />;
});

const LongRow = memo(function LongRow({ m, index }) {
  const permille = useGame((s) => Math.min(1000, Math.floor((getMetric(s, m.metric) / m.target) * 1000)));
  const claimed = useGame((s) => !!s.milestones.claimed[m.id]);
  const claim = useGame((s) => s.claimMilestone);
  return <ClaimRow id={m.id} icon={m.icon} name={m.name} desc={m.desc} permille={permille} claimed={claimed} reward={m.reward} onClaim={claim} index={index} />;
});

function MilestonesInner() {
  const [tab, setTab] = useState('daily');
  const now = useNow(1000);
  const items = useGame((s) => s.milestones.challenges.items);
  useEffect(() => { useGame.getState().ensureChallenges(); }, []);
  const d = new Date(now);
  const midnight = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime();
  return (
    <div className="stack">
      <PageHeader title="Milestones" subtitle="Short-term challenges and long-term goals" icon="Target" />
      <Segmented label="Milestone type" options={TABS} value={tab} onChange={setTab} />
      {tab === 'daily' ? (
        <>
          <Card><div className="row"><span className="muted grow">New challenges in</span><strong>{formatDuration((midnight - now) / 1000)}</strong></div></Card>
          {items.length === 0 ? <EmptyState icon="Target" title="Preparing challenges" text="Your daily set will appear in a moment." /> : (
            <div className="stack stagger">{items.map((it, i) => <div key={it.tid} style={{ '--k': i }}><ChallengeRow it={it} index={i} /></div>)}</div>
          )}
        </>
      ) : (
        <div className="stack stagger">{LONG_MILESTONES.map((m, i) => <div key={m.id} style={{ '--k': i }}><LongRow m={m} index={i} /></div>)}</div>
      )}
    </div>
  );
}

export default function Milestones() {
  return <Reveal><MilestonesInner /></Reveal>;
}
