import { useState, useSyncExternalStore } from 'react';
import Icon from './Icon.jsx';
import Button from './ui/Button.jsx';
import { Card } from './ui/Primitives.jsx';
import { Sheet } from './ui/Modal.jsx';
import { subscribeInstall, canPromptInstall, promptInstall, isStandalone, isIOS } from '../lib/pwa.js';
import { useUI } from '../store/uiStore.js';

export default function InstallCard() {
  const can = useSyncExternalStore(subscribeInstall, canPromptInstall, () => false);
  const [help, setHelp] = useState(false);
  const installed = isStandalone();
  const ios = isIOS();

  const onInstall = async () => {
    if (can) {
      const ok = await promptInstall();
      if (ok) useUI.getState().toast({ kind: 'success', title: 'Installing', text: 'Idle Clicker is being added to your device.', icon: 'Download' });
    } else {
      setHelp(true);
    }
  };

  return (
    <Card>
      <div className="row">
        <span className="ph-icon"><Icon name="Smartphone" size={20} /></span>
        <div className="grow">
          <strong>Install Idle Clicker</strong>
          <p className="muted small">{installed ? 'Installed on this device.' : 'Play full screen and offline from your home screen.'}</p>
        </div>
        {installed ? null : <Button size="sm" onClick={onInstall}>Install</Button>}
      </div>
      <Sheet open={help} onClose={() => setHelp(false)} title="Add to Home Screen" footer={<Button onClick={() => setHelp(false)}>Got it</Button>}>
        {ios ? (
          <ol className="steps">
            <li>Open this page in Safari.</li>
            <li>Tap the Share button in the toolbar.</li>
            <li>Choose Add to Home Screen, then tap Add.</li>
          </ol>
        ) : (
          <ol className="steps">
            <li>Open the browser menu.</li>
            <li>Choose Install app or Add to Home screen.</li>
            <li>Confirm to place Idle Clicker on your device.</li>
          </ol>
        )}
      </Sheet>
    </Card>
  );
}
