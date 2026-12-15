import { MAX_VAL } from './num.js';

const SUFFIX = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];

function sci(a) {
  const p = a.toExponential(2).split('e');
  return p[0] + 'e' + Number(p[1]);
}

export function formatNumber(n, style = 'short') {
  n = Number(n);
  if (n !== n) return '0';
  if (n === Infinity) n = MAX_VAL;
  if (n === -Infinity) n = -MAX_VAL;
  const neg = n < 0;
  const a = Math.abs(n);
  let out;
  if (a < 0.005) out = '0';
  else if (a < 1000) out = Number.isInteger(a) ? String(a) : a < 10 ? a.toFixed(2) : a < 100 ? a.toFixed(1) : String(Math.floor(a));
  else if (style === 'full' && a < 1e15) out = Math.floor(a).toLocaleString('en-US');
  else if (style === 'scientific' || a >= 1e36) out = sci(a);
  else {
    let g = Math.floor(Math.log10(a) / 3);
    let m = a / Math.pow(1000, g);
    if (m < 1) { g--; m = a / Math.pow(1000, g); }
    let t = m < 10 ? m.toFixed(2) : m < 100 ? m.toFixed(1) : m.toFixed(0);
    if (Number(t) >= 1000) { g++; t = (a / Math.pow(1000, g)).toFixed(2); }
    out = g >= SUFFIX.length ? sci(a) : t + SUFFIX[g];
  }
  return neg && out !== '0' ? '-' + out : out;
}

export function formatMoney(n, symbol = '$', style = 'short') {
  const f = formatNumber(n, style);
  return f.charAt(0) === '-' ? '-' + symbol + f.slice(1) : symbol + f;
}

export function formatDuration(sec) {
  sec = Math.max(0, Math.floor(Number(sec) || 0));
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (d) return d + 'd ' + h + 'h';
  if (h) return h + 'h ' + m + 'm';
  if (m) return m + 'm ' + s + 's';
  return s + 's';
}

export function formatPercent(x, digits = 0) {
  const v = Number(x);
  return (Number.isFinite(v) ? (v * 100).toFixed(digits) : '0') + '%';
}

export function formatMult(x) {
  const v = Number(x);
  if (!Number.isFinite(v)) return 'x1';
  return 'x' + (v >= 1000 ? formatNumber(v) : v >= 100 ? v.toFixed(0) : v.toFixed(2).replace(/\.?0+$/, ''));
}
