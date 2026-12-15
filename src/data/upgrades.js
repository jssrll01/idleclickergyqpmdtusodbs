import { BUSINESSES } from './businesses.js';

const U = (o) => ({ kind: 'mul', target: null, req: [], maxLevel: 1, growth: 1, ...o });

const base = [
  U({ id: 'click_power', group: 'click', name: 'Firm Handshake', desc: 'Adds 1 base value to every click per level.', icon: 'Hand', stat: 'clickAdd', kind: 'add', per: 1, baseCost: 10, growth: 1.5, maxLevel: 60 }),
  U({ id: 'click_pct', group: 'click', name: 'Sales Pitch', desc: 'Clicks earn +0.5% of passive income per level.', icon: 'Megaphone', stat: 'clickPct', kind: 'add', per: 0.005, baseCost: 500, growth: 1.55, maxLevel: 40 }),
  U({ id: 'click_mult', group: 'click', name: 'Brand Presence', desc: 'Multiplies click value by 1.4 per level.', icon: 'Star', stat: 'clickMult', kind: 'mul', per: 1.4, baseCost: 5000, growth: 2.8, maxLevel: 25 }),
  U({ id: 'crit_chance', group: 'click', name: 'Lucky Streak', desc: '+1% critical click chance per level.', icon: 'Sparkles', stat: 'critChance', kind: 'add', per: 0.01, baseCost: 250, growth: 1.8, maxLevel: 40 }),
  U({ id: 'crit_power', group: 'click', name: 'Big Deal', desc: '+0.5x critical multiplier per level.', icon: 'Zap', stat: 'critMult', kind: 'add', per: 0.5, baseCost: 1500, growth: 2, maxLevel: 30 }),
  U({ id: 'combo_cap', group: 'click', name: 'Momentum', desc: '+10 combo cap per level.', icon: 'Flame', stat: 'comboCap', kind: 'add', per: 10, baseCost: 800, growth: 1.8, maxLevel: 20 }),
  U({ id: 'auto_click', group: 'click', name: 'Auto-Clicker', desc: 'Taps automatically 0.5 times per second per level.', icon: 'MousePointerClick', stat: 'autoClick', kind: 'add', per: 0.5, baseCost: 2500, growth: 1.9, maxLevel: 40 }),

  U({ id: 'global_income', group: 'global', name: 'Operations Excellence', desc: 'Multiplies all income by 1.15 per level.', icon: 'TrendingUp', stat: 'income', kind: 'mul', per: 1.15, baseCost: 10000, growth: 3.6, maxLevel: 30 }),
  U({ id: 'global_discount', group: 'global', name: 'Bulk Purchasing', desc: 'Cuts all business costs by 1% per level.', icon: 'Percent', stat: 'costDisc', kind: 'add', per: 0.01, baseCost: 20000, growth: 2.6, maxLevel: 30 }),
  U({ id: 'offline_cap', group: 'global', name: 'Night Shift', desc: 'Adds 2 hours to the offline earning cap per level.', icon: 'Clock', stat: 'offlineCapH', kind: 'add', per: 2, baseCost: 3000, growth: 2.2, maxLevel: 10 }),
  U({ id: 'offline_eff', group: 'global', name: 'Remote Operations', desc: '+5% offline efficiency per level.', icon: 'RefreshCw', stat: 'offlineEff', kind: 'add', per: 0.05, baseCost: 5000, growth: 2.1, maxLevel: 14 }),
  U({ id: 'drop_rate', group: 'global', name: 'Opportunity Radar', desc: 'Lucky bonuses appear 8% more often per level.', icon: 'Gift', stat: 'dropRate', kind: 'add', per: 0.08, baseCost: 4000, growth: 2.3, maxLevel: 10 }),
  U({ id: 'boost_dur', group: 'global', name: 'Overdrive Reserves', desc: 'Timed boosts last 10% longer per level.', icon: 'Timer', stat: 'boostDur', kind: 'add', per: 0.1, baseCost: 6000, growth: 2.4, maxLevel: 10 }),
  U({ id: 'xp_gain', group: 'global', name: 'Business School', desc: '+5% experience gained per level.', icon: 'GraduationCap', stat: 'xpGain', kind: 'add', per: 0.05, baseCost: 2000, growth: 2, maxLevel: 20 }),
  U({ id: 'hire_disc', group: 'global', name: 'HR Partnerships', desc: 'Cuts hiring and training costs by 3% per level.', icon: 'Handshake', stat: 'hireDisc', kind: 'add', per: 0.03, baseCost: 8000, growth: 2.5, maxLevel: 10 }),

  U({ id: 'res_market', group: 'research', name: 'Market Research', desc: 'All income x1.2.', icon: 'Search', stat: 'income', kind: 'mul', per: 1.2, baseCost: 5e4 }),
  U({ id: 'res_lean', group: 'research', name: 'Lean Operations', desc: 'All business costs -5%.', icon: 'Layers', stat: 'costDisc', kind: 'add', per: 0.05, baseCost: 2e5, req: [['res_market', 1]] }),
  U({ id: 'res_analytics', group: 'research', name: 'Data Analytics', desc: '+5% critical click chance.', icon: 'BarChart3', stat: 'critChance', kind: 'add', per: 0.05, baseCost: 3e5, req: [['res_market', 1]] }),
  U({ id: 'res_network', group: 'research', name: 'Partner Network', desc: 'Business synergy strength +10%.', icon: 'Link2', stat: 'synergy', kind: 'add', per: 0.1, baseCost: 2e6, req: [['res_lean', 1]] }),
  U({ id: 'res_training', group: 'research', name: 'Talent Pipeline', desc: 'Hiring and training costs -10%.', icon: 'GraduationCap', stat: 'hireDisc', kind: 'add', per: 0.1, baseCost: 3e6, req: [['res_lean', 1]] }),
  U({ id: 'res_ai', group: 'research', name: 'Automation Suite', desc: 'All income x1.5.', icon: 'Cpu', stat: 'income', kind: 'mul', per: 1.5, baseCost: 5e7, req: [['res_analytics', 1]] }),
  U({ id: 'res_cloud', group: 'research', name: 'Cloud Infrastructure', desc: '+15% offline efficiency.', icon: 'Globe', stat: 'offlineEff', kind: 'add', per: 0.15, baseCost: 1e8, req: [['res_network', 1]] }),
  U({ id: 'res_brand', group: 'research', name: 'Global Brand', desc: 'Click value x2.', icon: 'Award', stat: 'clickMult', kind: 'mul', per: 2, baseCost: 1e8, req: [['res_analytics', 1]] }),
  U({ id: 'res_global', group: 'research', name: 'Worldwide Expansion', desc: 'All income x2.', icon: 'Rocket', stat: 'income', kind: 'mul', per: 2, baseCost: 5e10, req: [['res_ai', 1], ['res_cloud', 1]] }),
  U({ id: 'res_empire', group: 'research', name: 'Empire Mindset', desc: '+25% experience gained.', icon: 'Crown', stat: 'xpGain', kind: 'add', per: 0.25, baseCost: 1e13, req: [['res_global', 1]] }),
];

const biz = [];
for (const b of BUSINESSES) {
  biz.push(U({ id: b.id + '_eff', group: 'business', target: b.id, stat: 'incomeBiz', kind: 'mul', per: 1.4, name: b.name + ' Efficiency', desc: 'This business earns x1.4 income per level.', icon: 'Gauge', baseCost: b.baseCost * 25, growth: 3.2, maxLevel: 10 }));
  biz.push(U({ id: b.id + '_disc', group: 'business', target: b.id, stat: 'bizCostDisc', kind: 'add', per: 0.02, name: b.name + ' Supplier Deals', desc: 'Cuts this business purchase cost by 2% per level.', icon: 'Percent', baseCost: b.baseCost * 40, growth: 3, maxLevel: 10, req: [[b.id + '_eff', 3]] }));
  biz.push(U({ id: b.id + '_exp', group: 'business', target: b.id, stat: 'incomeBiz', kind: 'mul', per: 2, name: b.name + ' Expansion', desc: 'Doubles this business income per level.', icon: 'Layers', baseCost: b.baseCost * 120, growth: 6, maxLevel: 3, req: [[b.id + '_disc', 3]] }));
}

export const UPGRADES = [...base, ...biz];
export const UPGRADE_MAP = Object.fromEntries(UPGRADES.map((u) => [u.id, u]));
export const UPGRADE_GROUPS = ['click', 'global', 'business', 'research'];
