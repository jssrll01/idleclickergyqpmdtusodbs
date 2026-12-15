import { describeMetric } from './metrics.js';
import { formatNumber } from '../lib/format.js';

const L = (id, name, metric, target, icon, i) => ({
  id, name, metric, target, icon,
  desc: describeMetric(metric, target),
  reward: { cashSecs: 300 * (i + 1), cashMin: 200 * Math.pow(5, Math.min(i, 8)), xp: 30 + i * 15, mult: i % 3 === 2 ? 0.01 : 0 },
});

export const LONG_MILESTONES = [
  L('m_seed', 'Seed Round', 'lifetime', 1e4, 'Coins', 0),
  L('m_series_a', 'Series A', 'lifetime', 1e6, 'Coins', 1),
  L('m_series_b', 'Series B', 'lifetime', 1e8, 'Coins', 2),
  L('m_ipo', 'Initial Public Offering', 'lifetime', 1e10, 'Landmark', 3),
  L('m_blue_chip', 'Blue Chip', 'lifetime', 1e13, 'Crown', 4),
  L('m_multi', 'Multi-Business', 'bizUnlocked', 5, 'Store', 5),
  L('m_conglomerate', 'Conglomerate', 'bizUnlocked', 10, 'Building2', 6),
  L('m_k_sec', 'Thousand a Second', 'ips', 1e3, 'TrendingUp', 7),
  L('m_m_sec', 'Million a Second', 'ips', 1e6, 'TrendingUp', 8),
  L('m_payroll', 'Growing Payroll', 'employeesHired', 8, 'Users', 9),
  L('m_skilled', 'Skilled Operator', 'playerLevel', 15, 'Star', 10),
  L('m_reinvest', 'First Reinvestment', 'reinvests', 1, 'Repeat', 11),
];

export const LONG_MAP = Object.fromEntries(LONG_MILESTONES.map((m) => [m.id, m]));

const lv = (ctx) => 1 + Math.floor(ctx.level / 8);

export const SHORT_TEMPLATES = [
  { id: 't_tap', icon: 'MousePointerClick', metric: 'clicks', target: (c) => 60 * lv(c), text: (n) => 'Tap ' + n + ' times' },
  { id: 't_earn', icon: 'Coins', metric: 'lifetime', target: (c) => Math.max(1000, c.ips * 1200), text: (n) => 'Earn ' + formatNumber(n) },
  { id: 't_levels', icon: 'Layers', metric: 'totalLevels', target: (c) => 10 + Math.floor(c.level / 2), text: (n) => 'Buy ' + n + ' business levels' },
  { id: 't_drops', icon: 'Gift', metric: 'drops', target: () => 3, text: (n) => 'Collect ' + n + ' lucky bonuses' },
  { id: 't_crits', icon: 'Zap', metric: 'critClicks', target: (c) => 10 + c.level, text: (n) => 'Land ' + n + ' critical clicks' },
  { id: 't_upgrades', icon: 'Cog', metric: 'upgradesBought', target: (c) => 3 + Math.floor(c.level / 10), text: (n) => 'Buy ' + n + ' upgrade levels' },
];

export const SHORT_MAP = Object.fromEntries(SHORT_TEMPLATES.map((t) => [t.id, t]));
export const CHALLENGE_REWARD = { cashSecs: 300, cashMin: 200, xp: 25, mult: 0 };

export const DAILY_REWARDS = [
  { day: 1, cashSecs: 120, cashMin: 100, xp: 10 },
  { day: 2, cashSecs: 180, cashMin: 250, xp: 15 },
  { day: 3, cashSecs: 300, cashMin: 600, xp: 20 },
  { day: 4, cashSecs: 420, cashMin: 1500, xp: 25 },
  { day: 5, cashSecs: 600, cashMin: 4000, xp: 30 },
  { day: 6, cashSecs: 900, cashMin: 10000, xp: 40 },
  { day: 7, cashSecs: 1800, cashMin: 30000, xp: 100, mult: 0.01, boost: { kind: 'income', mult: 2, secs: 300 } },
];
