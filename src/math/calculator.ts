/** The keypad's arithmetic. math.js does the parsing; everything a student would trip over is handled here. */
import { create, all, type MathNode } from 'mathjs';

export type AngleUnit = 'deg' | 'rad';
const math = create(all, {});
const parse = math.parse, evaluate = math.evaluate; /* keep the real ones before they are blocked below */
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

function scope(unit: AngleUnit, extra: Record<string, number>) {
  const deg = unit === 'deg', out = (x: number) => (deg ? x * 180 / Math.PI : x);
  return {
    pi: Math.PI, e: Math.E, tau: 2 * Math.PI, phi: (1 + Math.sqrt(5)) / 2,
    sin: (x: number) => (deg ? sinDeg(x) : clean(Math.sin(x))), cos: (x: number) => (deg ? cosDeg(x) : clean(Math.cos(x))), tan: (x: number) => (deg ? tanDeg(x) : tanRad(x)),
    asin: (x: number) => { need(Math.abs(x) <= 1, 'asin only takes values from −1 to 1'); return out(Math.asin(x)); }, acos: (x: number) => { need(Math.abs(x) <= 1, 'acos only takes values from −1 to 1'); return out(Math.acos(x)); }, atan: (x: number) => out(Math.atan(x)),
    log: (x: number, b?: number) => { need(x > 0, 'A logarithm needs a number above 0'); return b === undefined ? Math.log10(x) : Math.log(x) / Math.log(b); }, ln: (x: number) => { need(x > 0, 'A logarithm needs a number above 0'); return Math.log(x); },
    sqrt: (x: number) => { need(x >= 0, 'No real square root of a negative number'); return Math.sqrt(x); }, cbrt: Math.cbrt, abs: Math.abs, exp: Math.exp,
    root: (x: number, n: number) => { need(x >= 0 || Math.abs(n % 2) === 1, 'No real even root of a negative number'); return x < 0 ? -Math.pow(-x, 1 / n) : Math.pow(x, 1 / n); },
    ncr: (n: number, r: number) => math.combinations(n, r), npr: (n: number, r: number) => math.permutations(n, r), ...extra,
  };
}
export function tidy(s: string) { return s.replace(/×/g, '*').replace(/÷/g, '/').replace(/[−–]/g, '-').replace(/π/g, ' pi ').replace(/√\s*\(/g, 'sqrt(').replace(/√\s*([\d.]+)/g, 'sqrt($1)').replace(/∛\s*\(/g, 'cbrt(').replace(/²/g, '^2').replace(/³/g, '^3').replace(/\|([^|]+)\|/g, 'abs($1)').replace(/(\d),(?=\d{3}\b)/g, '$1').trim(); }
/** "200 + 10%" means 10% of 200, as on every shop calculator. After × or ÷ it means a plain hundredth. */
function percent(s: string) {
  for (let i; (i = s.indexOf('%')) >= 0 && /^\s*($|[+\-*/)%^])/.test(s.slice(i + 1));) {
    let a = i - 1; while (a >= 0 && s[a] === ' ') a--; if (s[a] === ')') { let d = 0; do { if (s[a] === ')') d++; if (s[a] === '(') d--; a--; } while (a >= 0 && d); while (a >= 0 && /[a-z]/i.test(s[a])) a--; } else while (a >= 0 && /[\d.a-z]/i.test(s[a])) a--;
    const part = s.slice(a + 1, i).trim(), before = s.slice(0, a + 1).trimEnd(), op = before.slice(-1); let base = ''; if (op === '+' || op === '-') { let d = 0, k = before.length - 2; for (; k >= 0; k--) { if (before[k] === ')') d++; if (before[k] === '(') { if (!d) break; d--; } } base = before.slice(k + 1, -1).trim(); }
    s = `${before}${base ? `((${base})*(${part})/100)` : `((${part})/100)`}${s.slice(i + 1)}`;
  } return s;
}
export interface Answer { value: number | null; error: string | null; formatted: string }
export function evaluateExpression(src: string, unit: AngleUnit = 'rad', extra: Record<string, number> = {}): Answer {
  const none = (error: string | null): Answer => ({ value: null, error, formatted: '' }); if (!src.trim()) return none(null);
  try {
    let s = percent(tidy(src)); const open = (s.match(/\(/g)?.length ?? 0) - (s.match(/\)/g)?.length ?? 0); if (open > 0 && /[\w).!]$/.test(s)) s += ')'.repeat(open); /* forgive brackets left open */
    const r: unknown = evaluate(s, scope(unit, extra)); if (r && typeof r === 'object' && 're' in r) return none('The answer is not a real number'); if (typeof r === 'function') return none('That function needs a bracket and a number'); if (typeof r === 'boolean') return { value: +r, error: null, formatted: r ? 'true' : 'false' };
    if (typeof r !== 'number') return none('This does not give a single number'); if (Number.isNaN(r)) return none('Not defined'); if (!Number.isFinite(r)) return none(/\/\s*0(?![\d.])|\/\s*\(/.test(s) ? 'Cannot divide by zero' : 'Too large to show'); return { value: r, error: null, formatted: formatNumber(r) };
  } catch (e) { return none(friendly(e instanceof Error ? e.message : String(e))); }
}
function friendly(m: string) { if (/Undefined (symbol|function) (\S+)/i.test(m)) return `I do not know "${m.match(/Undefined (?:symbol|function) (\S+)/i)![1]}"`; if (/Unexpected end|Value expected/i.test(m)) return 'Something is missing at the end'; if (/Parenthesis/i.test(m)) return 'Check the brackets'; if (/Unexpected|Syntax/i.test(m)) return 'I cannot read this yet'; return m.length < 70 ? m : 'I cannot read this yet'; }
/** Fifteen digits are all a computer number really has; show twelve and never fake more. */
export function formatNumber(v: number): string {
  if (Object.is(v, -0) || v === 0) return '0'; const a = Math.abs(v); if (a >= 1e15 || a < 1e-9) return v.toExponential(8).replace(/\.?0+e/, 'e').replace('e+', 'e');
  const [i, d] = String(+v.toPrecision(12)).split('.'); return i.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (d ? `.${d}` : '');
}
export { math, parse, type MathNode };
