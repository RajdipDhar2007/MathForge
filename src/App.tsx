import { useEffect, useState } from 'react';
import { MODES, NAMES, useStore, type Mode } from './store';
import { Device } from './ui/Device';
import { Calculate } from './ui/Calculate';
import { Graph } from './ui/Graph';
import { Solve } from './ui/Solve';
import { Calculus } from './ui/Calculus';
import { Matrix } from './ui/Matrix';
import { Stats } from './ui/Stats';
import { Programmer, Units } from './ui/Small';
import { field } from './ui/field';
import { IB, Icon } from './ui/bits';

const PAGE: Record<Mode, () => React.JSX.Element> = { calculate: Calculate, graph: Graph, solve: Solve, calculus: Calculus, matrix: Matrix, statistics: Stats, units: Units, programmer: Programmer };
const dark = matchMedia('(prefers-color-scheme: dark)'), small = matchMedia('(max-width: 899px)');
const useMedia = (m: MediaQueryList) => { const [v, set] = useState(m.matches); useEffect(() => { const f = () => set(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, [m]); return v; };
function Help({ close }: { close: () => void }) {
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } }; addEventListener('keydown', k, true); document.querySelector<HTMLElement>('.dialog .ib')?.focus(); return () => removeEventListener('keydown', k, true); }, [close]);
  return <div className="veil" onPointerDown={(e) => { if (e.target === e.currentTarget) close(); }}><div className="dialog" role="dialog" aria-modal="true" aria-label="Help"><header><h2>Help</h2><IB i="x" label="Close" onClick={close} /></header><div>
    <h3>Typing</h3><p>Everything works from the keyboard: 2^3, sqrt(2), sin(30), 5!, 12°30', 200 + 15%. Brackets you forget at the end are closed for you. The keys on the calculator type into whichever box you used last.</p>
    <dl className="kv"><div><dt>Work it out</dt><dd>Enter or =</dd></div><div><dt>Clear</dt><dd>Esc</dd></div><div><dt>Earlier lines</dt><dd>↑ and ↓</dd></div><div><dt>Second meaning of a key</dt><dd>SHIFT, then the key</dd></div><div><dt>Change tool</dt><dd>Alt + 1 to 8</dd></div><div><dt>Move and zoom a graph</dt><dd>Drag, scroll, pinch</dd></div></dl>
    <h3>Good to know</h3><p>log is base 10 and ln is natural. DEG and RAD change every angle in Calculate. Graph and Calculus always use radians. A power binds before a minus sign, so −2² is −4.</p><p>Answers carry about 15 digits and show 12. Exact forms like √2/2 appear only when they match to 14 digits. Areas and slopes typed as int and diff are worked out numerically.</p><p>Your work stays on this device, and the calculator works offline after the first visit.</p><p>Made by Rajdip Dhar with math.js and KaTeX. The <a href="https://github.com/RajdipDhar2007/MathForge" target="_blank" rel="noreferrer">code is on GitHub</a>.</p></div></div></div>;
}
export default function App() {
  const mode = useStore((s) => s.mode), theme = useStore((s) => s.theme), set = useStore((s) => s.set), sys = useMedia(dark), phone = useMedia(small), night = theme === 'dark' || (theme === 'auto' && sys), [help, setHelp] = useState(false), [keys, setKeys] = useState(false), Page = PAGE[mode];
  useEffect(() => { document.documentElement.dataset.theme = night ? 'dark' : 'light'; document.querySelector('meta[name=theme-color]')?.setAttribute('content', night ? '#14191b' : '#e4e7e5'); }, [night]);
  useEffect(() => { document.title = mode === 'calculate' ? 'MathForge scientific calculator' : `${NAMES[mode]}: MathForge`; const h = mode === 'calculate' ? '' : `#${mode}`; if (location.hash !== h) history.replaceState(null, '', h || location.pathname + location.search); document.querySelector('.tabs .on')?.scrollIntoView({ block: 'nearest', inline: 'center' }); }, [mode]);
  useEffect(() => { const h = () => { const m = location.hash.slice(1) as Mode; if (MODES.includes(m)) set({ mode: m }); }, k = (e: KeyboardEvent) => { const n = +e.code.replace('Digit', ''); if (e.altKey && MODES[n - 1]) { e.preventDefault(); set({ mode: MODES[n - 1] }); } }; addEventListener('hashchange', h); addEventListener('keydown', k); return () => { removeEventListener('hashchange', h); removeEventListener('keydown', k); }; }, [set]);
  useEffect(() => { document.querySelectorAll<HTMLInputElement>('[data-m]').forEach((e) => { if (e.id !== 'lcd') e.inputMode = phone && keys ? 'none' : 'text'; }); });
  useEffect(() => { if (phone && keys) setTimeout(() => { const f = field(); if (f && f.id !== 'lcd') f.scrollIntoView({ block: 'center' }); }, 60); }, [phone, keys]);
  const device = !phone || mode === 'calculate' || keys;
  return <div className={`app m-${mode} ${phone ? 'phone' : ''} ${phone && keys && mode !== 'calculate' ? 'sheet' : ''}`}><header className="top"><div className="mark"><h1>MathForge</h1><p className="by">A Rajdip Dhar Project</p></div><nav className="tabs" aria-label="Tools">{MODES.map((m) => <button key={m} type="button" className={m === mode ? 'on' : ''} aria-current={m === mode ? 'page' : undefined} onClick={() => { set({ mode: m }); setKeys(false); }}>{NAMES[m]}</button>)}</nav><IB i={night ? 'sun' : 'moon'} label={night ? 'Light theme' : 'Dark theme'} onClick={() => set({ theme: night ? 'light' : 'dark' })} /><IB i="help" label="Help" onClick={() => setHelp(true)} /></header>
    <main>{device && <Device onClose={phone && mode !== 'calculate' ? () => setKeys(false) : undefined} />}<div className="sheetp" key={mode}><Page /></div></main>{phone && mode !== 'calculate' && !keys && <button type="button" className="kfab" onClick={() => setKeys(true)}><Icon n="keys" />Keys</button>}{help && <Help close={() => setHelp(false)} />}</div>;
}
