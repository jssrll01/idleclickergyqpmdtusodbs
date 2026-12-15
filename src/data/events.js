export const BOOST_COOLDOWN = 600;
export const LUCKY_MIN_GAP = 45;
export const LUCKY_MAX_GAP = 150;

export const BOOSTS = [
  { id: 'boost_income', name: 'Double Income', kind: 'income', mult: 2, secs: 60, icon: 'Zap' },
];
export const BOOST_MAP = Object.fromEntries(BOOSTS.map((b) => [b.id, b]));

export const DROPS = [
  { id: 'drop_cash', name: 'Cash Bundle', icon: 'Banknote', weight: 50, effect: { cashSecs: 90, cashMin: 60 } },
  { id: 'drop_boost', name: 'Income Surge', icon: 'TrendingUp', weight: 30, effect: { boost: { kind: 'income', mult: 2, secs: 30 } } },
  { id: 'drop_click', name: 'Click Frenzy', icon: 'MousePointerClick', weight: 20, effect: { boost: { kind: 'click', mult: 5, secs: 20 } } },
];
export const DROP_MAP = Object.fromEntries(DROPS.map((d) => [d.id, d]));

export const GOLDEN = { id: 'golden', name: 'Golden Opportunity', icon: 'Crown', effect: { cashSecs: 600, cashMin: 500, boost: { kind: 'income', mult: 3, secs: 20 } } };

export const MARKET_EVENTS = [
  { id: 'mk_bull', name: 'Bull Market', desc: 'Income up 25% for a while.', mult: 1.25, secs: 90 },
  { id: 'mk_boom', name: 'Retail Boom', desc: 'Income up 50% for a short time.', mult: 1.5, secs: 45 },
  { id: 'mk_slow', name: 'Slow Season', desc: 'Income down 20% for a while.', mult: 0.8, secs: 60 },
  { id: 'mk_audit', name: 'Tax Audit', desc: 'Income down 30% for a short time.', mult: 0.7, secs: 45 },
];
export const MARKET_MAP = Object.fromEntries(MARKET_EVENTS.map((m) => [m.id, m]));

export function rollDrop(rand = Math.random) {
  const total = DROPS.reduce((a, d) => a + d.weight, 0);
  let r = rand() * total;
  for (const d of DROPS) {
    r -= d.weight;
    if (r <= 0) return d;
  }
  return DROPS[0];
}
