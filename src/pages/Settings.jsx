import { useRef, useState } from 'react';
import Reveal from '../components/Reveal.jsx';
import Icon from '../components/Icon.jsx';
import Button from '../components/ui/Button.jsx';
import InstallCard from '../components/InstallCard.jsx';
import { Segmented, Select, Toggle } from '../components/ui/Controls.jsx';
import { Row, Slider, Stepper } from '../components/ui/Inputs.jsx';
import { Sheet } from '../components/ui/Modal.jsx';
import { Card, ProgressBar, PageHeader, SectionTitle } from '../components/ui/Primitives.jsx';
import { useGame } from '../store/gameStore.js';
import { useUI } from '../store/uiStore.js';
import { storageInfo } from '../lib/storage.js';
import { sfx } from '../lib/fx.js';

const AVATARS = ['User', 'Briefcase', 'Rocket', 'Crown', 'Star', 'Heart', 'Zap', 'Shield'];
const LOGOS = ['Building2', 'Landmark', 'Store', 'Rocket', 'Globe', 'Coins', 'TrendingUp', 'Briefcase'];
const ACCENTS = [['emerald', '#10b981'], ['teal', '#14b8a6'], ['lime', '#84cc16'], ['cyan', '#06b6d4']];
const SYMBOLS = ['$', 'EUR', 'GBP', 'JPY', 'PHP', 'INR', 'KRW', 'R$'].map((v) => ({ value: v, label: v }));
const NAMES = ['Dollars', 'Euros', 'Pounds', 'Yen', 'Credits', 'Coins'].map((v) => ({ value: v, label: v }));
const NUMFMT = [{ value: 'short', label: 'Short' }, { value: 'scientific', label: 'Sci' }, { value: 'full', label: 'Full' }];
const MOTION = [{ value: 'normal', label: 'Normal' }, { value: 'reduced', label: 'Reduced' }, { value: 'off', label: 'Off' }];
const EFFECT = [{ value: 'float', label: 'Float' }, { value: 'ripple', label: 'Ripple' }, { value: 'burst', label: 'Burst' }];
const DENSITY = [{ value: 'comfortable', label: 'Comfortable' }, { value: 'compact', label: 'Compact' }];
const LAYOUT = [{ value: 'list', label: 'List' }, { value: 'grid', label: 'Grid' }];
const DASH = [['ips', 'Income/s'], ['perClick', 'Per tap'], ['lifetime', 'Lifetime'], ['level', 'Level'], ['clicks', 'Taps'], ['playtime', 'Play time'], ['bestIps', 'Best rate'], ['businesses', 'Businesses']];

const toast = (t) => useUI.getState().toast(t);
const ask = (o) => useUI.getState().confirm(o);

function IconPick({ options, value, onPick, label }) {
  return (
    <div className="pick-grid" role="radiogroup" aria-label={label}>
      {options.map((n) => (
        <button key={n} type="button" role="radio" aria-checked={n === value} aria-label={n} className="pick" onClick={() => onPick(n)}><Icon name={n} size={22} /></button>
      ))}
    </div>
  );
}

function SettingsInner() {
  const st = useGame((s) => s.settings);
  const upd = useGame((s) => s.updateSettings);
  const p = useGame((s) => s.profile);
  const upProfile = useGame((s) => s.updateProfile);
  const [name, setName] = useState(p.name);
  const [company, setCompany] = useState(p.company);
  const [exp, setExp] = useState('');
  const [imp, setImp] = useState(null);
  const [info, setInfo] = useState(() => storageInfo());
  const taRef = useRef(null);

  const commit = (field, value, setter) => {
    upProfile({ [field]: value });
    setter(useGame.getState().profile[field]);
  };
  const toggleDash = (id) => {
    const has = st.dashStats.indexOf(id) >= 0;
    const next = has ? st.dashStats.filter((x) => x !== id) : st.dashStats.concat(id);
    if (next.length < 1 || next.length > 6) return;
    upd({ dashStats: next });
  };
  const doSave = () => { useGame.getState().manualSave(); setInfo(storageInfo()); };
  const doExport = () => { useGame.getState().manualSave(); setExp(useGame.getState().exportSave()); setInfo(storageInfo()); };
  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({ kind: 'success', title: 'Copied', text: 'Save code copied to the clipboard.', icon: 'Check' });
    } catch (e) {
      if (taRef.current) { taRef.current.focus(); taRef.current.select(); }
      toast({ kind: 'info', title: 'Select and copy', text: 'Copy the selected text manually.', icon: 'Info' });
    }
  };
  const download = (text) => {
    try {
      const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'idleclicker-save.txt';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      toast({ kind: 'warn', title: 'Download failed', text: 'Copy the save code instead.', icon: 'AlertTriangle' });
    }
  };
  const doImport = async () => {
    const ok = await ask({ title: 'Replace progress?', text: 'Importing replaces your current progress with the pasted save.', confirmLabel: 'Import', danger: true });
    if (!ok) return;
    const r = useGame.getState().importSave(imp || '');
    if (r.ok) {
      setImp(null);
      setInfo(storageInfo());
      setName(useGame.getState().profile.name);
      setCompany(useGame.getState().profile.company);
      sfx('reward');
      toast({ kind: 'success', title: 'Save imported', text: 'Your progress was restored.', icon: 'Check' });
    } else {
      sfx('error');
      toast({ kind: 'warn', title: 'Import failed', text: 'The save code is invalid or was modified.', icon: 'AlertTriangle' });
    }
  };
  const doReset = async () => {
    const ok = await ask({ title: 'Reset progress?', text: 'Money, businesses, upgrades, staff, achievements and statistics are cleared. Settings and profile are kept.', confirmLabel: 'Reset', danger: true });
    if (!ok) return;
    useGame.getState().resetProgress();
    setInfo(storageInfo());
    toast({ kind: 'success', title: 'Progress reset', text: 'A fresh start.', icon: 'RotateCcw' });
  };
  const doResetAll = async () => {
    const ok = await ask({ title: 'Reset everything?', text: 'All progress, settings, profile and backups are erased from this device.', confirmLabel: 'Erase all', danger: true });
    if (!ok) return;
    useGame.getState().resetAll();
    setName(useGame.getState().profile.name);
    setCompany(useGame.getState().profile.company);
    setInfo(storageInfo());
    toast({ kind: 'success', title: 'Everything erased', icon: 'Trash2' });
  };

  const usedKb = (info.bytes / 1024).toFixed(1);
  return (
    <div className="stack">
      <PageHeader title="Settings" subtitle="Customize your company and the game" icon="Settings" />

      <SectionTitle>Profile</SectionTitle>
      <Card>
        <label className="lbl" htmlFor="pf-name">Display name</label>
        <input id="pf-name" className="field" value={name} maxLength={20} autoComplete="off" onChange={(e) => setName(e.target.value)} onBlur={() => commit('name', name, setName)} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} />
        <label className="lbl" htmlFor="pf-co">Company name</label>
        <input id="pf-co" className="field" value={company} maxLength={24} autoComplete="off" onChange={(e) => setCompany(e.target.value)} onBlur={() => commit('company', company, setCompany)} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} />
        <span className="lbl">Avatar</span>
        <IconPick options={AVATARS} value={p.avatar} label="Avatar" onPick={(n) => upProfile({ avatar: n })} />
        <span className="lbl">Company logo</span>
        <IconPick options={LOGOS} value={p.logo} label="Company logo" onPick={(n) => upProfile({ logo: n })} />
      </Card>

      <SectionTitle>Appearance</SectionTitle>
      <Card>
        <Row title="Accent color" stack>
          <div className="swatches" role="radiogroup" aria-label="Accent color">
            {ACCENTS.map((a) => <button key={a[0]} type="button" role="radio" aria-checked={st.accent === a[0]} aria-label={a[0] + ' accent'} className="swatch" style={{ background: a[1] }} onClick={() => upd({ accent: a[0] })} />)}
          </div>
        </Row>
        <Row title="Number format" stack><Segmented label="Number format" options={NUMFMT} value={st.numberFormat} onChange={(v) => upd({ numberFormat: v })} /></Row>
        <Row title="Currency symbol" stack><Select label="Currency symbol" value={st.currencySymbol} options={SYMBOLS} onChange={(v) => upd({ currencySymbol: v })} /></Row>
        <Row title="Currency name" stack><Select label="Currency name" value={st.currencyName} options={NAMES} onChange={(v) => upd({ currencyName: v })} /></Row>
        <Row title="Animation speed" stack><Segmented label="Animation speed" options={MOTION} value={st.motion} onChange={(v) => upd({ motion: v })} /></Row>
        <Row title="Click effect" stack><Segmented label="Click effect" options={EFFECT} value={st.clickEffect} onChange={(v) => upd({ clickEffect: v })} /></Row>
        <Row title="Density" stack><Segmented label="Density" options={DENSITY} value={st.density} onChange={(v) => upd({ density: v })} /></Row>
        <Row title="Business card layout" stack><Segmented label="Card layout" options={LAYOUT} value={st.cardLayout} onChange={(v) => upd({ cardLayout: v })} /></Row>
        <Row title="Floating tap values"><Toggle checked={st.floatingText} onChange={(v) => upd({ floatingText: v })} label="Floating tap values" /></Row>
        <Row title="Left-handed layout" hint="Mirrors the quick action buttons"><Toggle checked={st.leftHanded} onChange={(v) => upd({ leftHanded: v })} label="Left-handed layout" /></Row>
      </Card>

      <SectionTitle>Dashboard stats (1 to 6)</SectionTitle>
      <Card>
        <div className="tchips">
          {DASH.map((d) => <button key={d[0]} type="button" className="tchip" aria-pressed={st.dashStats.indexOf(d[0]) >= 0} onClick={() => toggleDash(d[0])}>{d[1]}</button>)}
        </div>
      </Card>

      <SectionTitle>Sound and feedback</SectionTitle>
      <Card>
        <Row title="Sound effects"><Toggle checked={st.sound} onChange={(v) => upd({ sound: v })} label="Sound effects" /></Row>
        <Row title="Volume"><Slider value={st.volume} min={0} max={1} step={0.05} onChange={(v) => upd({ volume: v })} label="Volume" /></Row>
        <Row title="Test sound"><Button size="sm" variant="ghost" onClick={() => sfx('reward')}><Icon name="Volume2" size={16} />Play</Button></Row>
        <Row title="Haptic feedback"><Toggle checked={st.haptics} onChange={(v) => upd({ haptics: v })} label="Haptic feedback" /></Row>
      </Card>

      <SectionTitle>Gameplay</SectionTitle>
      <Card>
        <Row title="Confirm large purchases" hint="Ask before spending most of your balance"><Toggle checked={st.confirmLarge} onChange={(v) => upd({ confirmLarge: v })} label="Confirm large purchases" /></Row>
        <Row title="Confirm before Reinvest"><Toggle checked={st.confirmReinvest} onChange={(v) => upd({ confirmReinvest: v })} label="Confirm before Reinvest" /></Row>
        <Row title="Offline summary"><Toggle checked={st.offlineSummary} onChange={(v) => upd({ offlineSummary: v })} label="Offline summary" /></Row>
        <Row title="Event notifications"><Toggle checked={st.notifyEvents} onChange={(v) => upd({ notifyEvents: v })} label="Event notifications" /></Row>
        <Row title="Auto-buy cheapest upgrade"><Toggle checked={st.autoBuyUpgrades} onChange={(v) => upd({ autoBuyUpgrades: v })} label="Auto-buy cheapest upgrade" /></Row>
        <Row title="Auto-save interval"><Stepper value={st.autoSaveSec} min={5} max={120} step={5} unit="s" label="Auto-save interval" onChange={(v) => upd({ autoSaveSec: v })} /></Row>
      </Card>

      <SectionTitle>Data</SectionTitle>
      <Card>
        <div className="row"><span className="muted grow">Storage used</span><strong>{usedKb} KB of 5 MB</strong></div>
        <div className="mt"><ProgressBar value={info.bytes / info.quota} label="Storage used" /></div>
        <div className="grid2 mt">
          <Button variant="ghost" onClick={doSave}><Icon name="Save" size={18} />Save now</Button>
          <Button variant="ghost" onClick={doExport}><Icon name="Download" size={18} />Export</Button>
          <Button variant="ghost" onClick={() => setImp('')}><Icon name="Upload" size={18} />Import</Button>
          <Button variant="danger" onClick={doReset}><Icon name="RotateCcw" size={18} />Reset</Button>
        </div>
        <div className="mt"><Button block variant="danger" onClick={doResetAll}><Icon name="Trash2" size={18} />Erase everything</Button></div>
      </Card>

      <InstallCard />

      <Sheet open={!!exp} onClose={() => setExp('')} title="Export save" footer={(<><Button variant="ghost" onClick={() => download(exp)}>Download</Button><Button onClick={() => copy(exp)}>Copy</Button></>)}>
        <p className="muted small">This code contains your whole save with a checksum. Keep it somewhere safe.</p>
        <div className="mt"><textarea ref={taRef} className="field" readOnly value={exp} aria-label="Save code" /></div>
      </Sheet>

      <Sheet open={imp !== null} onClose={() => setImp(null)} title="Import save" footer={(<><Button variant="ghost" onClick={() => setImp(null)}>Cancel</Button><Button disabled={!imp} onClick={doImport}>Import</Button></>)}>
        <p className="muted small">Paste a save code exported from Idle Clicker.</p>
        <div className="mt"><textarea className="field" value={imp || ''} onChange={(e) => setImp(e.target.value)} aria-label="Paste save code" /></div>
      </Sheet>
    </div>
  );
}

export default function Settings() {
  return <Reveal><SettingsInner /></Reveal>;
}
