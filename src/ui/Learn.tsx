import { useEffect, useMemo, useState } from 'react';
import { LESSONS, type Lesson as L } from '../data/lessons';
import { useProgress } from '../game/progress';
import { borrow, freeOf, giveBack, useStore, type Mode } from '../store';
import { play } from '../game/sound';
import { Icon } from './bits';
import { Dials } from './Graph';
import { CalculusPanel } from './Calculus';
import { LathePanel } from './Lathe';
import type { Stage } from '../gl/stage';

export function Learn({ open, setOpen, stage, setBench }: { open: string | null; setOpen: (id: string | null) => void; stage: Stage | null; setBench: (m: Mode | null) => void }) {
  const done = useProgress((p) => p.d.lessons), les = LESSONS.find((l) => l.id === open);
  useEffect(() => { if (les) borrow(); else { giveBack(); setBench(null); } }, [les, setBench]); useEffect(() => () => { giveBack(); setBench(null); }, [setBench]);
  if (les) return <Lesson key={les.id} les={les} stage={stage} setBench={setBench} onExit={() => setOpen(null)} onNext={setOpen} />;
  return <div className="learn"><h2>Ten short lessons</h2><p className="soft">You do each one with your hands on the machines.</p><ol>{LESSONS.map((l) => <li key={l.id}><button type="button" className="les" onClick={() => setOpen(l.id)}><b>{l.name}</b><span>{l.blurb}, {l.min} min</span>{done.includes(l.id) ? <i className="ok" aria-label="Finished"><Icon n="check" s={16} /></i> : <Icon n="next" s={18} />}</button></li>)}</ol></div>;
}
function Lesson({ les, stage, setBench, onExit, onNext }: { les: L; stage: Stage | null; setBench: (m: Mode) => void; onExit: () => void; onNext: (id: string) => void }) {
  const [i, setI] = useState(0), [ok, setOk] = useState(false), [wrong, setWrong] = useState<number[]>([]), step = les.steps[i], g = step.goal, s = useStore(), last = i === les.steps.length - 1, [armed, setArmed] = useState(false);
  useEffect(() => { setArmed(false); useStore.getState().set({ section: false, order: 1, ...step.set, ...(step.set?.expr !== undefined ? { caret: step.set.expr.length, answer: '', shown: '' } : {}) }); setBench(step.at); setOk(g.kind === 'read'); setWrong([]); const t = setTimeout(() => setArmed(true), 60); return () => clearTimeout(t); }, [step, g.kind, setBench]);
  const met = useMemo(() => armed && g.kind === 'do' && g.ok(s), [armed, g, s]); useEffect(() => { if (met && !ok) { setOk(true); play('right'); } }, [met, ok]);
  const next = () => { if (!last) return setI(i + 1); const p = useProgress.getState(); if (!p.d.lessons.includes(les.id)) { p.mark((d) => ({ ...d, lessons: [...d.lessons, les.id] })); p.track('lesson'); } play('win'); const n = LESSONS[LESSONS.indexOf(les) + 1]; if (n) onNext(n.id); else onExit(); };
  return <div className="lesson"><div className="pnav"><button type="button" className="link" onClick={onExit}><Icon n="back" s={16} /> Lessons</button><span>{les.name}</span></div><div className="dots" role="progressbar" aria-valuemin={1} aria-valuemax={les.steps.length} aria-valuenow={i + 1} aria-label="Lesson progress">{les.steps.map((_, k) => <i key={k} className={k < i ? 'was' : k === i ? 'now' : ''} />)}</div>
    <h2>{step.title}</h2><p>{step.text}</p>{g.kind !== 'read' && <p className="ask">{g.ask}</p>}{g.kind === 'pick' && <div className="opts2">{g.options.map((o, k) => <button key={o} type="button" disabled={ok || wrong.includes(k)} className={ok && k === g.right ? 'yes2' : wrong.includes(k) ? 'no2' : ''} onClick={() => { if (k === g.right) { setOk(true); play('right'); } else { setWrong([...wrong, k]); play('wrong'); } }}>{o}</button>)}</div>}
    <div aria-live="polite">{ok && g.kind !== 'read' && <p className="yes">{g.done}</p>}{!ok && wrong.length > 0 && <p className="no">Not that one. Look at the plate and try again.</p>}</div>
    {step.at === 'graph' && freeOf(s.entries).length > 0 && <Dials only={freeOf(s.entries)} />}{step.at === 'calculus' && <div className="kit"><CalculusPanel bare /></div>}{step.at === 'lathe' && <div className="kit"><LathePanel stage={stage} bare /></div>}{step.at === 'calc' && <div className="kit"><div className="sum"><input aria-label="Your sum" value={s.final ? s.shown : s.expr} autoComplete="off" autoCapitalize="off" spellCheck={false} onChange={(e) => s.set({ expr: e.target.value, caret: e.target.value.length, final: false, answer: '' })} onKeyDown={(e) => { if (e.key === 'Enter') s.equals(); }} /><button type="button" className="cta" onClick={() => s.equals()} aria-label="Work it out">=</button></div>{s.final && <p className="big">{s.answer}</p>}<button type="button" className="link" onClick={() => s.key('unit')}>Machine is in {s.unit.toUpperCase()}. Switch</button></div>}
    <div className="foot">{i > 0 && <button type="button" className="ghostb" onClick={() => setI(i - 1)}>Back</button>}<button type="button" className="cta" disabled={!ok} onClick={next}>{last ? 'Finish lesson' : 'Continue'}</button></div></div>;
}
