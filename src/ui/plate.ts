/** What lies on the plate right now, worked out from the state. */
import { useMemo } from 'react';
import type { Bars, Curve, Pin } from '../gl/plate';
import { W } from '../gl/plate-size';
import { COLORS, numbers, read, type S } from '../store';
import { differentiate, f1, taylor, polyText, turning, zeros, type F1, type Turn } from '../math/calculus';
import { orderOf, targetOf } from '../data/orders';
import { daySeed } from '../game/progress';

export interface Scene { curves: Curve[]; pins: Pin[]; bars: Bars | null; tan: { x: number; y: number; m: number } | null; main: F1 | null }
export const safe = <T,>(f: () => T): { v: T | null; e: string } => { try { return { v: f(), e: '' }; } catch (x) { return { v: null, e: x instanceof Error ? x.message : 'Check this formula' }; } };
const ex = (id: string, src: string, color: string, more: Partial<Curve> = {}): Curve => ({ id, g: read(`y = ${src}`), vars: {}, color, t0: 0, t1: 6.2832, ...more });
/** Coefficients of a copy around c, written out in powers of (x − c). */
export const seriesText = (c: number[], at: number) => (at === 0 ? polyText(c) : c.map((v, i) => (Math.abs(v) < 1e-14 ? '' : `${+v.toPrecision(5)}${i ? `*(x ${at > 0 ? '-' : '+'} ${+Math.abs(at).toFixed(3)})${i > 1 ? `^${i}` : ''}` : ''}`)).filter(Boolean).reverse().join(' + ') || '0');
export const seriesSrc = (c: number[], at: number) => c.map((v, i) => `(${v})*(x-(${at}))^${i}`).join('+');
export function useScene(s: S, game: { kind: string; id?: string; pour?: { f: string; a: number; b: number; show: boolean } } | null): Scene {
  const { mode, entries, vars, win, pins, ctab, f, x0, order, showD, a, b, n, rule, c0, terms, at, eq } = s;
  return useMemo(() => {
    const out: Scene = { curves: [], pins: [], bars: null, tan: null, main: null }; const lo = win.cx - W * win.s, hi = win.cx + W * win.s, say = (v: number) => String(+v.toPrecision(4)).replace('-', '−'), pt = (x: number, y: number) => `(${say(x)}, ${say(y)})`;
    if (game?.pour) { const p = game.pour, F = safe(() => f1(p.f)).v; if (F) { out.curves.push(ex('pour', p.f, COLORS[1])); out.main = F; if (p.show) out.bars = { f: F, a: p.a, b: p.b, n: 48, rule: 'mid' }; out.pins.push({ x: p.a, y: 0, label: say(p.a), kind: 'dot' }, { x: p.b, y: 0, label: say(p.b), kind: 'dot' }); } return out; }
    if (mode === 'graph' || game?.kind === 'order') {
      const P = numbers({ entries, vars }), fs: { f: F1 }[] = []; if (game?.kind === 'order') { const o = orderOf(game.id ?? '', daySeed()); if (o) { const g = read(targetOf(o)); if (g.value) { const F = g.value({}); out.curves.push({ id: 'target', g: { ...g, value: () => (x) => (x! >= o.from && x! <= o.to ? F(x) : NaN) }, vars: {}, color: '#fff6e0', t0: 0, t1: 0, thin: true }); } } }
      for (const e of entries) { if (!e.on) continue; const g = read(e.raw); if (['empty', 'error', 'parameter'].includes(g.kind)) continue; out.curves.push({ id: e.id, g, vars: Object.fromEntries(g.freeVars.map((k) => [k, P[k] ?? 1])), color: COLORS[e.color], t0: e.t0, t1: e.t1 }); if (g.kind === 'explicit2d' && g.explicitVar === 'y') { const h = g.value!(P); fs.push({ f: (x) => h(x) }); } }
      if (fs.length) out.main = fs[0].f; if (pins && mode === 'graph' && !game && !Object.values(vars).some((d) => d.play)) { const add = (p: Pin) => { if (out.pins.length < (innerWidth < 820 ? 9 : 26) && !out.pins.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 0.12 * win.s)) out.pins.push(p); }; for (let i = 0; i < Math.min(4, fs.length); i++) for (let j = i + 1; j < Math.min(4, fs.length); j++) for (const x of zeros((x) => fs[i].f(x) - fs[j].f(x), lo, hi)) add({ x, y: fs[i].f(x), label: pt(x, fs[i].f(x)), kind: 'cross' }); for (const q of fs.slice(0, 4)) { for (const x of zeros(q.f, lo, hi)) add({ x, y: 0, label: pt(x, 0), kind: 'zero' }); for (const t of turning(q.f, lo, hi)) add({ ...t, label: pt(t.x, t.y) }); } } return out;
    }
    if (mode !== 'calculus') return out; const F = safe(() => f1(f)).v; if (ctab !== 'solve' && !F) return out; if (F) out.main = F;
    if (ctab === 'slope') { const d = safe(() => differentiate(f)).v, D = safe(() => differentiate(f, order)).v; out.curves.push(ex('f', f, COLORS[0])); if (D && showD) out.curves.push(ex('d', D.result, COLORS[1])); const y = F!(x0); if (Number.isFinite(y)) out.tan = { x: x0, y, m: d ? d.f(x0) : NaN }; const ts: Turn[] = turning(F!, lo, hi); ts.slice(0, 12).forEach((t) => out.pins.push({ ...t, label: pt(t.x, t.y) })); }
    if (ctab === 'area') { out.curves.push(ex('f', f, COLORS[1])); out.bars = { f: F!, a, b, n, rule }; }
    if (ctab === 'series') { out.curves.push(ex('f', f, COLORS[1])); const c = safe(() => taylor(f, c0, terms)).v; if (c) out.curves.push(ex('t', seriesSrc(c, c0), COLORS[0])); const y = F!(c0); if (Number.isFinite(y)) out.pins.push({ x: c0, y, label: pt(c0, y), kind: 'dot' }); }
    if (ctab === 'limit') { out.curves.push(ex('f', f, COLORS[0])); }
    if (ctab === 'solve') { const i = eq.indexOf('='), l = i < 0 ? eq : eq.slice(0, i), r = i < 0 ? '0' : eq.slice(i + 1); out.curves.push(ex('l', l, COLORS[0]), ex('r', r, COLORS[1])); const q = safe(() => [f1(l), f1(r)]).v; if (q) for (const x of zeros((x) => q[0](x) - q[1](x), lo, hi).slice(0, 20)) out.pins.push({ x, y: q[0](x), label: `x = ${say(x)}`, kind: 'cross' }); }
    void at; return out;
  }, [mode, entries, vars, win, pins, ctab, f, x0, order, showD, a, b, n, rule, c0, terms, at, eq, game]);
}
