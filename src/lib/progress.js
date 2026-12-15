import { ACHIEVEMENTS } from '../data/achievements.js';
import { LONG_MILESTONES, SHORT_TEMPLATES, SHORT_MAP } from '../data/milestones.js';

export const MAX_PLAYER_LEVEL = 100;
export const RANKS = [[1, 'Street Vendor'], [5, 'Market Seller'], [10, 'Shopkeeper'], [15, 'Entrepreneur'], [22, 'Executive'], [30, 'Director'], [40, 'Magnate'], [55, 'Mogul'], [75, 'Tycoon'], [95, 'Legend']];

export function xpForLevel(l) {
  return Math.round(50 * Math.pow(1.28, l - 1));
}

export function addXp(player, amount, mult = 1) {
  let level = player.level;
  let xp = player.xp + Math.max(0, amount) * mult;
  let up = 0;
  while (level < MAX_PLAYER_LEVEL && xp >= xpForLevel(level)) {
    xp -= xpForLevel(level);
    level++;
    up++;
  }
  if (level >= MAX_PLAYER_LEVEL) xp = Math.min(xp, xpForLevel(MAX_PLAYER_LEVEL) - 1);
  return { player: { level, xp }, up };
}

export function rankFor(level) {
  let t = RANKS[0][1];
  for (const r of RANKS) if (level >= r[0]) t = r[1];
  return t;
}

export function nextRank(level) {
  for (const r of RANKS) if (level < r[0]) return r;
  return null;
}

export function getMetric(s, k) {
  switch (k) {
    case 'lifetime': return s.stats.lifetime;
    case 'clicks': return s.stats.clicks;
    case 'critClicks': return s.stats.critClicks;
    case 'ips': return Math.max(s.stats.bestIps, s.derived ? s.derived.totalIps : 0);
    case 'bizUnlocked': { let n = 0; for (const id in s.businesses) if (s.businesses[id].unlocked) n++; return n; }
    case 'totalLevels': { let n = 0; for (const id in s.businesses) n += s.businesses[id].level; return n; }
    case 'upgradesBought': return s.stats.upgradesBought;
    case 'employeesHired': return s.stats.employeesHired;
    case 'playSeconds': return s.stats.playSeconds;
    case 'bestStreak': return s.daily.best;
    case 'reinvests': return s.reinvests;
    case 'drops': return s.stats.dropsCollected;
    case 'playerLevel': return s.player.level;
    default: return 0;
  }
}

export function rewardCash(d, r) {
  return Math.max(r.cashMin || 0, (d ? d.totalIps : 0) * (r.cashSecs || 0));
}

const pad = (n) => (n < 10 ? '0' + n : String(n));

export function dayKey(ms) {
  const d = new Date(ms);
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
}

export function dayDiff(a, b) {
  const pa = a.split('-').map(Number);
  const pb = b.split('-').map(Number);
  return Math.round((Date.UTC(pb[0], pb[1] - 1, pb[2]) - Date.UTC(pa[0], pa[1] - 1, pa[2])) / 86400000);
}

export function dailyStatus(s, now) {
  const today = dayKey(now);
  const last = s.daily.lastDay;
  if (!last) return { canClaim: true, today, streakNext: 1, broken: false, reason: '' };
  const diff = dayDiff(last, today);
  if (diff < 0 || now < s.daily.lastAt) return { canClaim: false, today, streakNext: s.daily.streak, broken: false, reason: 'clock' };
  if (diff === 0) return { canClaim: false, today, streakNext: s.daily.streak, broken: false, reason: 'claimed' };
  return { canClaim: true, today, streakNext: diff === 1 ? s.daily.streak + 1 : 1, broken: diff > 1, reason: '' };
}

function hashStr(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildChallenges(s, key) {
  const rng = mulberry32(hashStr(key));
  const pool = SHORT_TEMPLATES.slice();
  const ctx = { ips: s.derived ? s.derived.totalIps : 0, level: s.player.level };
  const items = [];
  for (let i = 0; i < 3 && pool.length; i++) {
    const k = Math.floor(rng() * pool.length);
    const t = pool.splice(k, 1)[0];
    items.push({ tid: t.id, target: Math.max(1, Math.floor(t.target(ctx))), base: getMetric(s, t.metric), claimed: false });
  }
  return { day: key, items };
}

export function challengeProgress(s, it) {
  const t = SHORT_MAP[it.tid];
  if (!t) return 0;
  return Math.max(0, Math.min(it.target, getMetric(s, t.metric) - it.base));
}

export function claimableCount(s, now = Date.now()) {
  let n = 0;
  for (const a of ACHIEVEMENTS) if (!s.achievements[a.id] && getMetric(s, a.metric) >= a.target) n++;
  for (const m of LONG_MILESTONES) if (!s.milestones.claimed[m.id] && getMetric(s, m.metric) >= m.target) n++;
  for (const it of s.milestones.challenges.items) if (!it.claimed && challengeProgress(s, it) >= it.target) n++;
  if (dailyStatus(s, now).canClaim) n++;
  return n;
}
