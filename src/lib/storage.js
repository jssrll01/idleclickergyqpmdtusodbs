const KEY = 'idleclicker.v3.save';
const BACKUP = 'idleclicker.v3.backup';
const PREFIX = 'idleclicker.';
const SCHEMA = 1;
let lastGood = null;

function hash(str, seed = 0) {
  let h1 = 0xdeadbeef ^ seed;
  let h2 = 0x41c6ce57 ^ seed;
  for (let i = 0, ch; i < str.length; i++) {
    ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

function pack(data) {
  const body = JSON.stringify(data);
  return JSON.stringify({ schema: SCHEMA, savedAt: Date.now(), sum: hash(body), body });
}

function migrate(data) {
  return data;
}

function unpack(text) {
  try {
    if (typeof text !== 'string' || !text) return null;
    const w = JSON.parse(text);
    if (!w || typeof w.body !== 'string' || w.sum !== hash(w.body)) return null;
    const data = JSON.parse(w.body);
    if (!data || typeof data !== 'object') return null;
    return migrate(data, w.schema);
  } catch (e) {
    return null;
  }
}

const store = () => {
  try { return window.localStorage; } catch (e) { return null; }
};

export function loadGame() {
  const ls = store();
  if (!ls) return { data: null, source: 'default' };
  try {
    const main = unpack(ls.getItem(KEY));
    if (main) { lastGood = ls.getItem(KEY); return { data: main, source: 'main' }; }
  } catch (e) { /* fall through to backup */ }
  try {
    const bak = unpack(ls.getItem(BACKUP));
    if (bak) return { data: bak, source: 'backup' };
  } catch (e) { /* fall through to defaults */ }
  return { data: null, source: 'default' };
}

export function saveGame(data) {
  const ls = store();
  if (!ls) return false;
  try {
    const packed = pack(data);
    if (lastGood === null) {
      const old = ls.getItem(KEY);
      if (old && unpack(old)) lastGood = old;
    }
    if (lastGood) ls.setItem(BACKUP, lastGood);
    ls.setItem(KEY, packed);
    lastGood = packed;
    return true;
  } catch (e) {
    return false;
  }
}

const enc = (str) => {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin);
};
const dec = (b64) => {
  const bin = atob(b64.trim());
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
};

export function exportString(data) {
  return enc(pack(data));
}

export function importString(text) {
  try {
    const data = unpack(dec(String(text || '')));
    if (!data) return { ok: false, reason: 'invalid' };
    return { ok: true, data };
  } catch (e) {
    return { ok: false, reason: 'invalid' };
  }
}

export function wipeStorage() {
  const ls = store();
  lastGood = null;
  if (!ls) return;
  try {
    const keys = [];
    for (let i = 0; i < ls.length; i++) {
      const k = ls.key(i);
      if (k && k.indexOf(PREFIX) === 0) keys.push(k);
    }
    keys.forEach((k) => ls.removeItem(k));
  } catch (e) { /* ignore */ }
}

export function storageInfo() {
  const ls = store();
  let bytes = 0;
  if (ls) {
    try {
      for (let i = 0; i < ls.length; i++) {
        const k = ls.key(i);
        if (k && k.indexOf(PREFIX) === 0) bytes += (k.length + (ls.getItem(k) || '').length) * 2;
      }
    } catch (e) { /* ignore */ }
  }
  return { bytes, quota: 5 * 1024 * 1024 };
}
