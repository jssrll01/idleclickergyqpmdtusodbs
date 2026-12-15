import { formatNumber, formatDuration } from '../lib/format.js';

const f = (n) => formatNumber(n, 'short');

export function describeMetric(m, t) {
  switch (m) {
    case 'lifetime': return 'Earn ' + f(t) + ' in total.';
    case 'clicks': return 'Tap ' + f(t) + ' times.';
    case 'critClicks': return 'Land ' + f(t) + ' critical clicks.';
    case 'bizUnlocked': return 'Unlock ' + t + ' businesses.';
    case 'totalLevels': return 'Own ' + f(t) + ' business levels in total.';
    case 'ips': return 'Reach ' + f(t) + ' income per second.';
    case 'upgradesBought': return 'Buy ' + f(t) + ' upgrade levels.';
    case 'employeesHired': return 'Hire ' + t + ' employees.';
    case 'playSeconds': return 'Play for ' + formatDuration(t) + '.';
    case 'bestStreak': return 'Reach a ' + t + ' day bonus streak.';
    case 'reinvests': return 'Reinvest ' + t + (t === 1 ? ' time.' : ' times.');
    case 'drops': return 'Collect ' + t + ' lucky bonuses.';
    case 'playerLevel': return 'Reach player level ' + t + '.';
    default: return '';
  }
}
