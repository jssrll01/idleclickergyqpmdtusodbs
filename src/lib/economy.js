import { BUSINESSES, MAX_LEVEL, MILESTONE_LEVELS } from '../data/businesses.js';
import { UPGRADES } from '../data/upgrades.js';
import { EFFECT_PER_LEVEL } from '../data/employees.js';
import { clampVal } from './num.js';

/*
  ECONOMY FORMULAS
  cost of buying n levels at level L = baseCost * g^L * (g^n - 1) / (g - 1) * costMult
  income per second of a business   = level * baseIncome * milestoneMult * upgrades * staff * synergy * global * events
  milestoneMult                      = 2 ^ (number of milestone levels reached)
  click value                        = (1 + clickAdd + passiveIps * clickPct) * clickMult * global * events
  offline earnings                   = ips * min(away, cap) * efficiency   (cap 4h base, efficiency 30% base)
  reinvest shares                    = floor(sqrt(lifetime / 1e9)) - shares already owned; each share is +5% income
  All values are plain doubles clamped to 1e300 (see lib/num.js).
*/

export const PRESTIGE_BONUS = 0.05;
export const REINVEST_DIV = 1e9;
export const SHORT_AWAY = 120;

export function milestoneMult(level) {
  let c = 0;
  for (let i = 0; i < MILESTONE_LEVELS.length; i++) {
    if (level >= MILESTONE_LEVELS[i]) c++;
    else break;
  }
  return Math.pow(2, c);
}

export function nextMilestone(level) {
  for (const m of MILESTONE_LEVELS) if (level < m) return m;
  return null;
}

export function costOf(def, level, count, costMult = 1) {
  if (count <= 0) return 0;
  const g = def.growth;
  return clampVal((def.baseCost * Math.pow(g, level) * (Math.pow(g, count) - 1)) / (g - 1) * costMult);
}

export function maxAffordable(def, level, money, costMult = 1) {
  const room = MAX_LEVEL - level;
  if (room <= 0) return 0;
  const g = def.growth;
  const first = def.baseCost * Math.pow(g, level) * costMult;
  if (!(first > 0) || !(money >= first)) return 0;
  let n = Math.floor(Math.log(1 + (money * (g - 1)) / first) / Math.log(g));
  if (!Number.isFinite(n)) n = 0;
  n = Math.min(n, room);
  while (n > 0 && costOf(def, level, n, costMult) > money) n--;
  return n;
}

export function upgradeCost(def, level) {
  return clampVal(def.baseCost * Math.pow(def.growth, level));
}

export function upgradeReqMet(s, def) {
  for (const r of def.req) if ((s.upgrades[r[0]] | 0) < r[1]) return false;
  return true;
}

export function hireCost(role, count, d) {
  return Math.round(clampVal(role.hireBase * Math.pow(role.hireGrowth, count) * (1 - d.hireDisc)));
}

export function trainCost(role, level, d) {
  return Math.round(clampVal(role.trainBase * Math.pow(1.55, level - 1) * (1 - Math.min(0.7, d.hireDisc + d.trainDisc))));
}

export function aggregateFx(s) {
  const fx = {};
  for (let i = 0; i < UPGRADES.length; i++) {
    const u = UPGRADES[i];
    const lvl = s.upgrades[u.id] | 0;
    if (lvl <= 0) continue;
    const key = u.target ? u.stat + ':' + u.target : u.stat;
    if (u.kind === 'mul') fx[key] = (fx[key] === undefined ? 1 : fx[key]) * Math.pow(u.per, lvl);
    else fx[key] = (fx[key] === undefined ? 0 : fx[key]) + u.per * lvl;
  }
  return fx;
}

export function computeDerived(s, now) {
  const fx = aggregateFx(s);
  const g = (k, d) => (fx[k] === undefined ? d : fx[k]);

  let engineer = 1;
  let trainDisc = 0;
  const emp = {};
  for (const e of s.employees) {
    const per = EFFECT_PER_LEVEL[e.role];
    if (per === undefined) continue;
    const f = per * e.level;
    if (e.role === 'engineer') engineer *= 1 + f;
    else if (e.role === 'trainer') trainDisc += f;
    else if (e.assigned) {
      const o = emp[e.assigned] || (emp[e.assigned] = { inc: 1, disc: 0, manager: false });
      if (e.role === 'manager') { o.inc *= 1 + f; o.manager = true; }
      else if (e.role === 'accountant') o.disc += f;
      else if (e.role === 'marketer') o.inc *= 1 + f;
    }
  }

  let incEv = 1;
  let clickEv = 1;
  let until = Infinity;
  for (const ef of s.effects) {
    if (!(ef.until > now)) continue;
    if (ef.kind === 'click') clickEv *= ef.mult;
    else incEv *= ef.mult;
    if (ef.until < until) until = ef.until;
  }

  const prestige = 1 + PRESTIGE_BONUS * s.shares;
  const globalMult = g('income', 1) * engineer * (1 + s.bonus) * prestige;
  const costDisc = Math.min(0.6, g('costDisc', 0));
  const perBiz = {};
  let ips = 0;

  for (let i = 0; i < BUSINESSES.length; i++) {
    const def = BUSINESSES[i];
    const lvl = s.businesses[def.id].level;
    const o = emp[def.id];
    const prevLvl = i > 0 ? s.businesses[BUSINESSES[i - 1].id].level : 0;
    const syn = 1 + Math.min(2, ((0.1 + g('synergy', 0)) * prevLvl) / 100);
    const ms = milestoneMult(lvl);
    const mult = ms * g('incomeBiz:' + def.id, 1) * (o ? o.inc : 1) * syn * globalMult * incEv;
    const costMult = Math.max(0.2, 1 - costDisc - Math.min(0.5, g('bizCostDisc:' + def.id, 0)) - Math.min(0.5, o ? o.disc : 0));
    const bips = clampVal(lvl * def.baseIncome * mult);
    perBiz[def.id] = { ips: bips, mult: clampVal(mult), costMult, ms, manager: !!(o && o.manager), synergy: syn };
    ips += bips;
  }
  ips = clampVal(ips);

  const clickValue = clampVal((1 + g('clickAdd', 0) + ips * g('clickPct', 0)) * g('clickMult', 1) * globalMult * clickEv);
  const autoClickIps = clampVal(g('autoClick', 0) * clickValue);

  return {
    ips,
    autoClickIps,
    totalIps: clampVal(ips + autoClickIps),
    perBiz,
    clickValue,
    critChance: Math.min(0.6, 0.03 + g('critChance', 0)),
    critMult: 5 + g('critMult', 0),
    comboCap: 50 + g('comboCap', 0),
    offlineCapSec: (4 + g('offlineCapH', 0)) * 3600,
    offlineEff: Math.min(1, 0.3 + g('offlineEff', 0)),
    dropRate: 1 + g('dropRate', 0),
    boostDur: 1 + g('boostDur', 0),
    xpMult: 1 + g('xpGain', 0),
    hireDisc: Math.min(0.6, g('hireDisc', 0)),
    trainDisc: Math.min(0.6, trainDisc),
    prestige,
    globalMult: clampVal(globalMult),
    incEv,
    clickEv,
    until,
  };
}

export function computeOffline(s, awaySec) {
  const d = computeDerived(s, Infinity);
  let sec = Number.isFinite(awaySec) ? awaySec : 0;
  if (sec < 0) sec = 0;
  const short = sec <= SHORT_AWAY;
  const cap = short ? Infinity : d.offlineCapSec;
  const eff = short ? 1 : d.offlineEff;
  const counted = Math.min(sec, cap);
  const by = {};
  for (const id in d.perBiz) by[id] = clampVal(d.perBiz[id].ips * counted * eff);
  return {
    away: sec,
    counted,
    capped: sec > cap,
    eff,
    short,
    total: clampVal(d.totalIps * counted * eff),
    by,
    clicks: clampVal(d.autoClickIps * counted * eff),
  };
}

export function totalSharesFor(lifetime) {
  return Math.floor(Math.sqrt(Math.max(0, lifetime) / REINVEST_DIV));
}

export function reinvestGain(s) {
  return Math.max(0, totalSharesFor(s.stats.lifetime) - s.shares);
}
