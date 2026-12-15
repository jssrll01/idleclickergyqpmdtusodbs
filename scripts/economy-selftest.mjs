import { BUSINESSES, MAX_LEVEL } from '../src/data/businesses.js';
import { UPGRADES } from '../src/data/upgrades.js';
import { ACHIEVEMENTS } from '../src/data/achievements.js';
import { createDefaultState, sanitize } from '../src/store/defaultState.js';
import { computeDerived, costOf, maxAffordable, computeOffline, milestoneMult, reinvestGain } from '../src/lib/economy.js';
import { formatNumber, formatDuration } from '../src/lib/format.js';
import { getMetric } from '../src/lib/progress.js';

let pass = 0;
let fail = 0;
function check(name, cond, info) {
  if (cond) { pass++; console.log('  ok    ' + name); }
  else { fail++; console.log('  FAIL  ' + name + (info ? '  -> ' + info : '')); }
}
const near = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps * Math.max(1, Math.abs(a), Math.abs(b));

console.log('\n[1] Number formatting');
const F = [
  [0, '0'], [0.5, '0.50'], [7, '7'], [123.456, '123'], [999, '999'], [1000, '1.00K'], [12345, '12.3K'],
  [999999, '1.00M'], [1.5e12, '1.50T'], [2.5e33, '2.50Dc'], [1e36, '1.00e36'], [NaN, '0'], [Infinity, '1.00e300'], [-1500, '-1.50K'],
];
for (const [n, want] of F) check('format ' + String(n) + ' = ' + want, formatNumber(n) === want, 'got ' + formatNumber(n));
check('format full', formatNumber(1234567, 'full') === '1,234,567');
check('format scientific', formatNumber(12345, 'scientific') === '1.23e4');
check('duration', formatDuration(3725) === '1h 2m');

console.log('\n[2] Cost scaling');
for (const def of BUSINESSES) {
  let sum = 0;
  for (let i = 0; i < 10; i++) sum += costOf(def, 5 + i, 1, 1);
  check(def.name + ' bulk x10 equals sum of singles', near(sum, costOf(def, 5, 10, 1), 1e-9));
  const money = costOf(def, 7, 17, 1) * 1.0000001;
  const n = maxAffordable(def, 7, money, 1);
  check(def.name + ' max affordable consistent', n >= 17 && costOf(def, 7, n, 1) <= money && costOf(def, 7, n + 1, 1) > money, 'n=' + n);
}

console.log('\n[3] Income per second');
{
  const s = createDefaultState(0);
  s.businesses.lemonade.level = 10;
  check('lemonade L10 ips = 3.5', near(computeDerived(s, 0).ips, 3.5));
  s.businesses.lemonade.level = 25;
  check('lemonade L25 ips = 17.5 (first milestone x2)', near(computeDerived(s, 0).ips, 17.5));
  check('milestone mult at 100 = 8', milestoneMult(100) === 8);
  const b = createDefaultState(0);
  b.shares = 10;
  b.businesses.lemonade.level = 10;
  check('prestige 10 shares = +50%', near(computeDerived(b, 0).ips, 5.25));
}

console.log('\n[4] Offline earnings');
{
  const s = createDefaultState(0);
  s.businesses.lemonade.level = 100;
  const ips = computeDerived(s, 0).ips;
  check('ips at L100 = 280', near(ips, 280));
  const o = computeOffline(s, 36000);
  check('offline capped at 4h and 30% efficiency', near(o.total, 280 * 14400 * 0.3) && o.capped === true, 'total ' + o.total);
  check('short absence is full efficiency', near(computeOffline(s, 60).total, 280 * 60));
  check('negative delta gives zero', computeOffline(s, -500).total === 0);
  check('NaN delta gives zero', computeOffline(s, NaN).total === 0);
}

console.log('\n[5] Extremes and validation');
{
  const s = createDefaultState(0);
  for (const b of BUSINESSES) s.businesses[b.id] = { level: MAX_LEVEL, unlocked: true };
  for (const u of UPGRADES) s.upgrades[u.id] = u.maxLevel;
  s.shares = 1e6;
  s.money = 1e300;
  s.stats.lifetime = 1e300;
  const d = computeDerived(s, 0);
  check('all derived values finite', [d.totalIps, d.clickValue, d.globalMult, d.offlineCapSec].every(Number.isFinite));
  const txt = [d.totalIps, d.clickValue, s.money, Infinity, NaN].map((v) => formatNumber(v)).join(' ');
  check('no NaN or Infinity text', !/NaN|Infinity/.test(txt), txt);
  check('reinvest gain finite', Number.isFinite(reinvestGain(s)));
  check('reinvest 1e11 lifetime gives 10 shares', reinvestGain({ stats: { lifetime: 1e11 }, shares: 0 }) === 10);
  check('sanitize(null) ok', sanitize(null).money === 0);
  check('sanitize(string) ok', sanitize('junk').businesses.lemonade.unlocked === true);
  const dirty = sanitize({ money: 'abc', businesses: 5, upgrades: { bogus: 9, click_power: 9999 }, employees: 'x', settings: { motion: 'zzz' } });
  check('sanitize repairs garbage', dirty.money === 0 && dirty.upgrades.click_power === 60 && dirty.upgrades.bogus === undefined && dirty.settings.motion === 'normal');
  const clean = createDefaultState(0);
  clean.derived = d;
  check('every achievement metric is numeric', ACHIEVEMENTS.every((a) => Number.isFinite(getMetric(clean, a.metric))));
  check('30+ achievements', ACHIEVEMENTS.length >= 30, String(ACHIEVEMENTS.length));
}

console.log('\n[6] Pacing simulation (greedy bot, 5 taps/s for first 10 min, then idle)');
{
  const s = createDefaultState(0);
  const unlockedAt = {};
  const marks = { 600: 'ips at 10 min', 3600: 'ips at 1 h', 10800: 'ips at 3 h' };
  const readings = {};
  let last = 0;
  let mono = true;
  for (let t = 1; t <= 10800; t++) {
    let d = computeDerived(s, Infinity);
    s.money += d.totalIps + (t <= 600 ? d.clickValue * 5 : 0);
    let guard = 0;
    while (guard++ < 200) {
      const idx = BUSINESSES.findIndex((b) => !s.businesses[b.id].unlocked);
      if (idx > 0) {
        const nb = BUSINESSES[idx];
        if (s.businesses[BUSINESSES[idx - 1].id].level > 0 && s.money >= nb.unlockCost + nb.baseCost) {
          s.money -= nb.unlockCost;
          s.businesses[nb.id].unlocked = true;
          unlockedAt[nb.id] = t;
          d = computeDerived(s, Infinity);
          continue;
        }
      }
      let best = null;
      let bestPb = Infinity;
      for (const b of BUSINESSES) {
        const st = s.businesses[b.id];
        if (!st.unlocked || st.level >= MAX_LEVEL) continue;
        const pb = d.perBiz[b.id];
        const cost = costOf(b, st.level, 1, pb.costMult);
        const gain = b.baseIncome * pb.mult;
        if (cost <= s.money && cost / gain < bestPb) { bestPb = cost / gain; best = b; }
      }
      if (!best) break;
      const st = s.businesses[best.id];
      const n = Math.max(1, Math.min(10, maxAffordable(best, st.level, s.money, d.perBiz[best.id].costMult)));
      s.money -= costOf(best, st.level, n, d.perBiz[best.id].costMult);
      st.level += n;
      d = computeDerived(s, Infinity);
    }
    if (marks[t]) readings[marks[t]] = computeDerived(s, Infinity).totalIps;
    const cur = computeDerived(s, Infinity).totalIps;
    if (t % 60 === 0) { if (cur < last) mono = false; last = cur; }
  }
  for (const b of BUSINESSES) console.log('  ' + b.name.padEnd(20) + (unlockedAt[b.id] !== undefined ? 'unlocked after ' + formatDuration(unlockedAt[b.id]) : (b.unlockCost === 0 ? 'start' : 'not reached in 3 h')));
  for (const k of Object.keys(readings)) console.log('  ' + k.padEnd(20) + formatNumber(readings[k]) + '/s');
  check('income never decreases', mono);
  check('income grows over time', readings['ips at 3 h'] > readings['ips at 1 h'] && readings['ips at 1 h'] > readings['ips at 10 min']);
  check('money stays finite', Number.isFinite(s.money));
}

console.log('\nResult: ' + pass + ' passed, ' + fail + ' failed\n');
process.exitCode = fail ? 1 : 0;
