import { Link } from 'react-router-dom';
import Reveal from '../components/Reveal.jsx';
import Icon from '../components/Icon.jsx';
import InstallCard from '../components/InstallCard.jsx';
import { PageHeader } from '../components/ui/Primitives.jsx';
import { useGame } from '../store/gameStore.js';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { LONG_MILESTONES } from '../data/milestones.js';
import { getMetric, challengeProgress, dailyStatus } from '../lib/progress.js';
import { reinvestGain } from '../lib/economy.js';

const LINKS = [
  { path: '/statistics', icon: 'BarChart3', title: 'Statistics', text: 'Charts, records and breakdowns' },
  { path: '/achievements', icon: 'Trophy', title: 'Achievements', text: 'Goals with cash and bonus rewards' },
  { path: '/milestones', icon: 'Target', title: 'Milestones', text: 'Daily challenges and long-term goals' },
  { path: '/daily', icon: 'CalendarCheck', title: 'Daily Bonus', text: 'Seven day streak calendar' },
  { path: '/reinvest', icon: 'Repeat', title: 'Reinvest', text: 'Reset for a permanent income bonus' },
  { path: '/settings', icon: 'Settings', title: 'Settings', text: 'Customize, save and restore' },
  { path: '/about', icon: 'Info', title: 'About', text: 'How to play, shortcuts, changelog' },
];

function MoreInner() {
  const ach = useGame((s) => ACHIEVEMENTS.filter((a) => !s.achievements[a.id] && getMetric(s, a.metric) >= a.target).length);
  const ms = useGame((s) => LONG_MILESTONES.filter((m) => !s.milestones.claimed[m.id] && getMetric(s, m.metric) >= m.target).length + s.milestones.challenges.items.filter((it) => !it.claimed && challengeProgress(s, it) >= it.target).length);
  const daily = useGame((s) => (dailyStatus(s, Date.now()).canClaim ? 1 : 0));
  const reinv = useGame((s) => (reinvestGain(s) >= 1 ? 1 : 0));
  const badge = { '/achievements': ach, '/milestones': ms, '/daily': daily };
  return (
    <div className="stack">
      <PageHeader title="More" subtitle="Everything else in your company" icon="Menu" />
      <InstallCard />
      <div className="stack stagger">
        {LINKS.map((l, i) => {
          const n = badge[l.path] || 0;
          return (
            <Link key={l.path} to={l.path} className="card link-row" style={{ '--k': i }}>
              <span className="ph-icon"><Icon name={l.icon} size={20} /></span>
              <div className="grow"><strong>{l.title}</strong><p className="muted small">{l.text}</p></div>
              {n > 0 ? <span className="chip gold">{n} ready</span> : null}
              {l.path === '/reinvest' && reinv ? <span className="chip good">Available</span> : null}
              <Icon name="ChevronRight" size={18} />
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default function More() {
  return <Reveal><MoreInner /></Reveal>;
}
