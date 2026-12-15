import { create } from 'zustand';

let tid = 1;

export const useUI = create((set, get) => ({
  toasts: [],
  confirmReq: null,
  offline: null,
  update: null,

  toast(t) {
    const id = tid++;
    const item = { id, kind: 'info', ttl: 3200, ...t };
    set((s) => ({ toasts: [...s.toasts.slice(-2), item] }));
    if (item.ttl > 0) setTimeout(() => get().dismiss(id), item.ttl);
    return id;
  },
  dismiss(id) {
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
  },
  confirm(opts) {
    return new Promise((resolve) => set({ confirmReq: { ...opts, resolve } }));
  },
  resolveConfirm(v) {
    const r = get().confirmReq;
    if (!r) return;
    set({ confirmReq: null });
    r.resolve(v);
  },
  setOffline(o) { set({ offline: o }); },
  clearOffline() { set({ offline: null }); },
  setUpdate(reg) { set({ update: reg }); },
}));
