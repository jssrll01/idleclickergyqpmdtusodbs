import { create } from 'zustand';
import { BUSINESSES, BUSINESS_MAP, MAX_LEVEL } from '../data/businesses.js';
import { UPGRADES, UPGRADE_MAP } from '../data/upgrades.js';
import { ROLE_MAP, MAX_STAFF, MAX_EMP_LEVEL, FIRST_NAMES } from '../data/employees.js';
import { ACHIEVEMENT_MAP } from '../data/achievements.js';
import { LONG_MAP, SHORT_MAP, DAILY_REWARDS, CHALLENGE_REWARD } from '../data/milestones.js';
import { DROP_MAP, BOOST_MAP, MARKET_MAP, GOLDEN, BOOST_COOLDOWN } from '../data/events.js';
import { add, clampVal } from '../lib/num.js';
import { formatMoney } from '../lib/format.js';
import { computeDerived, computeOffline, costOf, maxAffordable, upgradeCost, upgradeReqMet, hireCost, trainCost, reinvestGain, milestoneMult } from '../lib/economy.js';
import { addXp, getMetric, dailyStatus, dayKey, rewardCash, buildChallenges, rankFor, challengeProgress } from '../lib/progress.js';
import { createDefaultState, sanitize, sanitizeSettings, PERSIST_KEYS } from './defaultState.js';
import { loadGame, saveGame, exportString, importString, wipeStorage } from '../lib/storage.js';
import { useUI } from './uiStore.js';

const COMBO_WINDOW = 900;
const COMBO_STEP = 0.02;
const AWAY_SEC = 5;
const TICK_MIN = 0.1;

export const rt = { lastTick: 0, lastClickAt: 0, autoAcc: 0, histAcc: 0, saveWarned: false };

const toast = (t) => useUI.getState().toast(t);
const money$ = (s, v) => formatMoney(v, s.settings.currencySymbol, s.settings.numberFormat);
const pushLog = (log, text, kind) => [{ t: Date.now(), text, kind: kind || 'info' }, ...log].slice(0, 40);
const pickPersist = (src) => { const o = {}; for (const k of PERSIST_KEYS) o[k] = src[k]; return o; };

function xpPatch(s, amount, patch) {
  const x = addXp(patch.player || s.player, amount, s.derived.xpMult);
  patch.player = x.player;
  if (x.up > 0) {
    toast({ kind: 'reward', title: 'Level ' + x.player.level, text: rankFor(x.player.level), icon: 'Star' });
    patch.log = pushLog(patch.log || s.log, 'Reached level ' + x.player.level, 'level');
  }
  return patch;
}

function makeEffect(def, durMult, now) {
  return { id: def.id, kind: def.kind, mult: def.mult, label: def.name, until: now + def.secs * 1000 * durMult };
}

function putEffect(effects, ef, now) {
  return effects.filter((e) => e.id !== ef.id && e.until > now).concat(ef);
}

function grant(s, r, patch) {
  const now = Date.now();
  const cash = clampVal(rewardCash(s.derived, r));
  if (cash > 0) patch.money = add(patch.money !== undefined ? patch.money : s.money, cash);
  if (r.xp) xpPatch(s, r.xp, patch);
  if (r.mult) patch.bonus = (patch.bonus !== undefined ? patch.bonus : s.bonus) + r.mult;
  if (r.boost) {
    const def = { id: 'reward_boost', kind: r.boost.kind, mult: r.boost.mult, secs: r.boost.secs, name: 'Reward Boost' };
    patch.effects = putEffect(patch.effects || s.effects, makeEffect(def, s.derived.boostDur, now), now);
  }
  return cash;
}

function awaySeconds(savedAt, now) {
  if (!(savedAt > 0)) return 0;
  const sec = (now - savedAt) / 1000;
  if (!Number.isFinite(sec) || sec < 0 || sec > 400 * 86400) return 0;
  return sec;
}

function bootstrap() {
  const now = Date.now();
  let base = null;
  let source = 'default';
  try {
    const r = loadGame();
    if (r && r.data) { base = sanitize(r.data, now); source = r.source; }
  } catch (e) { base = null; }
  if (!base) base = createDefaultState(now);
  let state = base;
  let offline = null;
  try {
    const away = awaySeconds(base.meta.savedAt, now);
    if (source !== 'default' && away > 2) {
      const o = computeOffline(base, away);
      const stats = { ...base.stats, lifetime: add(base.stats.lifetime, o.total), run: add(base.stats.run, o.total), offlineEarned: add(base.stats.offlineEarned, o.total), bizEarned: { ...base.stats.bizEarned } };
      for (const id in o.by) stats.bizEarned[id] = add(stats.bizEarned[id], o.by[id]);
      state = { ...base, money: add(base.money, o.total), stats, effects: base.effects.filter((e) => e.until > now) };
      offline = o;
    }
  } catch (e) { state = base; offline = null; }
  rt.lastTick = now;
  return { state, derived: computeDerived(state, now), offline };
}

const boot = bootstrap();

export const useGame = create((set, get) => {
  const patchWith = (patch) => set((s) => ({ ...patch, derived: computeDerived({ ...s, ...patch }, Date.now()) }));

  return {
    ...boot.state,
    derived: boot.derived,
    combo: 0,

    tick(now) {
      const s = get();
      const dt = (now - rt.lastTick) / 1000;
      if (!Number.isFinite(dt) || dt < 0) { rt.lastTick = now; return; }
      if (dt < TICK_MIN) return;
      rt.lastTick = now;
      if (dt > AWAY_SEC) { get().resume(dt, now); return; }
      const d = s.derived;
      const earn = clampVal(d.totalIps * dt);
      const stats = { ...s.stats, lifetime: add(s.stats.lifetime, earn), run: add(s.stats.run, earn), playSeconds: s.stats.playSeconds + dt };
      const be = { ...s.stats.bizEarned };
      for (const b of BUSINESSES) {
        const v = d.perBiz[b.id].ips;
        if (v > 0) be[b.id] = add(be[b.id], v * dt);
      }
      stats.bizEarned = be;
      if (d.totalIps > stats.bestIps) stats.bestIps = d.totalIps;
      rt.histAcc += dt;
      if (rt.histAcc >= 30) {
        rt.histAcc = 0;
        stats.history = [...s.stats.history.slice(-239), [Math.floor(now / 1000), d.totalIps, stats.lifetime]];
      }
      const patch = { money: add(s.money, earn), stats };
      if (s.combo > 0 && now - rt.lastClickAt > COMBO_WINDOW + 300) patch.combo = 0;
      set(patch);
      if (d.until <= now) patchWith({ effects: s.effects.filter((e) => e.until > now) });
      rt.autoAcc += dt;
      if (rt.autoAcc >= 1) { rt.autoAcc = 0; get().autoStep(); }
    },

    resume(dt, now) {
      const s = get();
      const o = computeOffline(s, dt);
      const stats = { ...s.stats, lifetime: add(s.stats.lifetime, o.total), run: add(s.stats.run, o.total), offlineEarned: add(s.stats.offlineEarned, o.total), bizEarned: { ...s.stats.bizEarned } };
      for (const id in o.by) stats.bizEarned[id] = add(stats.bizEarned[id], o.by[id]);
      patchWith({ money: add(s.money, o.total), stats, effects: s.effects.filter((e) => e.until > now) });
      if (!o.short && o.total > 0 && s.settings.offlineSummary) useUI.getState().setOffline(o);
    },

    click() {
      const s = get();
      const d = s.derived;
      const now = Date.now();
      const combo = now - rt.lastClickAt < COMBO_WINDOW ? Math.min(s.combo + 1, d.comboCap) : 1;
      rt.lastClickAt = now;
      const crit = Math.random() < d.critChance;
      const gain = clampVal(d.clickValue * (1 + combo * COMBO_STEP) * (crit ? d.critMult : 1));
      const stats = { ...s.stats, lifetime: add(s.stats.lifetime, gain), run: add(s.stats.run, gain), clicks: s.stats.clicks + 1, critClicks: s.stats.critClicks + (crit ? 1 : 0) };
      const patch = { money: add(s.money, gain), stats, combo };
      xpPatch(s, 0.25, patch);
      set(patch);
      return { gain, crit, combo };
    },

    unlockBusiness(id) {
      const s = get();
      const def = BUSINESS_MAP[id];
      const b = s.businesses[id];
      if (!def || !b || b.unlocked) return { ok: false, reason: 'invalid' };
      const idx = BUSINESSES.indexOf(def);
      if (idx > 0 && !(s.businesses[BUSINESSES[idx - 1].id].level > 0)) return { ok: false, reason: 'locked' };
      if (!(s.money >= def.unlockCost)) return { ok: false, reason: 'funds' };
      const patch = { money: s.money - def.unlockCost, businesses: { ...s.businesses, [id]: { ...b, unlocked: true } } };
      patch.log = pushLog(s.log, 'Unlocked ' + def.name, 'unlock');
      xpPatch(s, 25, patch);
      patchWith(patch);
      toast({ kind: 'success', title: def.name + ' unlocked', text: 'Buy your first level to start earning.', icon: def.icon });
      return { ok: true };
    },

    buyBusiness(id, mode = 1) {
      const s = get();
      const def = BUSINESS_MAP[id];
      const b = s.businesses[id];
      if (!def || !b || !b.unlocked) return { ok: false, reason: 'locked' };
      const room = MAX_LEVEL - b.level;
      if (room <= 0) return { ok: false, reason: 'max' };
      const cm = s.derived.perBiz[id].costMult;
      const n = mode === 'max' ? maxAffordable(def, b.level, s.money, cm) : Math.min(Number(mode) || 1, room);
      if (n < 1) return { ok: false, reason: 'funds' };
      const cost = costOf(def, b.level, n, cm);
      if (!(cost <= s.money)) return { ok: false, reason: 'funds' };
      const level = b.level + n;
      const patch = { money: Math.max(0, s.money - cost), businesses: { ...s.businesses, [id]: { ...b, level } } };
      xpPatch(s, Math.min(n, 10), patch);
      patchWith(patch);
      if (milestoneMult(level) > milestoneMult(b.level)) toast({ kind: 'reward', title: def.name + ' milestone', text: 'Income doubled at level ' + level, icon: def.icon });
      return { ok: true, n, cost };
    },

    buyUpgrade(id) {
      const s = get();
      const u = UPGRADE_MAP[id];
      if (!u) return { ok: false, reason: 'invalid' };
      const lvl = s.upgrades[id] | 0;
      if (lvl >= u.maxLevel) return { ok: false, reason: 'max' };
      if (!upgradeReqMet(s, u)) return { ok: false, reason: 'locked' };
      const cost = upgradeCost(u, lvl);
      if (!(s.money >= cost)) return { ok: false, reason: 'funds' };
      const patch = { money: s.money - cost, upgrades: { ...s.upgrades, [id]: lvl + 1 }, stats: { ...s.stats, upgradesBought: s.stats.upgradesBought + 1 } };
      xpPatch(s, 8, patch);
      patchWith(patch);
      return { ok: true, cost };
    },

    hireEmployee(roleId) {
      const s = get();
      const role = ROLE_MAP[roleId];
      if (!role) return { ok: false, reason: 'invalid' };
      if (s.employees.length >= MAX_STAFF) return { ok: false, reason: 'full' };
      const count = s.employees.filter((e) => e.role === roleId).length;
      const cost = hireCost(role, count, s.derived);
      if (!(s.money >= cost)) return { ok: false, reason: 'funds' };
      const uid = 'e' + s.nextUid;
      const name = FIRST_NAMES[(s.nextUid * 7 + 3) % FIRST_NAMES.length] + ' ' + String.fromCharCode(65 + ((s.nextUid * 5) % 26)) + '.';
      const patch = {
        money: s.money - cost,
        nextUid: s.nextUid + 1,
        employees: [...s.employees, { uid, role: roleId, name, level: 1, assigned: null }],
        stats: { ...s.stats, employeesHired: s.stats.employeesHired + 1 },
        log: pushLog(s.log, 'Hired ' + name + ' as ' + role.name, 'hire'),
      };
      xpPatch(s, 15, patch);
      patchWith(patch);
      return { ok: true, uid, cost };
    },

    trainEmployee(uid) {
      const s = get();
      const e = s.employees.find((x) => x.uid === uid);
      if (!e) return { ok: false, reason: 'invalid' };
      if (e.level >= MAX_EMP_LEVEL) return { ok: false, reason: 'max' };
      const cost = trainCost(ROLE_MAP[e.role], e.level, s.derived);
      if (!(s.money >= cost)) return { ok: false, reason: 'funds' };
      const patch = { money: s.money - cost, employees: s.employees.map((x) => (x.uid === uid ? { ...x, level: x.level + 1 } : x)) };
      xpPatch(s, 5, patch);
      patchWith(patch);
      return { ok: true, cost };
    },

    assignEmployee(uid, bizId) {
      const s = get();
      const e = s.employees.find((x) => x.uid === uid);
      if (!e) return { ok: false, reason: 'invalid' };
      if (ROLE_MAP[e.role].scope !== 'business') return { ok: false, reason: 'global' };
      if (bizId) {
        if (!BUSINESS_MAP[bizId] || !s.businesses[bizId].unlocked) return { ok: false, reason: 'locked' };
        if (s.employees.some((x) => x.uid !== uid && x.role === e.role && x.assigned === bizId)) return { ok: false, reason: 'occupied' };
      }
      patchWith({ employees: s.employees.map((x) => (x.uid === uid ? { ...x, assigned: bizId || null } : x)) });
      return { ok: true };
    },

    autoStep() {
      const s = get();
      const d = s.derived;
      let money = s.money;
      let businesses = s.businesses;
      let upgrades = s.upgrades;
      let bought = 0;
      let changed = false;
      for (const e of s.employees) {
        if (e.role !== 'manager' || !e.assigned) continue;
        const def = BUSINESS_MAP[e.assigned];
        const b = businesses[e.assigned];
        if (!def || !b || b.level >= MAX_LEVEL) continue;
        const cm = d.perBiz[e.assigned].costMult;
        const n = Math.min(e.level, MAX_LEVEL - b.level, maxAffordable(def, b.level, money * 0.5, cm));
        if (n < 1) continue;
        const cost = costOf(def, b.level, n, cm);
        if (!(cost <= money)) continue;
        money -= cost;
        businesses = { ...businesses, [e.assigned]: { ...b, level: b.level + n } };
        changed = true;
      }
      if (s.settings.autoBuyUpgrades) {
        let pick = null;
        let pickCost = Infinity;
        for (const u of UPGRADES) {
          const lvl = upgrades[u.id] | 0;
          if (lvl >= u.maxLevel || !upgradeReqMet({ upgrades }, u)) continue;
          const c = upgradeCost(u, lvl);
          if (c <= money * 0.25 && c < pickCost) { pick = u; pickCost = c; }
        }
        if (pick) {
          money -= pickCost;
          upgrades = { ...upgrades, [pick.id]: (upgrades[pick.id] | 0) + 1 };
          bought = 1;
          changed = true;
        }
      }
      if (changed) patchWith({ money, businesses, upgrades, stats: bought ? { ...s.stats, upgradesBought: s.stats.upgradesBought + bought } : s.stats });
    },

    activateBoost() {
      const s = get();
      const now = Date.now();
      const cd = Math.min(s.cooldowns.boost, now + BOOST_COOLDOWN * 1000);
      if (now < cd) return { ok: false, reason: 'cooldown', until: cd };
      const def = BOOST_MAP.boost_income;
      patchWith({
        effects: putEffect(s.effects, makeEffect(def, s.derived.boostDur, now), now),
        cooldowns: { ...s.cooldowns, boost: now + BOOST_COOLDOWN * 1000 },
        stats: { ...s.stats, boostsUsed: s.stats.boostsUsed + 1 },
      });
      toast({ kind: 'success', title: def.name, text: 'Income boosted for a short time.', icon: def.icon });
      return { ok: true };
    },

    collectDrop(id) {
      const s = get();
      const def = DROP_MAP[id] || (id === GOLDEN.id ? GOLDEN : null);
      if (!def) return { ok: false };
      const now = Date.now();
      const e = def.effect;
      const patch = { stats: { ...s.stats, dropsCollected: s.stats.dropsCollected + 1 } };
      let cash = 0;
      if (e.cashSecs) {
        cash = clampVal(Math.max(e.cashMin || 0, s.derived.totalIps * e.cashSecs));
        patch.money = add(s.money, cash);
      }
      if (e.boost) patch.effects = putEffect(s.effects, makeEffect({ id: 'drop_' + e.boost.kind, kind: e.boost.kind, mult: e.boost.mult, secs: e.boost.secs, name: def.name }, s.derived.boostDur, now), now);
      xpPatch(s, 5, patch);
      patchWith(patch);
      toast({ kind: 'reward', title: def.name, text: cash > 0 ? '+' + money$(s, cash) : 'Boost active', icon: def.icon });
      return { ok: true, cash };
    },

    startMarketEvent(id) {
      const s = get();
      const m = MARKET_MAP[id];
      if (!m) return { ok: false };
      const now = Date.now();
      patchWith({ effects: putEffect(s.effects, makeEffect({ id: 'market', kind: 'market', mult: m.mult, secs: m.secs, name: m.name }, 1, now), now) });
      if (s.settings.notifyEvents) toast({ kind: m.mult >= 1 ? 'success' : 'warn', title: m.name, text: m.desc, icon: m.mult >= 1 ? 'TrendingUp' : 'AlertTriangle' });
      return { ok: true };
    },

    claimAchievement(id) {
      const s = get();
      const a = ACHIEVEMENT_MAP[id];
      if (!a || s.achievements[id]) return { ok: false, reason: 'invalid' };
      if (getMetric(s, a.metric) < a.target) return { ok: false, reason: 'incomplete' };
      const patch = { achievements: { ...s.achievements, [id]: true } };
      const cash = grant(s, a.reward, patch);
      patch.log = pushLog(patch.log || s.log, 'Achievement: ' + a.name, 'reward');
      patchWith(patch);
      toast({ kind: 'reward', title: a.name, text: cash > 0 ? '+' + money$(s, cash) : 'Reward claimed', icon: a.icon });
      return { ok: true, cash };
    },

    claimMilestone(id) {
      const s = get();
      const m = LONG_MAP[id];
      if (!m || s.milestones.claimed[id]) return { ok: false, reason: 'invalid' };
      if (getMetric(s, m.metric) < m.target) return { ok: false, reason: 'incomplete' };
      const patch = { milestones: { ...s.milestones, claimed: { ...s.milestones.claimed, [id]: true } } };
      const cash = grant(s, m.reward, patch);
      patch.log = pushLog(patch.log || s.log, 'Milestone: ' + m.name, 'reward');
      patchWith(patch);
      toast({ kind: 'reward', title: m.name, text: cash > 0 ? '+' + money$(s, cash) : 'Reward claimed', icon: m.icon });
      return { ok: true, cash };
    },

    ensureChallenges() {
      const s = get();
      const key = dayKey(Date.now());
      if (s.milestones.challenges.day === key) return;
      set({ milestones: { ...s.milestones, challenges: buildChallenges(s, key) } });
    },

    claimChallenge(index) {
      const s = get();
      const it = s.milestones.challenges.items[index];
      if (!it || it.claimed || !SHORT_MAP[it.tid]) return { ok: false, reason: 'invalid' };
      if (challengeProgress(s, it) < it.target) return { ok: false, reason: 'incomplete' };
      const items = s.milestones.challenges.items.map((x, i) => (i === index ? { ...x, claimed: true } : x));
      const patch = { milestones: { ...s.milestones, challenges: { ...s.milestones.challenges, items } } };
      const cash = grant(s, CHALLENGE_REWARD, patch);
      patchWith(patch);
      toast({ kind: 'reward', title: 'Challenge complete', text: cash > 0 ? '+' + money$(s, cash) : 'Reward claimed', icon: SHORT_MAP[it.tid].icon });
      return { ok: true, cash };
    },

    claimDaily() {
      const s = get();
      const now = Date.now();
      const st = dailyStatus(s, now);
      if (!st.canClaim) return { ok: false, reason: st.reason };
      const idx = (st.streakNext - 1) % 7;
      const patch = { daily: { lastDay: st.today, lastAt: now, streak: st.streakNext, best: Math.max(s.daily.best, st.streakNext) } };
      const cash = grant(s, DAILY_REWARDS[idx], patch);
      patch.log = pushLog(patch.log || s.log, 'Daily bonus day ' + (idx + 1), 'reward');
      patchWith(patch);
      toast({ kind: 'reward', title: 'Daily bonus', text: cash > 0 ? '+' + money$(s, cash) : 'Reward claimed', icon: 'Gift' });
      return { ok: true, cash, day: idx + 1, streak: st.streakNext };
    },

    reinvest() {
      const s = get();
      const gain = reinvestGain(s);
      if (gain < 1) return { ok: false, reason: 'none' };
      const now = Date.now();
      const fresh = createDefaultState(now);
      const patch = {
        money: 0, businesses: fresh.businesses, upgrades: {}, employees: [], nextUid: 1, effects: [], cooldowns: { boost: 0 },
        shares: s.shares + gain, reinvests: s.reinvests + 1, combo: 0,
        stats: { ...s.stats, run: 0 },
        log: pushLog(s.log, 'Reinvested for ' + gain + ' shares', 'reinvest'),
      };
      xpPatch(s, 50, patch);
      patchWith(patch);
      saveNow();
      toast({ kind: 'reward', title: 'Reinvested', text: '+' + gain + ' shares of permanent income.', icon: 'Repeat' });
      return { ok: true, gain };
    },

    updateSettings(p) {
      const s = get();
      set({ settings: sanitizeSettings({ ...s.settings, ...p }) });
    },

    updateProfile(p) {
      const s = get();
      const clean = (v, d, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f<>]/g, '').slice(0, max) : d);
      const ok = (v, d) => (typeof v === 'string' && /^[A-Za-z0-9]{1,24}$/.test(v) ? v : d);
      set({
        profile: {
          name: clean(p.name, s.profile.name, 20) || s.profile.name,
          company: clean(p.company, s.profile.company, 24) || s.profile.company,
          avatar: ok(p.avatar, s.profile.avatar),
          logo: ok(p.logo, s.profile.logo),
        },
      });
    },

    setFlag(k, v) {
      const s = get();
      if (k === 'onboarded') set({ flags: { ...s.flags, onboarded: v === true } });
      else if (k === 'seenVersion' && typeof v === 'string') set({ flags: { ...s.flags, seenVersion: v.slice(0, 12) } });
    },

    logEvent(text, kind) {
      set({ log: pushLog(get().log, String(text).slice(0, 120), kind) });
    },

    manualSave() {
      const ok = saveNow();
      toast({ kind: ok ? 'success' : 'warn', title: ok ? 'Game saved' : 'Save failed', text: ok ? 'Progress stored on this device.' : 'Storage is full or blocked.', icon: ok ? 'Save' : 'AlertTriangle' });
      return ok;
    },

    exportSave() {
      return exportString(snapshot());
    },

    importSave(text) {
      const r = importString(text);
      if (!r.ok) return { ok: false, reason: r.reason };
      const now = Date.now();
      const data = sanitize(r.data, now);
      data.meta.savedAt = now;
      patchWith({ ...pickPersist(data), combo: 0 });
      rt.lastTick = now;
      saveNow();
      return { ok: true };
    },

    resetProgress() {
      const s = get();
      const now = Date.now();
      const fresh = createDefaultState(now);
      patchWith({ ...pickPersist(fresh), settings: s.settings, profile: s.profile, flags: s.flags, combo: 0 });
      rt.lastTick = now;
      saveNow();
    },

    resetAll() {
      const now = Date.now();
      wipeStorage();
      patchWith({ ...pickPersist(createDefaultState(now)), combo: 0 });
      rt.lastTick = now;
      saveNow();
    },
  };
});

export function snapshot() {
  const s = useGame.getState();
  const o = pickPersist(s);
  o.meta = { ...s.meta, savedAt: Date.now() };
  return o;
}

export function saveNow() {
  let ok = false;
  try { ok = saveGame(snapshot()); } catch (e) { ok = false; }
  if (!ok && !rt.saveWarned) {
    rt.saveWarned = true;
    toast({ kind: 'warn', title: 'Save failed', text: 'Storage is full or blocked. Export your save from Settings.', icon: 'AlertTriangle' });
  }
  return ok;
}

if (boot.offline && !boot.offline.short && boot.offline.total > 0 && boot.state.settings.offlineSummary) {
  useUI.getState().setOffline(boot.offline);
}
