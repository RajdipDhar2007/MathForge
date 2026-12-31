import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent as PE } from 'react';
import { exact } from '../math/exact';
import { preview, useStore } from '../store';
import { Raw, Tex } from './bits';
import { erase, field, insert, step, wipe } from './field';

type Cap = [face: string, act: string, shiftFace?: string, shiftAct?: string, aria?: string];
/* text is typed as it stands, | is where the cursor lands, @ starts a command */
const SMALL: Cap[] = [
  ['SHIFT', '@shift'], ['◀', '@left', 'home', '@home', 'Cursor left'], ['▶', '@right', 'end', '@end', 'Cursor right'], ['▲', '@up', '▼', '@down', 'Earlier line'], ['DRG', '@unit', 'CPLX', '@cplx', 'Degrees or radians'], ['a/b', '@exact', undefined, undefined, 'Exact or decimal'],
  ['x²', '^2', 'x³', '^3', 'squared'], ['xʸ', '^', 'ʸ√x', 'root(|, 3)', 'to the power'], ['√', 'sqrt(|)', '∛', 'cbrt(|)', 'square root'], ['x⁻¹', '^(-1)', 'x!', '!', 'one over'], ['log', 'log(|)', '10ˣ', '10^', 'log base 10'], ['ln', 'ln(|)', 'eˣ', 'e^', 'natural log'],
  ['sin', 'sin(|)', 'sin⁻¹', 'asin(|)'], ['cos', 'cos(|)', 'cos⁻¹', 'acos(|)'], ['tan', 'tan(|)', 'tan⁻¹', 'atan(|)'], ['sinh', 'sinh(|)', 'sinh⁻¹', 'asinh(|)'], ['cosh', 'cosh(|)', 'cosh⁻¹', 'acosh(|)'], ['tanh', 'tanh(|)', 'tanh⁻¹', 'atanh(|)'],
  ['Σ', 'sum(|, n, 1, 10)', 'Π', 'prod(|, n, 1, 5)', 'sum'], ['∫', 'int(|, x, 0, 1)', 'd/dx', 'diff(|, x, 1)', 'area'], ['nCr', 'ncr(|, )', 'nPr', 'npr(|, )', 'choices'], ['|x|', 'abs(|)', 'mod', ' mod ', 'size'], ['x', 'x', 'y', 'y'], ['=', '=', '<', '<', 'equals sign'],
  ['(', '(', 'gcd', 'gcd(|, )', 'open bracket'], [')', ')', 'lcm', 'lcm(|, )', 'close bracket'], [',', ', ', 'i', 'i', 'comma'], ['π', 'π', 'e', 'e', 'pi'], ['MR', 'M', 'MC', '@mc', 'recall memory'], ['M+', '@madd', 'M−', '@msub', 'add to memory'],
];
const BIG: Cap[] = [['7', '7'], ['8', '8'], ['9', '9'], ['DEL', '@del', undefined, undefined, 'delete'], ['AC', '@ac', 'CLR', '@clr', 'clear'], ['4', '4'], ['5', '5'], ['6', '6'], ['×', '×', undefined, undefined, 'times'], ['÷', '÷', undefined, undefined, 'divided by'], ['1', '1'], ['2', '2'], ['3', '3'], ['+', '+', undefined, undefined, 'plus'], ['−', '-', undefined, undefined, 'minus'], ['0', '0', 'Rnd', 'rand()'], ['.', '.', '° ′', "°'", 'point'], ['×10ˣ', 'e', '%', '%', 'times ten to the power'], ['Ans', 'Ans', 'M', 'M', 'last answer'], ['=', '@eq', undefined, undefined, 'work it out']];

function Display() {
  const s = useStore(), el = useRef<HTMLInputElement>(null), caret = useRef<number | null>(null), r = s.fresh && s.now ? null : preview(s), out = s.fresh && s.now ? s.now : null, v = out ? out.v : null, ex = s.exact && v !== null ? exact(v) : null, [coarse] = useState(() => matchMedia('(pointer: coarse)').matches);
  useEffect(() => { if (!coarse && useStore.getState().mode === 'calculate') el.current?.focus({ preventScroll: true }); }, [coarse]);
  useEffect(() => { if (s.fresh && el.current) el.current.scrollLeft = 0; }, [s.fresh]);
  useLayoutEffect(() => { if (caret.current !== null && document.activeElement === el.current) el.current?.setSelectionRange(caret.current, caret.current); caret.current = null; }, [s.line]);
  /* after an answer, a number starts a new sum and an operator carries on from the answer */
  const change = (t: string) => {
    const i = el.current?.selectionStart ?? t.length; if (/=\s*$/.test(t) && t.length > s.line.length && !/^\s*[A-Za-z]\w*\s*=\s*$/.test(t)) { if (!s.fresh) s.equals(); return; }
    if (s.fresh && t.length > s.line.length && t.startsWith(s.line)) { const add = t.slice(s.line.length), k = /^\s*(\^|!|%|\*|×|\/|÷|\+|-|mod)/.test(add) ? `Ans${add}` : add; caret.current = k.length - (t.length - i); s.type(k); return; }
    caret.current = i; s.type(t);
  };
  const key = (e: KeyboardEvent) => { if (e.key === 'Enter') { e.preventDefault(); s.equals(); requestAnimationFrame(() => el.current?.setSelectionRange(1e4, 1e4)); } else if (e.key === 'Escape') { e.preventDefault(); s.type(''); } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); recall(e.key === 'ArrowUp' ? 1 : -1); } };
  return <div className="lcd" onPointerDown={(e) => { if (e.target !== el.current) { e.preventDefault(); el.current?.focus({ preventScroll: true }); } }}><div className="flags" aria-hidden="true"><b>{s.unit === 'deg' ? 'DEG' : 'RAD'}</b><b className={s.cplx ? '' : 'no'}>a+bi</b><b className={s.mem ? '' : 'no'}>M</b><b className={Object.keys(s.vars).length ? '' : 'no'}>{Object.keys(s.vars).slice(0, 4).join(' ') || 'A'}</b></div>
    <input ref={el} id="lcd" data-m="" aria-label="Calculation" value={s.line} inputMode={coarse ? 'none' : 'text'} autoComplete="off" autoCapitalize="off" spellCheck={false} placeholder="0" onKeyDown={key} onChange={(e) => change(e.target.value)} />
    <div className="nice" aria-hidden="true">{s.line.trim() ? <Tex raw={s.line} /> : null}</div>
    <div className={`res ${out ? 'hit' : 'ghosted'} ${s.bad ? 'bad' : ''}`} key={out?.id ?? 'live'} role="status">{s.bad || (out ? ex ? <Tex raw={ex} /> : out.z ? out.out : <Big v={out.out} /> : r?.formatted && s.line.trim() !== r.formatted && !/^[\d.]+$/.test(s.line.trim()) ? <Big v={r.formatted} /> : r?.error && !/missing|read|bracket/i.test(r.error) ? <small>{r.error}</small> : '')}</div></div>;
}
const Big = ({ v }: { v: string }) => { const m = v.match(/^(.*)e(-?)(\d+)$/); return m ? <Raw tex={`${m[1]}\\times 10^{${m[2]}${m[3]}}`} /> : <>{v.replace(/-/g, '−')}</>; };
let seat = -1; useStore.subscribe((s, p) => { if (s.tape !== p.tape || (s.line !== p.line && !s.fresh)) seat = -1; });
function recall(d: number) { const s = useStore.getState(), i = Math.min(s.tape.length - 1, seat + d); if (!s.tape.length) return; if (i < 0) { s.type(''); seat = -1; return; } s.load(s.tape[i]); seat = i; }
export function run(act: string) {
  const s = useStore.getState(), el = field(), lcd = el?.id === 'lcd'; if (act[0] !== '@') { insert(act); return; }
  switch (act) {
    case '@left': return step(-1); case '@right': return step(1); case '@home': return step(-1e4); case '@end': return step(1e4); case '@up': return recall(1); case '@down': return recall(-1); case '@unit': return s.set({ unit: s.unit === 'deg' ? 'rad' : 'deg' }); case '@cplx': return s.set({ cplx: !s.cplx }); case '@exact': return s.set({ exact: !s.exact });
    case '@mc': return s.memory('clear'); case '@madd': return s.memory('add'); case '@msub': return s.memory('sub'); case '@del': return lcd && s.fresh ? s.type(s.line) : erase(); case '@ac': return lcd ? s.type('') : wipe(); case '@clr': wipe(); s.memory('clear'); s.set({ vars: {}, ans: 0 }); return;
    case '@eq': if (lcd || !el) s.equals(); else el.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  }
}
export function Device({ onClose }: { onClose?: () => void }) {
  const [shift, setShift] = useState(false), unit = useStore((s) => s.unit), cplx = useStore((s) => s.cplx), ex = useStore((s) => s.exact), press = (c: Cap) => { if (c[1] === '@shift') { setShift(!shift); return; } run(shift && c[3] ? c[3] : c[1]); setShift(false); }, repeat = useRef(0);
  const down = (c: Cap) => (e: PE) => { e.preventDefault(); if (e.button) return; press(c); navigator.vibrate?.(8); if (c[1] === '@del') { clearInterval(repeat.current); let n = 0; repeat.current = window.setInterval(() => { if (++n > 4) press(c); }, 90); } }, up = () => clearInterval(repeat.current); useEffect(() => { addEventListener('pointerup', up); addEventListener('pointercancel', up); return () => { removeEventListener('pointerup', up); removeEventListener('pointercancel', up); clearInterval(repeat.current); }; }, []);
  /* a real key press lights the matching key */
  const box = useRef<HTMLDivElement>(null); useEffect(() => { const k = (e: globalThis.KeyboardEvent) => { if (e.ctrlKey || e.metaKey) return; const t = ({ '*': '×', '/': '÷', Enter: '@eq', Backspace: '@del', Escape: '@ac', '-': '-' } as Record<string, string>)[e.key] ?? e.key, b = [...(box.current?.querySelectorAll<HTMLElement>('[data-k]') ?? [])].find((q) => q.dataset.k === t); if (!b) return; b.classList.add('dn'); setTimeout(() => b.classList.remove('dn'), 110); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  const cap = (c: Cap, big: boolean) => { const kind = c[1] === '@shift' ? `sh ${shift ? 'lit' : ''}` : c[1] === '@eq' ? 'eq' : c[1] === '@ac' || c[1] === '@del' ? 'red' : big && /^[\d.]$/.test(c[0]) ? 'dig' : big ? 'opk' : c[1][0] === '@' ? 'cmd' : ''; const face = shift && c[2] ? c[2] : c[0];
    return <div key={c[0] + c[1]} className="slot"><span className="up" aria-hidden="true">{c[2]}</span><button type="button" tabIndex={-1} data-k={c[1]} className={`key ${kind} ${shift && c[2] ? 'alt' : ''}`} aria-label={shift && c[2] ? c[2] : c[4] ?? c[0]} aria-pressed={c[1] === '@shift' ? shift : c[1] === '@exact' ? ex : undefined} onPointerDown={down(c)} onClick={(e) => { if (!e.detail) press(c); }}><span>{c[1] === '@unit' && !shift ? (unit === 'deg' ? 'DEG' : 'RAD') : c[1] === '@unit' ? (cplx ? 'REAL' : 'CPLX') : face}</span></button></div>; };
  return <section className="device" aria-label="Calculator" ref={box}><div className="brand"><b>MathForge</b><span>MF-3 Scientific</span><i className="cell" aria-hidden="true" />{onClose && <button type="button" onClick={onClose}>Hide keys</button>}</div><div className="bezel"><Display /></div><div className="pad small">{SMALL.map((c) => cap(c, false))}</div><div className="pad big">{BIG.map((c) => cap(c, true))}</div></section>;
}
