import { create } from 'zustand';
import { evaluateExpression, math, type Answer, type AngleUnit } from './math/calculator';
import { LIB } from './math/compile';

export const MODES = ['calculate', 'graph', 'solve', 'calculus', 'matrix', 'statistics', 'units', 'programmer'] as const;
export type Mode = (typeof MODES)[number];
export const NAMES: Record<Mode, string> = { calculate: 'Calculate', graph: 'Graph', solve: 'Solve', calculus: 'Calculus', matrix: 'Matrix', statistics: 'Statistics', units: 'Units', programmer: 'Programmer' };
export type Z = { re: number; im: number };
export interface Line { id: string; src: string; out: string; v: number | null; z?: Z; unit: AngleUnit; name?: string }
export type Theme = 'light' | 'dark' | 'auto';
interface Saved { mode: Mode; unit: AngleUnit; cplx: boolean; theme: Theme; tape: Line[]; ans: number | Z; mem: number; vars: Record<string, number>; kept: Record<string, unknown>; exact: boolean }
export interface S extends Saved { line: string; fresh: boolean; bad: string; now: Line | null; set: (p: Partial<Saved>) => void; type: (line: string) => void; equals: () => void; keep: (k: string, v: unknown) => void; store: (name: string, v: number) => void; drop: (name: string) => void; memory: (k: 'add' | 'sub' | 'clear') => void; clear: () => void; remove: (id: string) => void; load: (l: Line) => void }
const KEY = 'mathforge.v3', id = () => Math.random().toString(36).slice(2, 9);
const base: Saved = { mode: 'calculate', unit: 'deg', cplx: false, theme: 'auto', tape: [], ans: 0, mem: 0, vars: {}, kept: {}, exact: true };
const start = (): Saved => { try { const s = { ...base, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') } as Saved; return { ...s, mode: MODES.includes(s.mode) ? s.mode : 'calculate', tape: Array.isArray(s.tape) ? s.tape : [] }; } catch { return base; } };
const TAKEN = new Set([...Object.keys(LIB), 'pi', 'e', 'i', 'tau', 'phi', 'Ans', 'M', 'sum', 'prod', 'int', 'diff', 'ncr', 'npr', 'gcd', 'lcm', 'rand', 'randint', 'arg', 'conj', 'mod', 'x']);
type Ctx = Pick<S, 'unit' | 'cplx' | 'ans' | 'mem' | 'vars'>;
export const work = (src: string, s: Ctx, unit = s.unit): Answer => evaluateExpression(src, unit, { Ans: typeof s.ans === 'number' ? s.ans : math.complex(s.ans.re, s.ans.im), M: s.mem, ...s.vars }, s.cplx || typeof s.ans !== 'number');
const naming = (src: string) => src.match(/^\s*([A-Za-z][A-Za-z0-9_]*)\s*=(?!=)\s*(.*)$/s);
/** What the display shows while a sum is still being typed. */
export const preview = (s: S): Answer => { const n = naming(s.line); return work(n ? n[2] : s.line, s); };
const hash = () => { const m = location.hash.slice(1) as Mode; return MODES.includes(m) ? m : null; };

export const useStore = create<S>((set, get) => ({
  ...start(), ...(hash() ? { mode: hash()! } : {}), line: '', fresh: false, bad: '', now: null,
  set: (p) => set(p), type: (line) => set({ line, fresh: false, bad: '', now: null }), keep: (k, v) => set((s) => ({ kept: { ...s.kept, [k]: v } })),
  equals: () => {
    const s = get(); if (!s.line.trim()) return; const n = naming(s.line), src = n ? n[2] : s.line; if (n && TAKEN.has(n[1])) return set({ bad: `${n[1]} already means something. Pick another name.` }); const r = work(src, s); if (r.error || !r.formatted) return set({ bad: r.error ?? 'Something is missing' }); if (n && r.value === null) return set({ bad: 'A letter can hold a real number only' });
    const l: Line = { id: id(), src: s.line.trim(), out: r.formatted, v: r.value, z: r.z, unit: s.unit, name: n?.[1] }; set({ tape: [l, ...s.tape].slice(0, 200), ans: r.z ?? r.value!, now: l, fresh: true, bad: '', ...(n ? { vars: { ...s.vars, [n[1]]: r.value! } } : {}) });
  },
  store: (name, v) => set((s) => ({ vars: { ...s.vars, [name]: v } })), drop: (name) => set((s) => { const vars = { ...s.vars }; delete vars[name]; return { vars }; }),
  memory: (k) => { const s = get(); if (k === 'clear') return set({ mem: 0 }); const r = s.line.trim() && !s.fresh ? preview(s) : null, v = r ? r.value : typeof s.ans === 'number' ? s.ans : null; if (v === null) return set({ bad: 'Memory needs a real number' }); set({ mem: s.mem + (k === 'add' ? v : -v), bad: '' }); },
  clear: () => set({ tape: [], now: null }), remove: (i) => set((s) => ({ tape: s.tape.filter((l) => l.id !== i) })), load: (l) => set({ line: l.src, fresh: true, now: l, bad: '', ans: l.z ?? l.v ?? 0 }),
}));
let t = 0; useStore.subscribe((s) => { clearTimeout(t); t = window.setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(Object.keys(base).map((k) => [k, s[k as keyof Saved]])))); } catch { /* private window */ } }, 250); });
/** A value that is still there tomorrow. */
export function useKept<T>(key: string, first: T): [T, (v: T) => void] { const v = useStore((s) => s.kept[key]) as T | undefined, keep = useStore((s) => s.keep); return [v === undefined ? first : v, (x) => keep(key, x)]; }
export const COLORS = ['var(--c0)', 'var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)'];
