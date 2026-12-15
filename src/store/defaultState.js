import { BUSINESSES, BUSINESS_MAP, MAX_LEVEL } from '../data/businesses.js';
import { UPGRADES } from '../data/upgrades.js';
import { ROLE_MAP, MAX_STAFF, MAX_EMP_LEVEL } from '../data/employees.js';
import { ACHIEVEMENT_MAP } from '../data/achievements.js';
import { LONG_MAP, SHORT_MAP } from '../data/milestones.js';
import { MAX_PLAYER_LEVEL } from '../lib/progress.js';
import { int, num } from '../lib/num.js';

export const SCHEMA = 1;
export const APP_VERSION = '3.0.0';
export const DASH_STATS = ['ips', 'perClick', 'lifetime', 'level', 'clicks', 'playtime', 'bestIps', 'businesses'];

export const ENUMS = {
  numberFormat: ['short', 'scientific', 'full'],
  motion: ['normal', 'reduced', 'off'],
  clickEffect: ['float', 'ripple', 'burst'],
  density: ['comfortable', 'compact'],
  cardLayout: ['list', 'grid'],
  bizSort: ['tier', 'income', 'cost'],
  bizFilter: ['all', 'affordable', 'owned'],
  accent: ['emerald', 'teal', 'lime', 'cyan'],
  buyMode: ['1', '10', '100', 'max'],
};
const RANGES = { volume: [0, 1], autoSaveSec: [5, 120] };

export function defaultSettings() {
  return {
    currencySymbol: '$', currencyName: 'Dollars', numberFormat: 'short', motion: 'normal', clickEffect: 'float',
    floatingText: true, haptics: true, sound: true, volume: 0.5, density: 'comfortable', cardLayout: 'list',
    dashStats: ['ips', 'perClick', 'lifetime', 'level'], bizSort: 'tier', bizFilter: 'all', leftHanded: false,
    confirmReinvest: true, confirmLarge: true, offlineSummary: true, notifyEvents: true, autoSaveSec: 10,
    accent: 'emerald', buyMode: '1', autoBuyUpgrades: false,
  };
}

export function createDefaultState(now = Date.now()) {
  const businesses = {};
  const bizEarned = {};
  for (const b of BUSINESSES) {
    businesses[b.id] = { level: 0, unlocked: b.unlockCost === 0 };
    bizEarned[b.id] = 0;
  }
  return {
    schema: SCHEMA, money: 0, shares: 0, reinvests: 0, bonus: 0, nextUid: 1,
    player: { level: 1, xp: 0 },
    profile: { name: 'Player', company: 'My Company', avatar: 'User', logo: 'Building2' },
    businesses, upgrades: {}, employees: [], effects: [], cooldowns: { boost: 0 },
    achievements: {},
    milestones: { claimed: {}, challenges: { day: '', items: [] } },
    daily: { lastDay: '', lastAt: 0, streak: 0, best: 0 },
    stats: {
      lifetime: 0, run: 0, clicks: 0, critClicks: 0, playSeconds: 0, bestIps: 0, upgradesBought: 0,
      dropsCollected: 0, employeesHired: 0, offlineEarned: 0, boostsUsed: 0, bizEarned, history: [],
    },
    flags: { onboarded: false, seenVersion: '' },
    log: [],
    settings: defaultSettings(),
    meta: { createdAt: now, savedAt: 0, version: APP_VERSION },
  };
}

export const PERSIST_KEYS = Object.keys(createDefaultState(0));

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const str = (v, d, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f<>]/g, '').slice(0, max) : d);

export function sanitizeSettings(raw) {
  const d = defaultSettings();
  if (!isObj(raw)) return d;
  const o = {};
  for (const k of Object.keys(d)) {
    const dv = d[k];
    const v = raw[k];
    if (typeof dv === 'boolean') o[k] = typeof v === 'boolean' ? v : dv;
    else if (typeof dv === 'number') o[k] = num(v, dv, RANGES[k] ? RANGES[k][0] : 0, RANGES[k] ? RANGES[k][1] : 1e9);
    else if (Array.isArray(dv)) o[k] = Array.isArray(v) ? v.filter((x) => DASH_STATS.includes(x)).slice(0, 6) : dv;
    else if (ENUMS[k]) o[k] = ENUMS[k].includes(v) ? v : dv;
    else o[k] = str(v, dv, k === 'currencySymbol' ? 3 : 16) || dv;
  }
  if (o.dashStats.length === 0) o.dashStats = d.dashStats;
  return o;
}

export function sanitize(raw, now = Date.now()) {
  const s = createDefaultState(now);
  if (!isObj(raw)) return s;

  s.money = num(raw.money, 0);
  s.shares = int(raw.shares, 0, 0, 1e9);
  s.reinvests = int(raw.reinvests, 0, 0, 1e6);
  s.bonus = num(raw.bonus, 0, 0, 100);
  s.nextUid = int(raw.nextUid, 1, 1, 1e9);

  if (isObj(raw.player)) {
    s.player.level = int(raw.player.level, 1, 1, MAX_PLAYER_LEVEL);
    s.player.xp = num(raw.player.xp, 0);
  }
  if (isObj(raw.profile)) {
    s.profile.name = str(raw.profile.name, s.profile.name, 20) || s.profile.name;
    s.profile.company = str(raw.profile.company, s.profile.company, 24) || s.profile.company;
    s.profile.avatar = typeof raw.profile.avatar === 'string' && /^[A-Za-z0-9]{1,24}$/.test(raw.profile.avatar) ? raw.profile.avatar : s.profile.avatar;
    s.profile.logo = typeof raw.profile.logo === 'string' && /^[A-Za-z0-9]{1,24}$/.test(raw.profile.logo) ? raw.profile.logo : s.profile.logo;
  }

  const rb = isObj(raw.businesses) ? raw.businesses : {};
  for (const def of BUSINESSES) {
    const r = isObj(rb[def.id]) ? rb[def.id] : {};
    const level = int(r.level, 0, 0, MAX_LEVEL);
    s.businesses[def.id] = { level, unlocked: def.unlockCost === 0 || level > 0 || r.unlocked === true };
  }

  const ru = isObj(raw.upgrades) ? raw.upgrades : {};
  for (const u of UPGRADES) {
    const l = int(ru[u.id], 0, 0, u.maxLevel);
    if (l > 0) s.upgrades[u.id] = l;
  }

  let maxUid = 0;
  if (Array.isArray(raw.employees)) {
    const seen = {};
    const slots = {};
    for (const e of raw.employees.slice(0, MAX_STAFF)) {
      if (!isObj(e) || !ROLE_MAP[e.role]) continue;
      const uid = typeof e.uid === 'string' && /^e\d+$/.test(e.uid) ? e.uid : null;
      if (!uid || seen[uid]) continue;
      seen[uid] = 1;
      maxUid = Math.max(maxUid, Number(uid.slice(1)));
      let assigned = ROLE_MAP[e.role].scope === 'business' && BUSINESS_MAP[e.assigned] ? e.assigned : null;
      if (assigned) {
        const k = e.role + ':' + assigned;
        if (slots[k]) assigned = null;
        else slots[k] = 1;
      }
      s.employees.push({ uid, role: e.role, name: str(e.name, 'Staff', 24) || 'Staff', level: int(e.level, 1, 1, MAX_EMP_LEVEL), assigned });
    }
  }
  s.nextUid = Math.max(s.nextUid, maxUid + 1);

  if (Array.isArray(raw.effects)) {
    for (const e of raw.effects.slice(0, 12)) {
      if (!isObj(e) || !['income', 'click', 'market'].includes(e.kind)) continue;
      const until = Number(e.until);
      if (!Number.isFinite(until)) continue;
      s.effects.push({ id: str(e.id, 'fx', 24) || 'fx', kind: e.kind, mult: num(e.mult, 1, 0.1, 100), label: str(e.label, 'Effect', 32), until });
    }
  }
  if (isObj(raw.cooldowns)) s.cooldowns.boost = num(raw.cooldowns.boost, 0, 0, 8e15);

  if (isObj(raw.achievements)) for (const id in raw.achievements) if (ACHIEVEMENT_MAP[id] && raw.achievements[id] === true) s.achievements[id] = true;

  if (isObj(raw.milestones)) {
    if (isObj(raw.milestones.claimed)) for (const id in raw.milestones.claimed) if (LONG_MAP[id] && raw.milestones.claimed[id] === true) s.milestones.claimed[id] = true;
    const c = raw.milestones.challenges;
    if (isObj(c) && typeof c.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(c.day) && Array.isArray(c.items)) {
      s.milestones.challenges.day = c.day;
      for (const it of c.items.slice(0, 3)) {
        if (!isObj(it) || !SHORT_MAP[it.tid]) continue;
        s.milestones.challenges.items.push({ tid: it.tid, target: num(it.target, 1, 1), base: num(it.base, 0), claimed: it.claimed === true });
      }
    }
  }

  if (isObj(raw.daily)) {
    s.daily.lastDay = typeof raw.daily.lastDay === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.daily.lastDay) ? raw.daily.lastDay : '';
    s.daily.lastAt = num(raw.daily.lastAt, 0, 0, 8e15);
    s.daily.streak = int(raw.daily.streak, 0, 0, 99999);
    s.daily.best = Math.max(s.daily.streak, int(raw.daily.best, 0, 0, 99999));
  }

  if (isObj(raw.stats)) {
    const st = raw.stats;
    for (const k of Object.keys(s.stats)) {
      if (k === 'bizEarned' || k === 'history') continue;
      s.stats[k] = num(st[k], 0);
    }
    if (isObj(st.bizEarned)) for (const b of BUSINESSES) s.stats.bizEarned[b.id] = num(st.bizEarned[b.id], 0);
    if (Array.isArray(st.history)) {
      s.stats.history = st.history
        .filter((p) => Array.isArray(p) && p.length === 3 && p.every((x) => Number.isFinite(Number(x))))
        .slice(-240)
        .map((p) => [Number(p[0]), Number(p[1]), Number(p[2])]);
    }
  }

  if (isObj(raw.flags)) {
    s.flags.onboarded = raw.flags.onboarded === true;
    s.flags.seenVersion = str(raw.flags.seenVersion, '', 12);
  }

  if (Array.isArray(raw.log)) {
    s.log = raw.log
      .filter((e) => isObj(e) && typeof e.text === 'string')
      .slice(0, 40)
      .map((e) => ({ t: num(e.t, 0, 0, 8e15), text: str(e.text, '', 120), kind: str(e.kind, 'info', 12) }));
  }

  s.settings = sanitizeSettings(raw.settings);
  if (isObj(raw.meta)) {
    s.meta.createdAt = num(raw.meta.createdAt, now, 0, 8e15);
    s.meta.savedAt = num(raw.meta.savedAt, 0, 0, 8e15);
  }
  return s;
}
