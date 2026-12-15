import Reveal from '../components/Reveal.jsx';
import Icon from '../components/Icon.jsx';
import Button from '../components/ui/Button.jsx';
import InstallCard from '../components/InstallCard.jsx';
import { Card, PageHeader, SectionTitle } from '../components/ui/Primitives.jsx';
import { useGame } from '../store/gameStore.js';
import { APP_VERSION } from '../store/defaultState.js';

const SHORTCUTS = [['Space', 'Tap to earn'], ['1 to 5', 'Open a main tab'], ['B', 'Activate Double Income boost']];
const CHANGELOG = [
  { v: '3.0.0', items: [
    'Ten business ladder with milestone multipliers',
    'Click, global, business and research upgrades',
    'Staff with roles, levels and assignments',
    'Offline earnings with cap and efficiency upgrades',
    'Achievements, daily challenges, long-term milestones and a 7 day bonus streak',
    'Reinvest system for permanent income shares',
    'Lucky bonuses, golden opportunities and market events',
    'Charts, statistics, full customization, export and import',
    'Installable app with offline support',
  ] },
];

function AboutInner() {
  return (
    <div className="stack">
      <PageHeader title="About" subtitle={'Idle Clicker v' + APP_VERSION} icon="Info" />
      <Card>
        <p className="muted">Start a small business, hire a team and grow an empire. Everything runs on your device with virtual currency only. There are no payments, no ads and no accounts.</p>
        <div className="mt"><Button block variant="ghost" onClick={() => useGame.getState().setFlag('onboarded', false)}><Icon name="BookOpen" size={18} />How to play</Button></div>
      </Card>
      <InstallCard />
      <SectionTitle>Keyboard shortcuts</SectionTitle>
      <Card>
        {SHORTCUTS.map((s) => <div className="list-row" key={s[0]}><span className="muted">{s[1]}</span><span className="pill">{s[0]}</span></div>)}
      </Card>
      <SectionTitle>Changelog</SectionTitle>
      {CHANGELOG.map((c) => (
        <Card key={c.v}>
          <strong>Version {c.v}</strong>
          <ul className="steps mt-s">{c.items.map((t) => <li key={t}>{t}</li>)}</ul>
        </Card>
      ))}
    </div>
  );
}

export default function About() {
  return <Reveal><AboutInner /></Reveal>;
}
