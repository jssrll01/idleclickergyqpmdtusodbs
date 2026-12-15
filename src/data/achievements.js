import { describeMetric } from './metrics.js';

const G = (metric, icon, items) =>
  items.map(([target, name], i) => ({
    id: metric + '_' + (i + 1),
    metric,
    target,
    name,
    icon,
    desc: describeMetric(metric, target),
    tier: i,
    reward: { cashSecs: 120 * (i + 1), cashMin: 50 * Math.pow(6, i), xp: 20 * (i + 1), mult: i >= 2 ? 0.01 : 0 },
  }));

export const ACHIEVEMENTS = [
  ...G('lifetime', 'Coins', [[1e3, 'First Thousand'], [1e5, 'Hundred Grand'], [1e7, 'Eight Figures'], [1e9, 'Billionaire'], [1e12, 'Trillionaire'], [1e15, 'Quadrillionaire']]),
  ...G('clicks', 'MousePointerClick', [[100, 'Warm Up'], [1000, 'Busy Fingers'], [10000, 'Click Machine'], [100000, 'Relentless']]),
  ...G('critClicks', 'Zap', [[50, 'Sharp Eye'], [500, 'Deal Closer']]),
  ...G('bizUnlocked', 'Store', [[3, 'Small Chain'], [5, 'Regional Player'], [7, 'Industry Leader'], [10, 'Full Ladder']]),
  ...G('totalLevels', 'Layers', [[50, 'Getting Started'], [250, 'Growing Fast'], [1000, 'Serious Operator'], [5000, 'Empire Builder']]),
  ...G('ips', 'TrendingUp', [[100, 'Steady Stream'], [1e4, 'River of Cash'], [1e6, 'Money Machine'], [1e9, 'Income Giant'], [1e12, 'Economic Force']]),
  ...G('upgradesBought', 'Cog', [[10, 'Tinkerer'], [50, 'Optimizer'], [150, 'Master Planner']]),
  ...G('employeesHired', 'Users', [[1, 'First Hire'], [5, 'Growing Team'], [15, 'Corporate Staff']]),
  ...G('playSeconds', 'Clock', [[3600, 'Settled In'], [36000, 'Dedicated'], [172800, 'Long Haul']]),
  ...G('bestStreak', 'CalendarCheck', [[3, 'Showing Up'], [7, 'Perfect Week']]),
  ...G('reinvests', 'Repeat', [[1, 'Fresh Start'], [5, 'Serial Investor']]),
  ...G('drops', 'Gift', [[5, 'Lucky Day'], [50, 'Opportunist']]),
  ...G('playerLevel', 'Star', [[10, 'Rising Star'], [25, 'Seasoned Pro']]),
];

export const ACHIEVEMENT_MAP = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a]));
