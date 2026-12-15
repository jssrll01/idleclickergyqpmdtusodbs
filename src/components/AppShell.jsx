import { useEffect } from 'react';
import TopBar from './TopBar.jsx';
import BottomNav from './BottomNav.jsx';
import ToastHost from './ui/Toast.jsx';
import { ConfirmHost } from './ui/Modal.jsx';
import OfflineSummary from './OfflineSummary.jsx';
import EventLayer from './EventLayer.jsx';
import Onboarding from './Onboarding.jsx';
import useGameLoop from '../hooks/useGameLoop.js';
import useProtection from '../hooks/useProtection.js';
import useApplySettings from '../hooks/useApplySettings.js';
import useShortcuts from '../hooks/useShortcuts.js';
import { useUI } from '../store/uiStore.js';
import { saveNow } from '../store/gameStore.js';
import { applyUpdate } from '../lib/pwa.js';
import '../lib/session.js';

export default function AppShell({ children }) {
  useGameLoop();
  useProtection();
  useApplySettings();
  useShortcuts();
  const update = useUI((s) => s.update);

  useEffect(() => {
    if (!update) return;
    useUI.getState().toast({
      kind: 'info', title: 'Update available', text: 'Reload to get the latest version.', ttl: 0, icon: 'RefreshCw',
      action: { label: 'Update', onClick: () => { saveNow(); applyUpdate(update); } },
    });
  }, [update]);

  return (
    <div className="app">
      <TopBar />
      <main className="main" id="main">{children}</main>
      <BottomNav />
      <EventLayer />
      <ToastHost />
      <ConfirmHost />
      <OfflineSummary />
      <Onboarding />
    </div>
  );
}
