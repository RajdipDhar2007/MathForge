import { parse, type MathNode } from 'mathjs';
import { normalizeExpression } from '../math/graph';
import { tidy } from '../math/calculator';

let katex: typeof import('katex').default | null = null, loading: Promise<void> | null = null;
export const ready = () => (loading ??= Promise.all([import('katex'), import('katex/dist/katex.min.css')]).then(([m]) => { katex = m.default; }).catch(() => { loading = null; }));
interface K { type: string; name?: string; value?: unknown; op?: string; fn?: { name?: string } | string; args?: MathNode[]; content?: MathNode; implicit?: boolean; conditionals?: string[]; params?: MathNode[] }
const GREEK = new Set(['pi', 'tau', 'phi', 'theta', 'alpha', 'beta', 'gamma', 'lambda', 'mu', 'sigma', 'omega', 'rho', 'delta']), NAMED = new Set(['sin', 'cos', 'tan', 'sec', 'csc', 'cot', 'sinh', 'cosh', 'tanh', 'ln', 'log', 'exp', 'min', 'max', 'gcd', 'arg']), REL: Record<string, string> = { smaller: '<', larger: '>', smallerEq: '\\le', largerEq: '\\ge', equal: '=' };
const number = (v: unknown) => { const s = String(v), m = s.match(/^(.*)e([+-]?)(\d+)$/); return m ? `${m[1]}\\times 10^{${m[2] === '-' ? '-' : ''}${m[3]}}` : s.replace(/^(\d{5,})(\.|$)/, (_, i: string, d: string) => i.replace(/\B(?=(\d{3})+$)/g, '\\,') + d); };
/** Printed maths from a parsed formula. p says how tightly the surroundings bind: 1 sum, 2 product, 3 sign, 4 power. */
function draw(node: MathNode, p = 0): string {
  const n = node as unknown as K, wrap = (s: string, own: number) => (own < p ? `\\left(${s}\\right)` : s);
  switch (n.type) {
    case 'ConstantNode': { const s = number(n.value); return s.includes('times') ? wrap(s, 2) : s; }
    case 'SymbolNode': if (n.name === 'PCT') return '\\%'; if (/^DMS\d/.test(n.name!)) return marks[+n.name!.slice(3)] ?? ''; return n.name === 'infinity' || n.name === 'Infinity' ? '\\infty' : GREEK.has(n.name!) ? `\\${n.name}` : n.name!.length === 1 ? n.name! : /^[a-z]\d+$/i.test(n.name!) ? `${n.name![0]}_{${n.name!.slice(1)}}` : `\\mathrm{${n.name!.replace(/_/g, '\\_')}}`;
    case 'ParenthesisNode': return draw(n.content!, p);
    case 'OperatorNode': { const [a, b] = n.args!; switch (n.op) {
      case '/': return wrap(`\\frac{${draw(a)}}{${draw(b)}}`, 3); case '^': { const k = a as unknown as K, f = k.type === 'FunctionNode' && NAMED.has(fname(k)) && k.args!.length === 1; return f ? wrap(`\\${op(fname(k))}^{${draw(b)}}\\left(${draw(k.args![0])}\\right)`, 4) : wrap(`${draw(a, 5)}^{${draw(b)}}`, 4); }
      case '*': { if ((b as unknown as K).name === 'PCT') return `${draw(a, 4)}\\%`; const k = a as unknown as K, l = draw(a, k.op === '-' && k.args?.length === 1 ? 1 : 2), r = draw(b, 2), digit = /^[\d]/.test(r); return wrap(`${l}${n.implicit && !digit ? '\\,' : digit || (/[\d}]$/.test(l) && !/^[a-zA-Z\\]/.test(r)) || !n.implicit && /\d$/.test(l) && /^\\frac/.test(r) ? '\\times ' : '\\,'}${r}`, l[0] === '-' ? 1 : 2); }
      case '!': return `${draw(a, 5)}!`; case '%': return b ? wrap(`${draw(a, 2)}\\bmod ${draw(b, 2)}`, 2) : `${draw(a, 5)}\\%`; case 'mod': return wrap(`${draw(a, 2)}\\bmod ${draw(b, 2)}`, 2);
      case '-': return n.args!.length === 1 ? wrap(`-${draw(a, 2)}`, 1) : wrap(`${draw(a, 1)}-${draw(b, 2)}`, 1); case '+': return n.args!.length === 1 ? draw(a, p) : wrap(`${draw(a, 1)}+${((r) => (r[0] === '-' ? `\\left(${r}\\right)` : r))(draw(b, 1))}`, 1); default: return wrap(`${draw(a, 1)}${n.op === '<=' ? '\\le ' : n.op === '>=' ? '\\ge ' : n.op === '==' ? '=' : n.op}${b ? draw(b, 1) : ''}`, 0); } }
    case 'FunctionNode': { const f = fname(n), a = n.args!, g = (i: number) => (a[i] ? draw(a[i]) : '\\square'); switch (f) {
      case 'sqrt': return `\\sqrt{${g(0)}}`; case 'cbrt': return `\\sqrt[3]{${g(0)}}`; case 'root': return `\\sqrt[${g(1)}]{${g(0)}}`; case 'abs': return `\\left|${g(0)}\\right|`; case 'exp': return `e^{${g(0)}}`; case 'floor': return `\\lfloor ${g(0)}\\rfloor`; case 'ceil': return `\\lceil ${g(0)}\\rceil`; case 'conj': return `\\overline{${g(0)}}`;
      case 'sum': case 'prod': return wrap(`\\${f}_{${g(1)}=${g(2)}}^{${g(3)}} ${a[0] ? draw(a[0], 2) : '\\square'}`, 2); case 'int': return wrap(`\\int_{${g(2)}}^{${g(3)}} ${g(0)}\\,d${g(1)}`, 2); case 'diff': return wrap(`\\left.\\frac{d}{d${g(1)}}${a[0] ? draw(a[0], 2) : '\\square'}\\right|_{${g(1)}=${g(2)}}`, 2); case 'ncr': return `\\binom{${g(0)}}{${g(1)}}`; case 'npr': return `{}^{${g(0)}}P_{${g(1)}}`;
      case 'asin': case 'acos': case 'atan': return `\\${f.slice(1)}^{-1}\\left(${g(0)}\\right)`; case 'asinh': case 'acosh': case 'atanh': return `\\${f.slice(1)}^{-1}\\left(${g(0)}\\right)`; case 'log': if (a[1]) return `\\log_{${g(1)}}\\left(${g(0)}\\right)`; }
      return `${NAMED.has(f) ? `\\${op(f)}` : f.length === 1 ? f : `\\operatorname{${f}}`}\\left(${a.map((x) => draw(x)).join(',\\,')}\\right)`; }
    case 'ConditionalNode': { const c = n as unknown as { condition: MathNode; trueExpr: MathNode; falseExpr: MathNode }; return `\\begin{cases}${draw(c.trueExpr)}&${draw(c.condition)}\\\\ ${draw(c.falseExpr)}&\\text{else}\\end{cases}`; }
    case 'RelationalNode': return n.params!.map((q, i) => draw(q, 1) + (n.conditionals![i] ? ` ${REL[n.conditionals![i]] ?? ''} ` : '')).join('');
    default: throw new Error('plain');
  }
}
const fname = (n: K) => (typeof n.fn === 'string' ? n.fn : n.fn?.name ?? ''), op = (f: string) => f;
export const print = (tex: string, display = false) => { try { return katex?.renderToString(tex, { throwOnError: true, displayMode: display }) ?? null; } catch { return null; } };
let marks: string[] = [];
export const toTex = (raw: string): string => {
  marks = []; const keep = raw.replace(/(\d+(?:\.\d+)?)°\s*(?:(\d+(?:\.\d+)?)['′]\s*)?(?:(\d+(?:\.\d+)?)["″])?/g, (_, d, m, c) => { marks.push(`${d}^{\\circ}${m ? `${m}'` : ''}${c ? `${c}''` : ''}`); return ` DMS${marks.length - 1} `; });
  const s = normalizeExpression(tidy(keep).replace(/%(?=\s*($|[+\-*/)^]))/g, '*PCT')), t = s.match(/^(?:\w+\s*=\s*)?\((.*)\)$/s); if (t) { const k = split(t[1]); if (k.length > 1) return `\\left(${k.map((q) => draw(parse(q))).join(',\\;')}\\right)`; }
  if (s.includes('?')) { const k = s.search(/(?<![<>=])=(?!=)/); return k > 0 && k < s.indexOf('?') ? `${draw(parse(s.slice(0, k)))}=${draw(parse(s.slice(k + 1)))}` : draw(parse(s)); }
  return s.split(/(<=|>=|=|<|>)/).map((q) => ({ '<=': '\\le ', '>=': '\\ge ', '=': '=', '<': '<', '>': '>' })[q] ?? (q.trim() ? draw(parse(q)) : '')).join('');
};
/** Set a typed formula like a printed one, or give null while it is unfinished. */
export function typeset(raw: string): string | null { if (!katex || !raw.trim()) return null; try { const open = (raw.match(/\(/g)?.length ?? 0) - (raw.match(/\)/g)?.length ?? 0); return print(toTex(raw + (open > 0 ? ')'.repeat(open) : ''))); } catch { return null; } }
function split(s: string) { const o = ['']; let d = 0; for (const c of s) { if (c === '(') d++; if (c === ')') { d--; if (d < 0) return [s]; } if (c === ',' && !d) o.push(''); else o[o.length - 1] += c; } return o; }
