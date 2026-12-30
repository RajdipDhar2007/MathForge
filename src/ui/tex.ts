import { parse, type MathNode } from 'mathjs';
import { normalizeExpression } from '../math/graph';

let katex: typeof import('katex').default | null = null; let loading: Promise<void> | null = null;
export const ready = () => (loading ??= Promise.all([import('katex'), import('katex/dist/katex.min.css')]).then(([m]) => { katex = m.default; }).catch(() => { loading = null; }));
/** 0.041666… is really 1/24. Show the fraction, or else six digits. */
const tidyNumbers = (n: MathNode): MathNode => n.transform((m) => { const v = (m as unknown as { value?: unknown }).value; if (m.type !== 'ConstantNode' || typeof v !== 'number' || String(v).replace(/e.*$/, '').replace(/[-.]|^0\.?0*/g, '').length <= 6) return m; for (let d = 2; d <= 5040; d++) if (Math.abs(v * d - Math.round(v * d)) < 1e-9 * Math.max(1, Math.abs(v * d)) && Math.round(v * d)) return parse(`${Math.round(v * d)}/${d}`); return parse(String(+v.toPrecision(6))); });
const side = (s: string) => tidyNumbers(parse(s)).toTex({ parenthesis: 'auto', implicit: 'hide' }).replace(/(\d)\s*\\cdot\s*(?=\d)/g, '$1\\times ').replace(/\\cdot\s*/g, '\\,').replace(/\\mathrm\{(\w)\}/g, '$1').replace(/~/g, '\\,').replace(/\\left\|/g, '|').replace(/\\right\|/g, '|');
/** Set a typed formula like a printed one. Falls back to the plain text while it is unfinished. */
export function typeset(raw: string): string | null {
  if (!katex) return null;
  try {
    const s = normalizeExpression(raw), t = s.match(/^(?:\w+\s*=\s*)?\((.*)\)$/s); let tex: string;
    if (t && splits(t[1]).length > 1) tex = `\\left(${splits(t[1]).map(side).join(',\\; ')}\\right)`;
    else if (s.includes('?')) { const k = s.search(/(?<![<>])=/); tex = k > 0 && k < s.indexOf('?') ? `${side(s.slice(0, k))} = ${side(s.slice(k + 1))}` : side(s); } else tex = s.split(/(<=|>=|=|<|>)/).map((p) => ({ '<=': '\\le ', '>=': '\\ge ', '=': '=', '<': '<', '>': '>' })[p] ?? side(p)).join(' ');
    return katex.renderToString(tex, { throwOnError: true, displayMode: false });
  } catch { return null; }
}
function splits(s: string) { const o = ['']; let d = 0; for (const c of s) { if (c === '(') d++; if (c === ')') { d--; if (d < 0) return [s]; } if (c === ',' && !d) o.push(''); else o[o.length - 1] += c; } return o; }
