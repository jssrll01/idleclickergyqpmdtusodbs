import { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import { useGame } from '../store/gameStore.js';
import { rollDrop, GOLDEN, LUCKY_MIN_GAP, LUCKY_MAX_GAP, MARKET_EVENTS } from '../data/events.js';
import { sfx, haptic } from '../lib/fx.js';

const rnd = (a, b) => a + Math.random() * (b - a);

export default function EventLayer() {
  const [drop, setDrop] = useState(null);
  const ref = useRef(null);
  ref.current = drop;

  useEffect(() => {
    let alive = true;
    let t1 = 0;
    let t2 = 0;
    let t3 = 0;
    const nextDrop = () => {
      const rate = useGame.getState().derived.dropRate || 1;
      t1 = setTimeout(spawnDrop, (rnd(LUCKY_MIN_GAP, LUCKY_MAX_GAP) * 1000) / rate);
    };
    const spawnDrop = () => {
      if (!alive) return;
      if (!document.hidden && !ref.current) {
        const gold = Math.random() < 0.1;
        const d = gold ? GOLDEN : rollDrop();
        setDrop({ id: d.id, name: d.name, icon: d.icon, gold, x: 12 + Math.random() * 68, y: 24 + Math.random() * 36, k: Date.now() });
        clearTimeout(t3);
        t3 = setTimeout(() => setDrop(null), 12000);
      }
      nextDrop();
    };
    const nextMarket = () => { t2 = setTimeout(startMarket, rnd(240, 480) * 1000); };
    const startMarket = () => {
      if (!alive) return;
      const s = useGame.getState();
      const active = s.effects.some((e) => e.kind === 'market' && e.until > Date.now());
      if (!document.hidden && !active && s.stats.lifetime > 500) {
        s.startMarketEvent(MARKET_EVENTS[Math.floor(Math.random() * MARKET_EVENTS.length)].id);
      }
      nextMarket();
    };
    nextDrop();
    nextMarket();
    return () => { alive = false; clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  if (!drop) return null;
  const collect = () => {
    const d = ref.current;
    if (!d) return;
    setDrop(null);
    useGame.getState().collectDrop(d.id);
    sfx('reward');
    haptic(20);
  };
  return (
    <button key={drop.k} type="button" className={'drop' + (drop.gold ? ' golden' : '')} style={{ left: drop.x + '%', top: drop.y + '%' }} aria-label={'Collect ' + drop.name} onClick={collect}>
      <Icon name={drop.icon} size={24} />
      <span className="drop-name">{drop.name}</span>
    </button>
  );
}
