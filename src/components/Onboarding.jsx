import { useState } from 'react';
import Icon from './Icon.jsx';
import Button from './ui/Button.jsx';
import { Sheet } from './ui/Modal.jsx';
import { useGame } from '../store/gameStore.js';
import { APP_VERSION } from '../store/defaultState.js';

const STEPS = [
  { icon: 'MousePointerClick', title: 'Tap to earn', text: 'Tap the big button to earn money. Fast taps build a combo, and lucky taps land critical hits.' },
  { icon: 'Store', title: 'Build businesses', text: 'Spend money to level up businesses. Every milestone level doubles that business income.' },
  { icon: 'Users', title: 'Upgrade and hire', text: 'Buy upgrades and hire staff. Managers level your businesses for you while you play and while you are away.' },
  { icon: 'Repeat', title: 'Earn while away', text: 'Your businesses keep earning offline. When growth slows, Reinvest for a permanent income bonus.' },
];

export default function Onboarding() {
  const done = useGame((s) => s.flags.onboarded);
  const [i, setI] = useState(0);
  const last = i === STEPS.length - 1;
  const st = STEPS[i];
  const finish = () => {
    const g = useGame.getState();
    g.setFlag('onboarded', true);
    g.setFlag('seenVersion', APP_VERSION);
    setI(0);
  };
  return (
    <Sheet
      open={!done}
      onClose={finish}
      title="How to play"
      footer={(
        <>
          {i > 0 ? <Button variant="ghost" onClick={() => setI(i - 1)}>Back</Button> : <Button variant="ghost" onClick={finish}>Skip</Button>}
          <Button onClick={last ? finish : () => setI(i + 1)}>{last ? 'Start playing' : 'Next'}</Button>
        </>
      )}
    >
      <div className="how">
        <span className="how-ico"><Icon name={st.icon} size={32} /></span>
        <h3>{st.title}</h3>
        <p className="muted">{st.text}</p>
        <div className="dots" aria-hidden="true">{STEPS.map((_, n) => <i key={n} className={n === i ? 'on' : ''} />)}</div>
      </div>
    </Sheet>
  );
}
