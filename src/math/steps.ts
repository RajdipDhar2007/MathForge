/** Works a sum out one operation at a time, in the order a careful person would. */
import { evaluateExpression, formatNumber, parse, tidy, type AngleUnit, type MathNode } from './calculator';
type N = MathNode & { args?: MathNode[]; content?: MathNode; op?: string; value?: number };
export function workings(src: string, unit: AngleUnit): string[] {
  const out: string[] = []; if (/%|Ans/.test(src)) return out; let n: MathNode; try { n = parse(tidy(src)); } catch { return out; }
  const plain = (m: MathNode): boolean => { const k = m as N; return m.type === 'ConstantNode' || (m.type === 'ParenthesisNode' && plain(k.content!)) || (m.type === 'OperatorNode' && k.op === '-' && k.args!.length === 1 && plain(k.args![0])); }, val = (s: string) => evaluateExpression(s, unit).value;
  for (let i = 0; i < 12; i++) {
    let target: MathNode | null = null; const find = (m: MathNode) => { if (target) return; m.forEach((c) => { find(c); }); if (target) return; const k = m as N; if (m.type === 'SymbolNode') return; if ((m.type === 'OperatorNode' && !(k.op === '-' && k.args!.length === 1) || m.type === 'FunctionNode') && k.args!.every((a) => plain(a) || a.type === 'SymbolNode')) target = m; }; find(n); if (!target) break; const v = val(String(target)); if (v === null) return []; const t: MathNode = target, num = parse(formatNumber(v).replace(/,/g, '')); if (n === t) { out.push(formatNumber(v)); break; }
    n = n.transform((m) => (m === t ? num : m)).transform((m) => { const c = (m as N).content; return m.type === 'ParenthesisNode' && c!.type === 'ConstantNode' ? c! : m; }); out.push(n.toString());
  } return out.length > 1 ? out : [];
}
