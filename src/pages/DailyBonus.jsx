import { useState } from 'react';
import Reveal from '../components/Reveal.jsx';
import Icon from '../components/Icon.jsx';
import Button from '../components/ui/Button.jsx';
import RewardChips from '../components/RewardChips.jsx';
import { Card, PageHeader } from '../components/ui/Primitives.jsx';
import useNow from '../hooks/useNow.js';
import { useGame } from '../store/gameStore.js';
import { DAILY_REWARDS } from '../data/milestones.js';
import { dailyStatus, rewardCash } from '../lib/progress.js';
import { formatMoney, formatDuration } from '../lib/format.js';
import { sfx, haptic } from '../lib/fx.js';

function DailyInner() {
  const now = useNow(1000);
  const daily = useGame((s) => s.daily);
  const ips = useGame((s) => s.derived.totalIps);
  const sym = useGame((s) => s.settings.currencySymbol);
  const style = useGame((s) => s.settings.numberFormat);
  const [burst, setBurst] = useState(-1);
  const st = dailyStatus({ daily }, now);
  const done = st.canClaim ? (st.streakNext - 1) % 7 : daily.streak > 0 ? ((daily.streak - 1) % 7) + 1 : 0;
  const d = new Date(now);
  const midnight = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime();
  const todayIdx = (st.streakNext - 1) % 7;

  const claim = () => {
    const r = useGame.getState().claimDaily();
    if (r.ok) { setBurst(r.day - 1); sfx('reward'); haptic([20, 40, 20]); } else sfx('error');
  };

  let note = '';
  if (st.reason === 'clock') note = 'Your device clock is earlier than your last claim. Rewards resume once the date catches up.';
  else if (st.reason === 'claimed') note = 'Claimed today. Next reward in ' + formatDuration((midnight - now) / 1000) + '.';
  else if (st.broken) note = 'Your streak was reset. Start again at day 1.';

  return (
    <div className="stack">
      <PageHeader title="Daily Bonus" subtitle={'Streak ' + daily.streak + ' | Best ' + daily.best} icon="CalendarCheck" />
      <div className="cal">
        {DAILY_REWARDS.map((r, i) => {
          const state = i < done ? 'done' : st.canClaim && i === done ? 'today' : 'next';
          return (
            <div key={r.day} className={'day' + (state === 'today' ? ' today' : '') + (state === 'done' ? ' done' : '') + (i === 6 ? ' big' : '')}>
              {burst === i ? <span className="ring" /> : null}
              <span className="mute small">Day {r.day}</span>
              <Icon name={state === 'done' ? 'Check' : i === 6 ? 'Crown' : 'Gift'} size={22} />
              <strong className="small">{formatMoney(rewardCash({ totalIps: ips }, r), sym, style)}</strong>
            </div>
          );
        })}
      </div>
      <Card gold={st.canClaim}>
        <strong>{st.canClaim ? 'Day ' + (todayIdx + 1) + ' reward' : 'Come back tomorrow'}</strong>
        <div className="mt-s"><RewardChips reward={DAILY_REWARDS[st.canClaim ? todayIdx : Math.max(0, done) % 7]} /></div>
        {note ? <p className="muted small mt">{note}</p> : null}
        <div className="mt"><Button block variant="gold" disabled={!st.canClaim} onClick={claim}>{st.canClaim ? 'Claim reward' : 'Already claimed'}</Button></div>
      </Card>
    </div>
  );
}

export default function DailyBonus() {
  return <Reveal><DailyInner /></Reveal>;
}
