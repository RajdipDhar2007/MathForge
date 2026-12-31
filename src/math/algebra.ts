/** Systems of equations, whole matrices, polynomial roots and inequalities. */
import { create, all, parse } from 'mathjs';
import { normalizeExpression } from './graph';
import { f1, zeros } from './calculus';
const math = create(all, {});
export type M = number[][];
export interface Row { op: string; m: M }
export const z0 = (v: number) => { const r = Math.round(v * 1e10) / 1e10; return Math.abs(v - r) < 1e-12 * Math.max(1, Math.abs(v)) ? r + 0 : v; };
export const mul = (a: M, b: M): M => a.map((r) => b[0].map((_, j) => z0(r.reduce((s, v, k) => s + v * b[k][j], 0))));
export const T = (a: M): M => a[0].map((_, j) => a.map((r) => r[j]));
export const eye = (n: number): M => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => +(i === j)));
/** A number as people write it: 0.75, 1/3, −2. */
export const show = (v: number) => { v = z0(v); if (Number.isInteger(v)) return String(v); for (let d = 2; d <= 720; d++) if (Math.abs(v * d - Math.round(v * d)) < 1e-9 * Math.max(1, Math.abs(v * d))) return `${Math.round(v * d)}/${d}`; return String(+v.toPrecision(7)); };
const by = (k: number) => { const s = show(k); return s.includes('/') ? `(${s})` : s; };
/** Row reduction, one move at a time. `lead` is how many columns belong to the unknowns. */
export function reduce(src: M, lead = src[0].length): { m: M; steps: Row[]; pivots: number[]; det: number } {
  const m = src.map((r) => [...r]), steps: Row[] = [], pivots: number[] = [], big = Math.max(...src.flat().map(Math.abs), 1), log = (op: string) => steps.push({ op, m: m.map((r) => [...r]) }); let r = 0, det = 1;
  for (let c = 0; c < lead && r < m.length; c++) {
    let p = r; const one = m.findIndex((q, i) => i >= r && Math.abs(q[c]) === 1); if (one >= 0) p = one; else for (let i = r; i < m.length; i++) if (Math.abs(m[i][c]) > Math.abs(m[p][c])) p = i; if (Math.abs(m[p][c]) < 1e-11 * big) { for (let i = r; i < m.length; i++) m[i][c] = 0; continue; }
    if (p !== r) { [m[p], m[r]] = [m[r], m[p]]; det = -det; log(`Swap rows ${r + 1} and ${p + 1}`); } const v = m[r][c]; det *= v; if (Math.abs(v - 1) > 1e-14) { m[r] = m[r].map((q) => z0(q / v)); log(`Divide row ${r + 1} by ${show(v)}`); }
    for (let i = 0; i < m.length; i++) { const k = m[i][c]; if (i === r || Math.abs(k) < 1e-13 * big) continue; m[i] = m[i].map((q, j) => (j === c ? 0 : z0(q - k * m[r][j]))); log(`Row ${i + 1} ${k > 0 ? '−' : '+'} ${Math.abs(k) === 1 ? '' : `${by(Math.abs(k))} × `}row ${r + 1}`); } pivots.push(c); r++;
  } return { m, steps, pivots, det: m.length === lead && pivots.length === lead ? det : 0 };
}
export const det = (a: M) => z0(reduce(a).det);
export const rank = (a: M) => reduce(a).pivots.length;
export function inverse(a: M): { m: M | null; steps: Row[] } { const n = a.length, r = reduce(a.map((q, i) => [...q, ...eye(n)[i]]), n); return { m: r.pivots.length === n ? r.m.map((q) => q.slice(n)) : null, steps: r.steps }; }
export function power(a: M, n: number): M | null { let b = a; if (n < 0) { const i = inverse(a).m; if (!i) return null; b = i; } let r = eye(a.length); for (let k = 0; k < Math.abs(n); k++) r = mul(r, b); return r; }
const pair = (v: unknown): [number, number] => (typeof v === 'number' ? [v, 0] : [z0((v as { re: number }).re), z0((v as { im: number }).im)]);
export function eigen(a: M): { v: [number, number]; vec: number[] | null }[] {
  const r = math.eigs(a) as unknown as { eigenvectors: { value: unknown; vector: { toArray?: () => unknown[] } | unknown[] }[]; values: unknown[] };
  return r.eigenvectors.map((e) => { const v = pair(e.value), q = (Array.isArray(e.vector) ? e.vector : e.vector.toArray!()).map(pair); if (Math.abs(v[1]) > 1e-10) return { v, vec: null }; const x = q.map((p) => p[0]), s = x.filter((c) => Math.abs(c) > 1e-9).sort((p, c) => Math.abs(p) - Math.abs(c))[0] ?? 1; return { v: [z0(Math.round(v[0] * 1e11) / 1e11), 0] as [number, number], vec: x.map((c) => z0(Math.round(c / s * 1e9) / 1e9)) }; });
}

export interface System { kind: 'one' | 'none' | 'many'; vars: string[]; x: number[]; start: M; steps: Row[]; text?: string[] }
/** 2x + 3y = 8 and friends. Anything that is not a straight-line equation is refused, not guessed. */
export function system(src: string[]): System {
  const eqs = src.map((s) => s.trim()).filter(Boolean).map((s) => { const p = normalizeExpression(s).split('='); if (p.length !== 2 || !p[0].trim() || !p[1].trim()) throw new Error(`Write "${s}" as an equation with one = sign`); return p.map((q) => parse(q)); }); if (!eqs.length) throw new Error('Write at least one equation');
  const known = new Set(['pi', 'e', 'sqrt']), vars = [...new Set(eqs.flat().flatMap((n) => n.filter((m) => m.type === 'SymbolNode').map((m) => (m as unknown as { name: string }).name)))].filter((v) => !known.has(v)).sort(); if (!vars.length) throw new Error('There is no unknown letter here'); if (vars.length > 6) throw new Error('Six unknowns at most');
  const rows = eqs.map(([l, r], k) => { const a = l.compile(), b = r.compile(), f = (x: number[]) => { const s = Object.fromEntries(vars.map((v, i) => [v, x[i]])), v = a.evaluate(s) - b.evaluate(s); if (typeof v !== 'number' || !Number.isFinite(v)) throw new Error(`I cannot read equation ${k + 1}`); return v; }, o = vars.map(() => 0); let c = 0; try { c = f(o); } catch { throw new Error(`Equation ${k + 1} is not a straight-line equation`); }
    const q = vars.map((_, i) => z0(f(vars.map((_, j) => +(i === j))) - c)), t = vars.map((_, i) => 1.37 * i - 2.71); if (Math.abs(f(t) - c - q.reduce((s, v, i) => s + v * t[i], 0)) > 1e-8) throw new Error(`Equation ${k + 1} is not a straight-line equation. Use One equation for powers.`); return [...q, z0(-c)]; });
  const n = vars.length, r = reduce(rows, n), clash = r.m.some((q) => q.slice(0, n).every((v) => Math.abs(v) < 1e-11) && Math.abs(q[n]) > 1e-9), base = { vars, start: rows, steps: r.steps }; if (clash) return { ...base, kind: 'none', x: [] }; if (r.pivots.length === n) return { ...base, kind: 'one', x: vars.map((_, i) => r.m[i][n]) };
  return { ...base, kind: 'many', x: [], text: r.pivots.map((p, i) => { let o = show(r.m[i][n]); vars.forEach((v, j) => { const k = -r.m[i][j]; if (j !== p && Math.abs(k) > 1e-11) o += ` ${k < 0 ? '-' : '+'} ${Math.abs(k) === 1 ? '' : `${show(Math.abs(k))}*`}${v}`; }); return `${vars[p]} = ${o.replace(/^0 \+ /, '').replace(/^0 - /, '-')}`; }) };
}

/** All roots of a polynomial, also the complex ones. Coefficients go from the highest power down. */
export function roots(c: number[]): [number, number][] {
  while (c.length && !c[0]) c = c.slice(1); const n = c.length - 1; if (n < 1) return []; const a = c.map((v) => v / c[0]), R = 1 + Math.max(...a.slice(1).map(Math.abs)); let z: [number, number][] = Array.from({ length: n }, (_, k) => [R * 0.6 * Math.cos(2 * Math.PI * k / n + 0.4), R * 0.6 * Math.sin(2 * Math.PI * k / n + 0.4)]);
  const at = ([x, y]: [number, number]): [number, number] => { let u = 1, v = 0; for (let i = 1; i <= n; i++) { const p = u * x - v * y + a[i]; v = u * y + v * x; u = p; } return [u, v]; };
  for (let it = 0; it < 600; it++) { let move = 0; z = z.map((w, i) => { let [p, q] = at(w); for (let j = 0; j < n; j++) { if (j === i) continue; const u = w[0] - z[j][0], v = w[1] - z[j][1], d = u * u + v * v || 1e-300; [p, q] = [(p * u + q * v) / d, (q * u - p * v) / d]; } move = Math.max(move, Math.hypot(p, q)); return [w[0] - p, w[1] - q]; }); if (move < 1e-15 * R) break; }
  /* a double root arrives as a tight little ring: use its middle */
  const used = new Set<number>(), out: [number, number][] = []; z.forEach((w, i) => { if (used.has(i)) return; const g = z.map((_, j) => j).filter((j) => !used.has(j) && Math.hypot(z[j][0] - w[0], z[j][1] - w[1]) < 1e-3 * (1 + Math.hypot(...w))), m: [number, number] = [g.reduce((s, j) => s + z[j][0], 0) / g.length, g.reduce((s, j) => s + z[j][1], 0) / g.length], ok = g.length > 1 && Math.hypot(...at(m)) < 1e-9 * R ** n; if (ok) { let d = a; for (let k = 1; k < g.length; k++) d = d.slice(0, -1).map((v, j) => v * (d.length - 1 - j)); const run = (q: number[]) => q.reduce(([u, v], c) => [u * m[0] - v * m[1] + c, v * m[0] + u * m[1]] as [number, number], [0, 0] as [number, number]); /* a root met k times is a plain root of the (k−1)th slope */ for (let k = 0; k < 6; k++) { const [p, q] = run(d), [u, v] = run(d.slice(0, -1).map((c, j) => c * (d.length - 1 - j))), w = u * u + v * v; if (!w) break; m[0] -= (p * u + q * v) / w; m[1] -= (q * u - p * v) / w; } } for (const j of ok ? g : [i]) { used.add(j); out.push(ok ? m.map((v) => { const r = Math.round(v * 1e6) / 1e6; return Math.abs(v - r) < 5e-8 ? r + 0 : v; }) as [number, number] : z[j]); } });
  const tidy = (v: number) => { const r = Math.round(v * 1e9) / 1e9; return Math.abs(v - r) < 1e-10 * Math.max(1, Math.abs(v)) ? r + 0 : v; }; return out.map(([x, y]) => [tidy(x), tidy(y)] as [number, number]).sort((p, q) => +(p[1] !== 0) - +(q[1] !== 0) || p[0] - q[0] || q[1] - p[1]);
}

export interface Span { from: number; to: number; a: boolean; b: boolean }
/** Where is an inequality true? Looks at the sign on every stretch between the places where it can change. */
export function inequality(src: string, L = 100): { spans: Span[]; all: boolean } {
  const s = normalizeExpression(src), k = s.match(/<=|>=|<|>/); if (!k) throw new Error('Use <, >, ≤ or ≥'); const [l, r] = [s.slice(0, k.index), s.slice(k.index! + k[0].length)]; if (!l.trim() || !r.trim()) throw new Error('Something is missing on one side'); if (/[<>]/.test(r)) throw new Error('One sign at a time, please'); const F = f1(`(${l})-(${r})`), up = k[0][0] === '>', eq = k[0].length > 1, on = (x: number) => { const v = F(x); return Math.abs(v) < 1e-12 ? eq : up ? v > 0 : v < 0; };
  const n = 8000, h = 2 * L / n, cut: number[] = [], snap = (x: number) => { const q = Math.round(x * 1e6) / 1e6; return Math.abs(q - x) < 2e-8 ? q : x; }; let p = on(-L + h * 0.31); for (let i = 1; i < n; i++) { const x = -L + (i + 0.31) * h, c = on(x); if (c !== p) { let a = x - h, b = x; for (let j = 0; j < 60; j++) { const m = (a + b) / 2; if (on(m) === p) a = m; else b = m; } cut.push(snap((a + b) / 2)); } p = c; }
  for (const x of zeros(F, -L, L, 8000)) if (!cut.some((c) => Math.abs(c - x) < 1e-6)) cut.push(x); cut.sort((a, b) => a - b); const e = [-Infinity, ...cut, Infinity], spans: Span[] = [];
  for (let i = 1; i < e.length; i++) { const a = e[i - 1], b = e[i], m = a === -Infinity ? (b === Infinity ? 0.123 : b - 0.5 * h - 1e-3) : b === Infinity ? a + 0.5 * h + 1e-3 : (a + b) / 2, q = spans[spans.length - 1]; if (on(m)) { if (q && q.to === a && on(a)) { q.to = b; q.b = Number.isFinite(b) && on(b); } else spans.push({ from: a, to: b, a: Number.isFinite(a) && on(a), b: Number.isFinite(b) && on(b) }); } else if (Number.isFinite(b) && on(b) && !(i + 1 < e.length && on(e[i + 1] === Infinity ? b + 0.5 * h : (b + e[i + 1]) / 2))) spans.push({ from: b, to: b, a: true, b: true }); }
  return { spans, all: spans.length === 1 && spans[0].from === -Infinity && spans[0].to === Infinity };
}
