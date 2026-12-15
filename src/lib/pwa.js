import { useUI } from '../store/uiStore.js';

let deferred = null;
const subs = new Set();
const emit = () => subs.forEach((f) => f());

export function initPwa() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e;
    emit();
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    emit();
  });
}

export const subscribeInstall = (f) => {
  subs.add(f);
  return () => subs.delete(f);
};
export const canPromptInstall = () => !!deferred;

export async function promptInstall() {
  if (!deferred) return false;
  const e = deferred;
  deferred = null;
  emit();
  try {
    await e.prompt();
    const r = await e.userChoice;
    return r.outcome === 'accepted';
  } catch (err) {
    return false;
  }
}

export const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
export const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

export function registerSW() {
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return;
  const hadController = !!navigator.serviceWorker.controller;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').then((reg) => {
      const notify = () => useUI.getState().setUpdate(reg);
      if (reg.waiting && navigator.serviceWorker.controller) notify();
      reg.addEventListener('updatefound', () => {
        const w = reg.installing;
        if (!w) return;
        w.addEventListener('statechange', () => {
          if (w.state === 'installed' && navigator.serviceWorker.controller) notify();
        });
      });
      setInterval(() => { reg.update().catch(() => {}); }, 3600000);
    }).catch(() => {});
  });
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloading) return;
    reloading = true;
    window.location.reload();
  });
}

export function applyUpdate(reg) {
  if (reg && reg.waiting) reg.waiting.postMessage('SKIP_WAITING');
}
