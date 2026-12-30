/** Derivatives with their steps, checked antiderivatives, reliable areas, series and roots. Angles are always radians here: that is the only unit where d/dx sin x = cos x. */
import { derivative, parse, simplify, type MathNode } from 'mathjs';
import { compile, type Fn } from './compile';
import { normalizeExpression } from './graph';

export type F1 = (x: number) => number;
type Any = MathNode & { fn: { name?: string } & string; args: MathNode[]; op: string; name: string; value: number; content: MathNode };
const A = (n: MathNode) => n as unknown as Any;
export const f1 = (src: string, params: Record<string, number> = {}): F1 => { const c = compile(normalizeExpression(src)); if (c.used.some((u) => u !== 'x')) throw new Error('Use only the letter x here'); const f: Fn = c.make(params); return (x) => f(x); };

/* math.js calls the natural logarithm "log". The app follows school calculators: ln is natural, log is base 10. */
const toMath = (n: MathNode): MathNode => n.transform((m) => { if (m.type !== 'FunctionNode') return m; const k = A(m), name = k.fn.name ?? k.fn; if (name === 'ln') return parse(`log(${k.args[0]})`).transform((q) => q); if (name === 'log' && k.args.length === 1) return parse(`log(${k.args[0]}, 10)`); if (name === 'log10') return parse(`log(${k.args[0]}, 10)`); return m; });
const fromMath = (n: MathNode): MathNode => n.transform((m) => { if (m.type !== 'FunctionNode') return m; const k = A(m), name = k.fn.name ?? k.fn; if (name !== 'log') return m; if (k.args.length === 1) return parse(`ln(${k.args[0]})`); if (String(k.args[1]) === '10') return parse(`log(${k.args[0]})`); return m; });
/* replace innermost first, so nested logarithms are translated too */
function deep(n: MathNode, f: (n: MathNode) => MathNode): MathNode { const kids = n.map((c) => deep(c, f)); return f(kids); }
const into = (n: MathNode) => deep(n, (m) => (m.type === 'FunctionNode' ? toMath(m) : m)), back = (n: MathNode) => deep(n, (m) => (m.type === 'FunctionNode' ? fromMath(m) : m));
const text = (n: MathNode) => back(n).toString({ implicit: 'hide', parenthesis: 'auto' }).replace(/\s*\*\s*/g, '*');
function neat(n: MathNode): MathNode { let best = n; try { const s = simplify(n, {}, { exactFractions: false }); if (s.toString().length <= n.toString().length * 1.4) best = s; } catch { /* keep the longer form */ } return best; }

export interface Step { rule: string; from: string; to: string; note?: string }
export interface Derivative { result: string; f: F1; steps: Step[] }
export function differentiate(src: string, order = 1): Derivative {
  f1(src); let n = into(parse(normalizeExpression(src))); const steps: Step[] = []; for (let i = 0; i < order; i++) { if (i === 0) walk(n, steps); n = neat(derivative(n, 'x')); } const result = text(n); return { result, f: f1(result), steps };
}
const has = (n: MathNode) => n.filter((m) => m.type === 'SymbolNode' && A(m).name === 'x').length > 0;
const D = (n: MathNode) => text(neat(derivative(n, 'x')));
const strip = (n: MathNode): MathNode => (n.type === 'ParenthesisNode' ? strip(A(n).content) : n);
const TABLE: Record<string, string> = { sin: 'cos(u)', cos: '-sin(u)', tan: '1/cos(u)^2', exp: 'exp(u)', log: '1/u', sqrt: '1/(2*sqrt(u))', asin: '1/sqrt(1-u^2)', acos: '-1/sqrt(1-u^2)', atan: '1/(1+u^2)', sinh: 'cosh(u)', cosh: 'sinh(u)', tanh: '1/cosh(u)^2', abs: 'u/abs(u)' };
function walk(node: MathNode, out: Step[], depth = 0) {
  const n = strip(node), k = A(n); if (out.length > 11 || depth > 5) return; const add = (rule: string, note?: string) => out.push({ rule, from: text(n), to: D(n), note });
  if (!has(n)) { if (n.type !== 'ConstantNode') add('Constant', 'It does not change with x, so its slope is 0.'); return; } if (n.type === 'SymbolNode') return;
  if (n.type === 'OperatorNode') {
    const [a, b] = k.args; const op = k.op;
    if (k.args.length === 1) return walk(a, out, depth); if (op === '+' || op === '-') { add('Sum rule', 'Take the slope of each part on its own.'); for (const q of k.args) if (strip(q).type !== 'SymbolNode' && has(q)) walk(q, out, depth + 1); return; }
    if (op === '*') { if (!has(a) || !has(b)) { const v = has(a) ? a : b, w = strip(v); if (w.type === 'SymbolNode') return void add('Constant times x', 'A straight line: the slope is the number in front.'); add('Constant multiple', 'The number in front simply stays.'); return walk(v, out, depth + 1); } add('Product rule', `First times slope of second, plus second times slope of first: ${text(a)}·(${D(b)}) + ${text(b)}·(${D(a)})`); walk(a, out, depth + 1); return walk(b, out, depth + 1); }
    if (op === '/') { if (!has(b)) { add('Constant multiple', `Dividing by ${text(b)} is the same as multiplying by a fraction.`); return walk(a, out, depth + 1); } add('Quotient rule', `(slope of top · bottom − top · slope of bottom) ÷ bottom²: ((${D(a)})·(${text(b)}) − (${text(a)})·(${D(b)})) / (${text(b)})²`); walk(a, out, depth + 1); return walk(b, out, depth + 1); }
    if (op === '^') { if (!has(b)) { const inner = strip(a); if (inner.type === 'SymbolNode') return void add('Power rule', `Bring the ${text(b)} down in front and lower the power by one.`); add('Chain rule with a power', `Power rule on the outside, times the slope of the inside: ${D(inner)}`); return walk(inner, out, depth + 1); } if (!has(a)) { add('Exponential rule', `Growth in proportion to itself: multiply by ln(${text(a)})${strip(b).type === 'SymbolNode' ? '' : ` and by the slope of the power, ${D(b)}`}.`); return walk(b, out, depth + 1); } add('Power of x to x', 'Write it as exp(power · ln(base)), then use the chain rule.'); return; }
  }
  if (n.type === 'FunctionNode') { const name = String(k.fn.name ?? k.fn), u = strip(k.args[0]), shown = name === 'log' && k.args.length === 1 ? 'ln' : name; if (u.type === 'SymbolNode') return void add(`Slope of ${shown}`, k.args.length > 1 && name === 'log' ? 'Same as ln(x), divided by ln of the base.' : undefined); add('Chain rule', `Outside: slope of ${shown}(u)${TABLE[name] ? ` is ${TABLE[name]}` : ''}, with u = ${text(u)}. Then multiply by the slope of u, which is ${D(u)}.`); return walk(u, out, depth + 1); }
  add('Rule', undefined);
}

/* ------------------------------------------------------------ antiderivatives */
/** Straight-line part a·x + b of a node, or null. */
function linear(n: MathNode): [number, number] | null { try { const f = f1(text(n)), b = f(0), a = f(1) - b; for (const x of [-2.3, 0.7, 3.9]) if (Math.abs(f(x) - (a * x + b)) > 1e-9 * (1 + Math.abs(f(x)))) return null; return Number.isFinite(a) && a !== 0 ? [a, b] : null; } catch { return null; } }
const num = (v: number) => { for (let d = 1; d <= 720; d++) { const p = v * d; if (Math.abs(p - Math.round(p)) < 1e-10 * Math.max(1, Math.abs(p))) return d === 1 ? String(Math.round(p)) : `(${Math.round(p)}/${d})`; } return `(${+v.toPrecision(12)})`; };
const mul = (c: number, body: string) => (Math.abs(c - 1) < 1e-12 ? body : Math.abs(c + 1) < 1e-12 ? `-${body}` : `${num(c)}*${body}`);
function integrateNode(node: MathNode): string | null {
  const n = strip(node), k = A(n), s = text(n); if (!has(n)) { const v = f1(s)(0); return Number.isFinite(v) ? mul(v, 'x') : null; } if (n.type === 'SymbolNode') return 'x^2/2';
  if (n.type === 'OperatorNode') { const op = k.op, [a, b] = k.args;
    if (k.args.length === 1) { const i = integrateNode(a); return i && `-(${i})`; } if (op === '+' || op === '-') { const p = integrateNode(a), q = integrateNode(b); return p && q ? `${p} ${op} (${q})` : null; }
    if (op === '*') { if (!has(a) || !has(b)) { const [c, v] = has(a) ? [b, a] : [a, b], i = integrateNode(v); return i && `${text(c)}*(${i})`; } return parts(a, b) ?? parts(b, a); }
    if (op === '/') { if (!has(b)) { const i = integrateNode(a); return i && `(${i})/(${text(b)})`; } if (!has(a)) { const l = linear(b); if (l) return `(${text(a)})*${mul(1 / l[0], `ln(abs(${text(b)}))`)}`; const p = strip(b), q = A(p); if (p.type === 'OperatorNode' && q.op === '^' && !has(q.args[1])) { const i = power(q.args[0], -f1(text(q.args[1]))(0)); return i && `(${text(a)})*(${i})`; } const g = f1(text(b)), c = g(0), sq = g(1) - c; if (c > 0 && sq > 0 && [2, -3.1].every((x) => Math.abs(g(x) - c - sq * x * x) < 1e-9 * (1 + g(x)))) return `(${text(a)})*${mul(1 / Math.sqrt(c * sq), `atan(${num(Math.sqrt(sq / c))}*x)`)}`; } const db = f1(D(b)), top = f1(text(a)), r = top(1.37) / db(1.37); if (Number.isFinite(r) && [0.61, 2.3, -1.7].every((x) => Math.abs(top(x) - r * db(x)) < 1e-8 * (1 + Math.abs(top(x))))) return mul(r, `ln(abs(${text(b)}))`); return null; }
    if (op === '^') { if (!has(b)) { const p = f1(text(b))(0), l = linear(a); if (l) return power(a, p); const poly = polynomial(f1(s)); return poly ? polyInt(poly) : null; } if (!has(a)) { const l = linear(b), base = f1(text(a))(0); return l && base > 0 ? mul(1 / (l[0] * Math.log(base)), `${s}`) : null; } }
  }
  if (n.type === 'FunctionNode') { const name = String(k.fn.name ?? k.fn), l = linear(k.args[0]), u = text(k.args[0]); if (!l) return null; const c = 1 / l[0];
    switch (name) { case 'sin': return mul(-c, `cos(${u})`); case 'cos': return mul(c, `sin(${u})`); case 'exp': return mul(c, `exp(${u})`); case 'tan': return mul(-c, `ln(abs(cos(${u})))`); case 'sinh': return mul(c, `cosh(${u})`); case 'cosh': return mul(c, `sinh(${u})`); case 'sqrt': return mul(2 * c / 3, `(${u})^(3/2)`); case 'log': return k.args.length === 1 ? mul(c, `((${u})*ln(${u}) - (${u}))`) : mul(c / Math.log(f1(text(k.args[1]))(0)), `((${u})*ln(${u}) - (${u}))`); case 'atan': return mul(c, `((${u})*atan(${u}) - ln(1 + (${u})^2)/2)`); case 'abs': return mul(c / 2, `((${u})*abs(${u}))`); } }
  return null;
}
function power(a: MathNode, p: number): string | null { const l = linear(a), u = text(a); if (!l) return null; return p === -1 ? mul(1 / l[0], `ln(abs(${u}))`) : mul(1 / (l[0] * (p + 1)), `${u === 'x' ? 'x' : `(${u})`}^${num(p + 1)}`); }
/** By parts, for a polynomial times sin, cos or an exponential; or ln times a power. */
function parts(p: MathNode, g: MathNode): string | null {
  const w = strip(g), k = A(w), P = polynomial(f1(text(p))); if (!P) return null; const name = w.type === 'FunctionNode' ? String(k.fn.name ?? k.fn) : '';
  if (name === 'log' && k.args.length === 1 && strip(k.args[0]).type === 'SymbolNode') return P.map((c, i) => (c ? mul(c, `(x^${i + 1}*ln(x)/${i + 1} - x^${i + 1}/${(i + 1) ** 2})`) : '')).filter(Boolean).join(' + ');
  let cur: string | null = text(w), q = P, sign = 1; const out: string[] = []; if (!['sin', 'cos', 'exp'].includes(name) && !(w.type === 'OperatorNode' && k.op === '^' && !has(k.args[0]))) return polynomial(f1(text(w))) ? polyInt(polynomial(f1(`(${text(p)})*(${text(w)})`))!) : null;
  while (q.some((c) => c)) { cur = integrateNode(parse(normalizeExpression(cur))); if (!cur) return null; out.push(`${sign > 0 ? '' : '-'}(${polyText(q)})*(${cur})`); q = q.slice(1).map((c, i) => c * (i + 1)); sign = -sign; if (!q.length) break; } return out.join(' + ').replace(/\+ -/g, '- ');
}
const polyText = (c: number[]) => { let o = ''; for (let i = c.length - 1; i >= 0; i--) { const v = c[i]; if (!v) continue; const a = Math.abs(v), t = i === 0 ? num(a) : mul(a, i === 1 ? 'x' : `x^${i}`); o += o ? ` ${v < 0 ? '-' : '+'} ${t}` : v < 0 ? `-${t}` : t; } return o || '0'; };
const polyInt = (c: number[]) => polyText([0, ...c.map((v, i) => v / (i + 1))]);
export { polyText };
/** Coefficients c0, c1, … if the function is a polynomial of degree 8 or less. Checked away from the fitting points. */
export function polynomial(f: F1): number[] | null {
  const n = 9, xs = Array.from({ length: n }, (_, i) => (i - 4) * 0.75), dd = xs.map(f); if (!dd.every(Number.isFinite)) return null; for (let j = 1; j < n; j++) for (let i = n - 1; i >= j; i--) dd[i] = (dd[i] - dd[i - 1]) / (xs[i] - xs[i - j]);
  let c = [0]; for (let i = n - 1; i >= 0; i--) { const e = new Array(c.length + 1).fill(0); c.forEach((v, k) => { e[k + 1] += v; e[k] -= v * xs[i]; }); e[0] += dd[i]; c = e; } const big = Math.max(...c.map(Math.abs), 1e-12); c = c.map((v) => { const r = Math.round(v * 5040) / 5040; return Math.abs(v - r) < 1e-7 * Math.max(1, big) ? +r.toPrecision(14) : v; }); while (c.length > 1 && Math.abs(c[c.length - 1]) < 1e-8 * big) c.pop();
  const at = (x: number) => c.reduceRight((s, v) => s * x + v, 0); for (const x of [-7.13, -2.71, 0.33, 4.9, 9.1]) if (!(Math.abs(f(x) - at(x)) < 1e-6 * (1 + Math.abs(f(x))))) return null; return c.length <= 9 ? c : null;
}
/** A formula whose slope is f. It is differentiated again and compared before it is ever shown, so a wrong one cannot appear. */
export function antiderivative(src: string): string | null {
  try {
    const f = f1(src), p = polynomial(f), raw = p ? polyInt(p) : integrateNode(into(parse(normalizeExpression(src)))); if (!raw) return null; const n = into(parse(normalizeExpression(raw))), nice = text(neat(n)), F = f1(nice); let seen = 0;
    for (const x of [-3.3, -1.21, -0.47, 0.29, 0.83, 1.71, 2.6, 4.4]) { const y = f(x), h = 1e-4 * (1 + Math.abs(x)), d = (8 * (F(x + h) - F(x - h)) - (F(x + 2 * h) - F(x - 2 * h))) / (12 * h); if (!Number.isFinite(y) || !Number.isFinite(d)) continue; seen++; if (Math.abs(d - y) > 1e-5 * (1 + Math.abs(y))) return null; } return seen >= 2 ? nice : null;
  } catch { return null; }
}

/* ------------------------------------------------------------ areas */
const GX = [0.9914553711208126, 0.9491079123427585, 0.8648644233597691, 0.7415311855993945, 0.5860872354676911, 0.4058451513773972, 0.2077849550078985, 0], WK = [0.0229353220105292, 0.0630920926299786, 0.1047900103222502, 0.1406532597159259, 0.1690047266392679, 0.1903505780647854, 0.2044329400752989, 0.2094821410847278], WG = [0, 0.1294849661688697, 0, 0.2797053914892767, 0, 0.3818300505051189, 0, 0.4179591836734694];
function gk(f: F1, a: number, b: number): [number, number] { const c = (a + b) / 2, h = (b - a) / 2; let k = 0, g = 0; for (let i = 0; i < 8; i++) { const v = i === 7 ? f(c) : f(c - h * GX[i]) + f(c + h * GX[i]); k += WK[i] * v; g += WG[i] * v; } return [k * h, Math.abs(k - g) * Math.abs(h)]; }
export interface Area { value: number | null; error?: string }
/** Adaptive Gauss-Kronrod, cut at jumps. Says so when an area is infinite or the function has a gap, instead of inventing a number. */
export function integral(f: F1, a: number, b: number): Area {
  if (![a, b].every(Number.isFinite)) return { value: null, error: 'Give two numbers for the ends' }; if (a === b) return { value: 0 }; const sg = a < b ? 1 : -1, lo = Math.min(a, b), hi = Math.max(a, b), n = 400, cuts = [lo]; let bad = 0;
  for (let i = 0; i <= n; i++) if (Number.isNaN(f(lo + (hi - lo) * (i + 0.137) / (n + 1)))) bad++; if (bad > 1) return { value: null, error: 'The function has no value on part of this stretch' };
  for (const j of breaks(f, lo, hi)) if (j > lo && j < hi) cuts.push(j); cuts.push(hi);
  /* always split the piece with the largest error, until all errors together no longer matter */
  const P: [number, number, number, number][] = [], put = (p: number, q: number) => { const [v, e] = gk(f, p, q); P.push([p, q, v, Number.isFinite(v) ? e : Infinity]); }; for (let i = 1; i < cuts.length; i++) for (let k = 0; k < 4; k++) put(cuts[i - 1] + (cuts[i] - cuts[i - 1]) * k / 4, cuts[i - 1] + (cuts[i] - cuts[i - 1]) * (k + 1) / 4);
  let sum = 0, worst = 0; for (let n = 0; n < 1400; n++) { sum = worst = 0; let m = 0; for (let i = 0; i < P.length; i++) { sum += P[i][2]; worst += P[i][3]; if (P[i][3] > P[m][3]) m = i; } if (worst <= 1e-10 * (1 + Math.abs(sum))) break; const [p, q] = P[m]; if (q - p < 1e-14 * (1 + Math.abs(p))) break; P.splice(m, 1); put(p, (p + q) / 2); put((p + q) / 2, q); }
  /* near a pole of order 1 or more the slices never settle: compare what lies closer and closer to every suspicious end */
  for (const c of cuts) for (const s of [-1, 1]) { const w = (hi - lo) * 1e-3; if (c + s * w * 0.5 < lo || c + s * w * 0.5 > hi) continue; const ring = (k: number) => Math.abs(gk(f, c + s * w * 10 ** -k, c + s * w * 10 ** -(k + 1))[0]), r1 = ring(3), r2 = ring(6); if (r2 > 1e-9 && r2 > r1 * 0.9) return { value: null, error: 'The area is infinite here: the curve shoots off without limit' }; }
  if (!Number.isFinite(sum) || worst > 1e-4 * (1 + Math.abs(sum))) return { value: null, error: 'This area does not settle on one number' }; return { value: Math.abs(sum) < 1e-13 ? 0 : sum * sg };
}
/** Places where the curve jumps or shoots away. */
export function breaks(f: F1, a: number, b: number, n = 1200): number[] {
  const out: number[] = [], h = (b - a) / n; let p = f(a + h * 0.01), slope = 0; for (let i = 1; i <= n; i++) { const x = i === n ? b - h * 0.01 : a + i * h, y = f(x), d = Math.abs(y - p); if (!(d <= 6 * slope + h * 40) || !Number.isFinite(y)) { let l = x - h, r = x, fl = f(l), fr = f(r); for (let k = 0; k < 48; k++) { const m = (l + r) / 2, fm = f(m); if (!Number.isFinite(fm)) { l = r = m; break; } if (Math.abs(fm - fl) > Math.abs(fr - fm)) { r = m; fr = fm; } else { l = m; fl = fm; } } const m = (l + r) / 2; if (!Number.isFinite(fr - fl) || Math.abs(fr - fl) > Math.max(1e-6, d * 0.25)) { const near = Math.round(m * 1e6) / 1e6; out.push(Math.abs(near - m) < 1e-7 ? near : m); } } slope = Number.isFinite(d) ? Math.max(d, slope * 0.6) : slope; p = y; } return [...new Set(out)];
}
export type Rule = 'left' | 'right' | 'mid' | 'trap';
export function riemann(f: F1, a: number, b: number, n: number, rule: Rule) { const h = (b - a) / n, bars: { x: number; w: number; l: number; r: number }[] = []; let sum = 0; for (let i = 0; i < n; i++) { const x = a + i * h, v = (q: number) => { const y = f(q); return Number.isFinite(y) ? y : 0; }, l = rule === 'left' ? v(x) : rule === 'right' ? v(x + h) : rule === 'mid' ? v(x + h / 2) : v(x), r = rule === 'trap' ? v(x + h) : l; bars.push({ x, w: h, l, r }); sum += (l + r) / 2 * h; } return { bars, sum }; }

/* ------------------------------------------------------------ series: arithmetic on whole Taylor expansions, so every coefficient is exact to rounding */
type J = number[];
const jmul = (a: J, b: J): J => a.map((_, n) => { let s = 0; for (let k = 0; k <= n; k++) s += a[k] * b[n - k]; return s; });
const jdiv = (a: J, b: J): J => { const q: J = []; for (let n = 0; n < a.length; n++) { let s = a[n]; for (let k = 0; k < n; k++) s -= q[k] * b[n - k]; q.push(s / b[0]); } return q; };
const jint = (a: J, c: number): J => a.map((_, n) => (n ? a[n - 1] / n : c)), jder = (a: J): J => a.map((_, n) => (n + 1 < a.length ? (n + 1) * a[n + 1] : 0));
const jexp = (a: J): J => { const e = [Math.exp(a[0])]; for (let n = 1; n < a.length; n++) { let s = 0; for (let k = 1; k <= n; k++) s += k * a[k] * e[n - k]; e.push(s / n); } return e; };
const jlog = (a: J): J => { const r = jdiv(jder(a), a); return jint(r, Math.log(a[0])); };
const jsc = (a: J, h = 1): [J, J] => { const s = [h > 0 ? Math.sin(a[0]) : Math.sinh(a[0])], c = [h > 0 ? Math.cos(a[0]) : Math.cosh(a[0])]; for (let n = 1; n < a.length; n++) { let p = 0, q = 0; for (let k = 1; k <= n; k++) { p += k * a[k] * c[n - k]; q += k * a[k] * s[n - k]; } s.push(p / n); c.push(-h * q / n); } return [s, c]; };
const jpow = (a: J, p: number): J => { if (Number.isInteger(p) && p >= 0) { let r: J = a.map((_, i) => (i ? 0 : 1)); for (let i = 0; i < p; i++) r = jmul(r, a); return r; } if (!a[0] || (a[0] < 0 && !Number.isInteger(p))) throw new Error('No series here'); const r = [Math.pow(a[0], p)]; for (let n = 1; n < a.length; n++) { let s = 0; for (let k = 1; k <= n; k++) s += (p * k - n + k) * a[k] * r[n - k]; r.push(s / (n * a[0])); } return r; };
export function taylor(src: string, at: number, order: number): number[] {
  const N = order + 1, C = (v: number): J => Array.from({ length: N }, (_, i) => (i ? 0 : v)), X: J = Array.from({ length: N }, (_, i) => (i === 0 ? at : i === 1 ? 1 : 0));
  const go = (node: MathNode): J => { const n = strip(node), k = A(n); if (!has(n)) return C(f1(text(n))(0)); if (n.type === 'SymbolNode') return [...X];
    if (n.type === 'OperatorNode') { const a = go(k.args[0]); if (k.args.length === 1) return k.op === '-' ? a.map((v) => -v) : a; const e = k.args[1]; if (k.op === '^' && !has(e)) return jpow(a, f1(text(e))(0)); const b = go(e); if (k.op === '+') return a.map((v, i) => v + b[i]); if (k.op === '-') return a.map((v, i) => v - b[i]); if (k.op === '*') return jmul(a, b); if (k.op === '/') { if (!b[0]) throw new Error('No series here'); return jdiv(a, b); } if (k.op === '^') return jexp(jmul(b, jlog(a))); }
    if (n.type === 'FunctionNode') { const a = go(k.args[0]), one = C(1), sq = () => jmul(a, a); switch (String(k.fn.name ?? k.fn)) { case 'sin': return jsc(a)[0]; case 'cos': return jsc(a)[1]; case 'tan': { const [s, c] = jsc(a); return jdiv(s, c); } case 'sinh': return jsc(a, -1)[0]; case 'cosh': return jsc(a, -1)[1]; case 'tanh': { const [s, c] = jsc(a, -1); return jdiv(s, c); } case 'exp': return jexp(a); case 'log': { if (a[0] <= 0) throw new Error('No series here'); const l = jlog(a); return k.args[1] ? l.map((v) => v / Math.log(f1(text(k.args[1]))(0))) : l; } case 'sqrt': return jpow(a, 0.5); case 'cbrt': return a[0] < 0 ? jpow(a.map((v) => -v), 1 / 3).map((v) => -v) : jpow(a, 1 / 3); case 'atan': return jint(jmul(jder(a), jdiv(one, sq().map((v, i) => one[i] + v))), Math.atan(a[0])); case 'asin': return jint(jdiv(jder(a), jpow(sq().map((v, i) => one[i] - v), 0.5)), Math.asin(a[0])); case 'abs': if (a[0]) return a[0] > 0 ? a : a.map((v) => -v); } } throw new Error('No series for this one'); };
  const c = go(into(parse(normalizeExpression(src)))); if (!c.every(Number.isFinite)) throw new Error('No series here'); return c.map((v) => (Math.abs(v) < 1e-14 ? 0 : v));
}

/* ------------------------------------------------------------ special points and equations */
const bis = (f: F1, a: number, b: number) => { let fa = f(a); for (let i = 0; i < 90; i++) { const m = (a + b) / 2, fm = f(m); if (fm === 0) return m; if (fa < 0 === fm < 0) { a = m; fa = fm; } else b = m; } return (a + b) / 2; };
const snap = (x: number) => { const r = Math.round(x * 1e6) / 1e6; return Math.abs(r - x) < 1e-8 ? r : x; };
export function zeros(f: F1, a: number, b: number, n = 1600): number[] {
  const out: number[] = [], h = (b - a) / n, add = (x: number) => { x = snap(x); if (!out.some((o) => Math.abs(o - x) < h * 0.4)) out.push(x); }; let p = f(a - h * 0.37), q = f(a + h * 0.63), run = 0;
  for (let i = 1; i <= n; i++) { const x = a - h * 0.37 + i * h; q = f(x); if (q === 0) { run++; if (run === 1) add(x); } else run = 0; if (run > 3) return []; if (Number.isFinite(p) && Number.isFinite(q) && p * q < 0) { const r = bis(f, x - h, x); if (Math.abs(f(r)) < 1e-6 * (1 + Math.min(Math.abs(p), Math.abs(q)) * 1e3) && Math.abs(f(r)) <= Math.max(Math.abs(p), Math.abs(q))) add(r); } p = q; }
  for (const e of turning(f, a, b, n)) if (Math.abs(e.y) < 1e-9) add(e.x); return out.sort((x, y) => x - y);
}
export interface Turn { x: number; y: number; kind: 'top' | 'bottom' }
export function turning(f: F1, a: number, b: number, n = 1600): Turn[] {
  const h = (b - a) / n, out: Turn[] = []; let p = f(a - h * 0.37), q = f(a + h * 0.63); for (let i = 2; i <= n + 1; i++) { const x = a - h * 0.37 + i * h, r = f(x); if ([p, q, r].every(Number.isFinite) && (q - p) * (r - q) < 0) { let l = x - 2 * h, u = x; const top = q > p, g = (z: number) => (top ? f(z) : -f(z)); for (let k = 0; k < 90; k++) { const m1 = l + (u - l) / 3, m2 = u - (u - l) / 3; if (g(m1) < g(m2)) l = m1; else u = m2; } let c = (l + u) / 2; const d = 1e-4 * (1 + Math.abs(c)), dd = f(c + d) - 2 * f(c) + f(c - d), c2 = dd ? c - (f(c + d) - f(c - d)) / 2 * d / dd : c; if (Math.abs(c2 - c) < d) c = c2; const y = f(c), rs = Math.round(c * 1e5) / 1e5; if (Math.abs(rs - c) < 2e-6) c = rs; if (Number.isFinite(y) && Math.abs(y - q) <= Math.abs(q - p) + Math.abs(r - q)) out.push({ x: c, y: Math.abs(f(c)) < 1e-12 ? 0 : f(c), kind: top ? 'top' : 'bottom' }); } p = q; q = r; } return out;
}
export interface Solution { roots: { x: number; text?: string }[]; steps: string[]; every?: boolean; note?: string }
/** Solves left = right. Lines and quadratics are worked out by hand, step by step; the rest are found by halving. */
export function solve(src: string, a = -50, b = 50): Solution {
  const s = normalizeExpression(src), at = s.indexOf('='), L = at < 0 ? s : s.slice(0, at), R = at < 0 ? '0' : s.slice(at + 1); if (!L.trim() || !R.trim()) throw new Error('Write an equation, like x^2 = 5'); const l = f1(L), r = f1(R), f = (x: number) => l(x) - r(x), p = polynomial(f), steps: string[] = [];
  if (p && p.length <= 3) {
    const [c, m = 0, q = 0] = p; if (!q && !m) return c === 0 ? { roots: [], steps: ['Both sides are always equal.'], every: true } : { roots: [], steps: [`Everything with x cancels and ${num(c)} = 0 is left. That is never true.`] };
    steps.push(`${polyText(p)} = 0`); if (!q) { const x = -c / m; if (c) steps.push(`${mul(m, 'x')} = ${num(-c)}`); if (m !== 1) steps.push(`x = ${num(-c)} / ${num(m)}`); return { roots: [{ x, text: num(x) }], steps: [...steps, `x = ${num(x)}`] }; }
    const d = m * m - 4 * q * c; steps.push(`a = ${num(q)}, b = ${num(m)}, c = ${num(c)}`, `D = b^2 - 4*a*c = ${num(d)}`); if (d < -1e-12) return { roots: [], steps: [...steps, 'D is negative: the curve never reaches zero, so there is no real answer.'] };
    if (Math.abs(d) < 1e-12) { const x = -m / (2 * q); return { roots: [{ x, text: num(x) }], steps: [...steps, 'D is 0: the curve just touches zero once.', `x = -b / (2*a) = ${num(x)}`] }; } const w = Math.sqrt(d), perfect = Math.abs(num(w).length) < 9, xs = [(-m - w) / (2 * q), (-m + w) / (2 * q)].sort((u, v) => u - v); steps.push(`x = (${num(-m)} ± sqrt(${num(d)})) / ${num(2 * q)}`); return { roots: xs.map((x) => ({ x, text: perfect ? num(x) : undefined })), steps };
  }
  const z = zeros(f, a, b, 6000); return { roots: z.map((x) => ({ x })), steps: ['Put everything on one side and call it f(x).', 'Look for places where f changes sign, then halve each gap until 15 digits agree.'], note: `Searched from ${a} to ${b}.` };
}
/** Approaches a point from both sides. */
export function limit(f: F1, at: number): { left: number | null; right: number | null; both: number | null } {
  const side = (s: number) => { const v = [3, 4, 5, 6].map((k) => f(at + s * 10 ** -k)); if (!v.every(Number.isFinite)) return null; if (Math.abs(v[3]) > 1e4 && Math.abs(v[3]) > 2 * Math.abs(v[2])) return Math.sign(v[3]) * Infinity; const r = (10 * v[2] - v[1]) / 9; if (Math.abs(v[2] - v[1]) > 1e-2 * (1 + Math.abs(v[2]))) return null; const t = Math.round(r * 1e6) / 1e6; return Math.abs(t - r) < 2e-6 ? t : r; }; const left = side(-1), right = side(1); return { left, right, both: left !== null && right !== null && (left === right || Math.abs(left - right) < 1e-5 * (1 + Math.abs(left))) ? right : null };
}

/* ------------------------------------------------------------ solids of revolution */
export function revolve(f: F1, a: number, b: number, bore = 0) { const r = (x: number) => { const y = Math.abs(f(x)); return Number.isFinite(y) ? y : 0; }, V = integral((x) => Math.PI * Math.max(0, r(x) ** 2 - bore ** 2), a, b).value ?? NaN; const n = 4000, h = (b - a) / n; let S = 0; for (let i = 0; i < n; i++) { const p = r(a + i * h), q = r(a + (i + 1) * h); S += Math.PI * (p + q) * Math.hypot(h, q - p); } const inner = bore > 0 ? 2 * Math.PI * bore * (b - a) : 0, ends = Math.PI * (Math.max(0, r(a) ** 2 - bore ** 2) + Math.max(0, r(b) ** 2 - bore ** 2)); return { volume: V, side: S, surface: S + inner + ends }; }
