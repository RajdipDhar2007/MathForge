/** When 3D is not available: the same plate as a plain drawing. */
import type { Scene } from './plate';
import { W, H } from '../gl/plate-size';
import { trace } from '../gl/trace';
import type { Win } from '../gl/trace';
import { riemann } from '../math/calculus';
import { chain, region } from '../math/mesh';
export function Flat({ scene, win, on }: { scene: Scene; win: Win; on: boolean }) {
  if (!on) return null; const X = (x: number) => (x - win.cx) / win.s, Y = (y: number) => -(y - win.cy) / win.s, lines: { d: string; c: string }[] = [], path = (l: number[]) => { let d = ''; for (let i = 0; i < l.length; i += 2) d += `${i ? 'L' : 'M'}${l[i].toFixed(3)} ${(-l[i + 1]).toFixed(3)}`; return d; };
  for (const c of scene.curves) { const g = c.g; if (g.kind === 'explicit2d' && g.explicitVar === 'y') { const f = g.value!(c.vars); for (const l of trace((x) => f(x), win, 500)) lines.push({ d: path(l), c: c.color }); } else if (g.kind === 'implicit2d' || g.kind === 'inequality2d' || g.kind === 'explicit2d') { const v = g.value?.(c.vars), d = g.diff?.(c.vars), F = (a: number, b: number) => (d ? d(win.cx + a * win.s, win.cy + b * win.s) : win.cx + a * win.s - v!(0, win.cy + b * win.s)); for (const l of chain(region(F, W, 160, false).segs, 2, 1e-6)) lines.push({ d: path(l), c: c.color }); } else if (g.kind === 'parametric2d') { const [a, b] = g.parts!.map((q) => q(c.vars)), l: number[] = []; for (let i = 0; i <= 1500; i++) { const t = c.t0 + (c.t1 - c.t0) * i / 1500; l.push(X(a(0, 0, 0, t)), -Y(b(0, 0, 0, t))); } lines.push({ d: path(l), c: c.color }); } }
  const b = scene.bars, bars = b ? riemann(b.f, b.a, b.b, Math.min(200, b.n), b.rule).bars : [], st = 1;
  return <svg className="flatp" viewBox={`${-W} ${-H} ${2 * W} ${2 * H}`} role="img" aria-label="Graph">{Array.from({ length: 15 }, (_, i) => i - 7).map((i) => <g key={i} stroke="#fff3" strokeWidth=".015"><path d={`M${i * st} ${-H}V${H}`} /><path d={`M${-W} ${i * st}H${W}`} /></g>)}<path d={`M${-W} ${Y(0)}H${W}M${X(0)} ${-H}V${H}`} stroke="#fffb" strokeWidth=".04" />{bars.map((q, i) => { const h = (q.l + q.r) / 2; return <rect key={i} x={Math.min(X(q.x), X(q.x + q.w))} y={Math.min(Y(0), Y(h))} width={Math.abs(X(q.x + q.w) - X(q.x))} height={Math.abs(Y(h) - Y(0))} fill="#ff7a1e88" stroke="#ff7a1e" strokeWidth=".02" />; })}{lines.map((l, i) => <path key={i} d={l.d} fill="none" stroke={l.c} strokeWidth=".08" strokeLinejoin="round" />)}{scene.pins.map((p, i) => <g key={i}><circle cx={X(p.x)} cy={Y(p.y)} r=".09" fill="#ffd27a" />{scene.pins.some((o, k) => k < i && Math.abs(X(o.x) - X(p.x)) < 1.5 && Math.abs(Y(o.y) - Y(p.y)) < 0.4) ? null : <text x={X(p.x)} y={Y(p.y) - 0.2} fontSize=".26" textAnchor="middle" fill="#fff">{p.label}</text>}</g>)}</svg>;
}

/** The lathe as a drawing in profile: the outline, the hole and the discs. */
export function FlatPart({ f, a, b, bore, discs }: { f: ((x: number) => number) | undefined; a: number; b: number; bore: number; discs: number }) {
  if (!f || b <= a) return null; const n = 240, R = (x: number) => { const v = Math.abs(f(x)); return Number.isFinite(v) ? v : 0; }, pts = Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n), top = Math.max(0.5, ...pts.map(R)), k = Math.min(10 / (b - a), 6 / (2 * top)), X = (x: number) => (x - (a + b) / 2) * k; let d = '';
  if (discs) for (let i = 0; i < discs; i++) { const h = (b - a) / discs, r = R(a + (i + 0.5) * h) * k; d += `M${X(a + i * h)} ${-r}h${h * k}v${2 * r}h${-h * k}z`; } else d = `M${pts.map((x) => `${X(x)} ${-R(x) * k}`).join('L')}L${[...pts].reverse().map((x) => `${X(x)} ${R(x) * k}`).join('L')}z`;
  return <svg className="flatp" viewBox={`${-W} ${-H} ${2 * W} ${2 * H}`} role="img" aria-label="The part from the side"><path d={d} fill="#d9a441" stroke="#fff3" strokeWidth=".03" />{bore > 0 && <rect x={X(a)} y={-bore * k} width={(b - a) * k} height={2 * bore * k} fill="#14181c" />}<path d={`M${-W} 0H${W}`} stroke="#fffb" strokeWidth=".03" strokeDasharray=".25 .12 .05 .12" /></svg>;
}
