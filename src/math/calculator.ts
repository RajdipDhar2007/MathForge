/** The keypad's arithmetic. math.js does the parsing; everything a student would trip over is handled here. */
import { create, all, type MathNode, type Complex } from 'mathjs';
import { integral } from './calculus';

export type AngleUnit = 'deg' | 'rad';
const math = create(all, {});
const parse = math.parse, evaluate = math.evaluate, bring = math.import.bind(math); /* keep the real ones before they are blocked below */
/* a calculator has no business defining units or importing functions */
const blocked = () => { throw new Error('That word is not a calculator function'); };
math.import({ import: blocked, createUnit: blocked, evaluate: blocked, parse: blocked, simplify: blocked, derivative: blocked, resolve: blocked, reviver: blocked, config: blocked, chain: blocked }, { override: true });

const clean = (v: number) => (Math.abs(v) < 1e-15 ? 0 : v);
/** sin 30° is exactly 0.5: work out right angles from the angle itself, not from a rounded π. */
function sinDeg(d: number) { const a = ((d % 360) + 360) % 360; if (a % 180 === 0) return 0; if (a === 90) return 1; if (a === 270) return -1; if (a === 30 || a === 150) return 0.5; if (a === 210 || a === 330) return -0.5; return Math.sin(a * Math.PI / 180); }
const cosDeg = (d: number) => sinDeg(d + 90);
function tanDeg(d: number) { const c = cosDeg(d); if (c === 0) throw new Error(`tan has no value at ${d}°`); const r = ((d % 180) + 180) % 180; return r === 45 ? 1 : r === 135 ? -1 : sinDeg(d) / c; }
function tanRad(x: number) { const k = x / Math.PI - 0.5; if (Math.abs(k - Math.round(k)) < 1e-13) throw new Error('tan has no value there'); return clean(Math.tan(x)); }
const need = (ok: boolean, why: string) => { if (!ok) throw new Error(why); };

type V = number | Complex;
type Scope = { get(k: string): unknown; keys(): Iterable<string> };
/** Σ, Π, slope and area read their formula themselves, so the letter inside it can move. */
const moving = (name: string, use: (f: (x: number) => number, rest: number[]) => number) => Object.assign((args: MathNode[], _m: unknown, sc: Scope) => {
  need(args.length >= 3 && args[1].type === 'SymbolNode', `${name} needs a formula, its letter and the numbers, like ${name === 'diff' ? 'diff(x^2, x, 3)' : `${name}(${name === 'int' ? 'x^2, x' : 'n^2, n'}, 1, 5)`}`);
  const own: Record<string, unknown> = {}; for (const k of sc.keys()) own[k] = sc.get(k); const c = args[0].compile(), letter = (args[1] as unknown as { name: string }).name, rest = args.slice(2).map((a) => { const v: unknown = a.compile().evaluate({ ...own }); need(typeof v === 'number', 'The limits must be numbers'); return v as number; });
  return use((x) => { own[letter] = x; try { const v: unknown = c.evaluate(own); return typeof v === 'number' ? v : NaN; } catch { return NaN; } }, rest);
}, { rawArgs: true });
const range = (a: number, b: number) => { need(b !== undefined && Number.isInteger(a) && Number.isInteger(b), 'Count from one whole number to another'); need(b - a <= 200000, 'That is too many terms'); };
export const slopeAt = (f: (x: number) => number, x: number) => { const h = 1e-3 * (1 + Math.abs(x)), d = (k: number) => (f(x + k) - f(x - k)) / (2 * k), a = d(h), b = d(h / 2), c = d(h / 4), e = (4 * b - a) / 3, g = (4 * c - b) / 3; return (16 * g - e) / 15; };
const MOVE = {
  sum: moving('sum', (f, [a, b]) => { range(a, b); let s = 0; for (let n = a; n <= b; n++) s += f(n); return s; }), prod: moving('prod', (f, [a, b]) => { range(a, b); let s = 1; for (let n = a; n <= b; n++) s *= f(n); return s; }),
  diff: moving('diff', (f, [x]) => { const v = slopeAt(f, x); return Math.abs(v - Math.round(v)) < 1e-9 ? Math.round(v) : +v.toPrecision(10); }), int: moving('int', (f, [a, b]) => { const r = integral(f, a, b); need(r.value !== null, r.error ?? ''); return r.value!; }),
};
bring(MOVE, { override: true });
const whole = (...v: number[]) => need(v.every((x) => Number.isInteger(x) && x >= 0), 'This needs whole numbers, 0 or more');
function scope(unit: AngleUnit, extra: Record<string, V>, cplx: boolean) {
  const deg = unit === 'deg', out = (x: number) => (deg ? x * 180 / Math.PI : x), m = math as unknown as Record<string, (...a: unknown[]) => V>, k = Math.PI / 180;
  const real: Record<string, (...a: number[]) => number> = {
    sin: (x) => (deg ? sinDeg(x) : clean(Math.sin(x))), cos: (x) => (deg ? cosDeg(x) : clean(Math.cos(x))), tan: (x) => (deg ? tanDeg(x) : tanRad(x)), sec: (x) => 1 / (deg ? cosDeg(x) : Math.cos(x)), csc: (x) => 1 / (deg ? sinDeg(x) : Math.sin(x)), cot: (x) => 1 / (deg ? tanDeg(x) : tanRad(x)),
    asin: (x) => { need(Math.abs(x) <= 1, 'asin only takes values from −1 to 1'); return out(Math.asin(x)); }, acos: (x) => { need(Math.abs(x) <= 1, 'acos only takes values from −1 to 1'); return out(Math.acos(x)); }, atan: (x) => out(Math.atan(x)), sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, asinh: Math.asinh, acosh: (x) => { need(x >= 1, 'acosh starts at 1'); return Math.acosh(x); }, atanh: (x) => { need(Math.abs(x) < 1, 'atanh only takes values between −1 and 1'); return Math.atanh(x); },
    log: (x, b) => { need(x > 0, 'A logarithm needs a number above 0'); return b === undefined ? Math.log10(x) : b === 2 ? Math.log2(x) : Math.log(x) / Math.log(b); }, ln: (x) => { need(x > 0, 'A logarithm needs a number above 0'); return Math.log(x); }, exp: Math.exp, sqrt: (x) => { need(x >= 0, 'No real square root of a negative number'); return Math.sqrt(x); }, cbrt: Math.cbrt, abs: Math.abs,
  };
  const back = new Set(['asin', 'acos', 'atan']), turn = new Set(['sin', 'cos', 'tan', 'sec', 'csc', 'cot']), both: Record<string, unknown> = {};
  for (const [n, f] of Object.entries(real)) both[n] = (...a: V[]) => {
    if (a.every((x) => typeof x === 'number')) { if (!cplx) return f(...a as number[]); try { return f(...a as number[]); } catch (e) { if (n === 'tan' || a[0] === 0) throw e; } }
    let z: V = a[0]; if (typeof z === 'number') z = math.complex(z, 0); if (n === 'cbrt') return math.pow(z, 1 / 3) as V; if (n === 'ln') return m.log(z); if (n === 'log') return a[1] === undefined ? math.divide(m.log(z), Math.LN10) as V : math.divide(m.log(z), m.log(a[1])) as V;
    if (deg && turn.has(n)) z = math.multiply(z, k) as V; const r = m[n](z); return deg && back.has(n) ? math.divide(r, k) as V : r;
  };
  return {
    pi: Math.PI, e: Math.E, tau: 2 * Math.PI, phi: (1 + Math.sqrt(5)) / 2, ...(cplx ? { i: math.complex(0, 1) } : {}), ...both,
    root: (x: number, n: number) => { need(n !== 0, 'A root needs a number other than 0'); need(x >= 0 || Math.abs(n % 2) === 1, 'No real even root of a negative number'); const r = x < 0 ? -Math.pow(-x, 1 / n) : Math.pow(x, 1 / n), q = Math.round(r); return Math.pow(q, n) === x ? q : r; },
    ncr: (n: number, r: number) => { whole(n, r); return r > n ? 0 : math.combinations(n, r); }, npr: (n: number, r: number) => { whole(n, r); return r > n ? 0 : math.permutations(n, r); }, gcd: (...a: number[]) => { need(a.length > 1 && a.every(Number.isInteger), 'gcd needs two or more whole numbers'); return math.gcd(...a as [number, number]); }, lcm: (...a: number[]) => { need(a.length > 1 && a.every(Number.isInteger), 'lcm needs two or more whole numbers'); return math.lcm(...a as [number, number]); },
    rand: () => Math.random(), randint: (a: number, b: number) => Math.floor(Math.random() * (b - a + 1)) + a, arg: (z: V) => out(typeof z === 'number' ? (z < 0 ? Math.PI : 0) : Math.atan2(z.im, z.re)), conj: (z: V) => math.conj(z as Complex), mod: (a: number, b: number) => { need(b !== 0, 'Cannot divide by zero'); return a - b * Math.floor(a / b); }, ...extra,
  };
}
export function tidy(s: string) { return s.replace(/×/g, '*').replace(/÷/g, '/').replace(/[−–]/g, '-').replace(/(\d+(?:\.\d+)?)°\s*(?:(\d+(?:\.\d+)?)['′]\s*)?(?:(\d+(?:\.\d+)?)["″]\s*)?/g, (_, d, m, c) => `((${+d + (+m || 0) / 60 + (+c || 0) / 3600})°)`).replace(/π/g, ' pi ').replace(/θ/g, 'theta').replace(/√\s*\(/g, 'sqrt(').replace(/√\s*([\d.]+)/g, 'sqrt($1)').replace(/∛\s*\(/g, 'cbrt(').replace(/²/g, '^2').replace(/³/g, '^3').replace(/\|([^|]+)\|/g, 'abs($1)').replace(/(\d),(?=\d{3}\b)/g, '$1').trim(); }
/** "200 + 10%" means 10% of 200, as on every shop calculator. After × or ÷ it means a plain hundredth. */
function percent(s: string) {
  for (let i; (i = s.indexOf('%')) >= 0 && /^\s*($|[+\-*/)%^])/.test(s.slice(i + 1));) {
    let a = i - 1; while (a >= 0 && s[a] === ' ') a--; if (s[a] === ')') { let d = 0; do { if (s[a] === ')') d++; if (s[a] === '(') d--; a--; } while (a >= 0 && d); while (a >= 0 && /[a-z]/i.test(s[a])) a--; } else while (a >= 0 && /[\d.a-z]/i.test(s[a])) a--;
    const part = s.slice(a + 1, i).trim(), before = s.slice(0, a + 1).trimEnd(), op = before.slice(-1); let base = ''; if (op === '+' || op === '-') { let d = 0, k = before.length - 2; for (; k >= 0; k--) { if (before[k] === ')') d++; if (before[k] === '(') { if (!d) break; d--; } } base = before.slice(k + 1, -1).trim(); }
    s = `${before}${base ? `((${base})*(${part})/100)` : `((${part})/100)`}${s.slice(i + 1)}`;
  } return s;
}
export interface Answer { value: number | null; error: string | null; formatted: string; z?: { re: number; im: number } }
export function evaluateExpression(src: string, unit: AngleUnit = 'rad', extra: Record<string, V> = {}, cplx = false): Answer {
  const none = (error: string | null): Answer => ({ value: null, error, formatted: '' }); if (!src.trim()) return none(null);
  try {
    let s = percent(tidy(src)).replace(/°/g, unit === 'deg' ? '' : '*pi/180'); const open = (s.match(/\(/g)?.length ?? 0) - (s.match(/\)/g)?.length ?? 0); if (open > 0 && /[\w).!]$/.test(s)) s += ')'.repeat(open); /* forgive brackets left open */
    const r: unknown = evaluate(s, scope(unit, extra, cplx)); if (r && typeof r === 'object' && 're' in r) { let { re, im } = r as Complex; const b = Math.hypot(re, im); if (Math.abs(re) < 1e-14 * b) re = 0; if (Math.abs(im) < 1e-14 * b) im = 0; if (!im) return { value: re, error: null, formatted: formatNumber(re) }; if (!cplx) return none('The answer is not a real number. Turn on complex numbers to see it.'); return { value: null, error: null, z: { re, im }, formatted: formatComplex(re, im) }; } if (typeof r === 'function') return none('That function needs a bracket and a number'); if (typeof r === 'boolean') return { value: +r, error: null, formatted: r ? 'true' : 'false' };
    if (typeof r !== 'number') return none('This does not give a single number'); if (Number.isNaN(r)) return none('Not defined'); if (!Number.isFinite(r)) return none(/\/\s*0(?![\d.])|\/\s*\(/.test(s) ? 'Cannot divide by zero' : 'Too large to show'); return { value: r, error: null, formatted: formatNumber(r) };
  } catch (e) { return none(friendly(e instanceof Error ? e.message : String(e))); }
}
function friendly(m: string) { if (/Undefined (symbol|function) i\b/.test(m)) return 'Turn on complex numbers to use i'; if (/Undefined (symbol|function) (\S+)/i.test(m)) return `I do not know "${m.match(/Undefined (?:symbol|function) (\S+)/i)![1]}"`; if (/Unexpected end|Value expected/i.test(m)) return 'Something is missing at the end'; if (/Parenthesis/i.test(m)) return 'Check the brackets'; if (/Unexpected|Syntax/i.test(m)) return 'I cannot read this yet'; return m.length < 70 ? m : 'I cannot read this yet'; }
/** Fifteen digits are all a computer number really has; show twelve and never fake more. */
export function formatNumber(v: number): string {
  if (Object.is(v, -0) || v === 0) return '0'; const a = Math.abs(v); if (a >= 1e15 || a < 1e-9) return v.toExponential(8).replace(/\.?0+e/, 'e').replace('e+', 'e');
  const [i, d] = String(+v.toPrecision(12)).split('.'); return i.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (d ? `.${d}` : '');
}
export const formatComplex = (re: number, im: number) => { const a = formatNumber(Math.abs(im)); return `${re ? formatNumber(re) + (im < 0 ? ' − ' : ' + ') : im < 0 ? '−' : ''}${a === '1' ? '' : a}i`; };
export { math, parse, type MathNode };
