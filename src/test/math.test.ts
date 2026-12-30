import { describe, expect, it } from 'vitest';
import { evaluateExpression as ev, formatNumber } from '../math/calculator';
import { antiderivative, differentiate, f1, integral, limit, polynomial, revolve, riemann, solve, taylor, turning, zeros, breaks } from '../math/calculus';

const val = (s: string, u: 'deg' | 'rad' = 'deg', x = {}) => ev(s, u, x).value;
describe('calculator', () => {
  it.each([['2+3*4', 14], ['2^3^2', 512], ['-2^2', -4], ['sin(180)', 0], ['sin(30)', 0.5], ['cos(60)', 0.5], ['tan(45)', 1], ['cos(90)', 0], ['asin(1)', 90], ['5!', 120], ['√(16)+√9', 7], ['log(1000)', 3], ['ln(e)', 1], ['2π', 2 * Math.PI], ['200+10%', 220], ['200-10%', 180], ['200*10%', 20], ['50%', 0.5], ['(100+100)+10%', 220], ['3+(100+50%)', 153], ['|−5|×2', 10], ['10÷4', 2.5], ['1,000+1', 1001], ['root(-27,3)', -3], ['cbrt(27)', 3], ['ncr(5,2)', 10], ['sin(30', 0.5], ['7 mod 4', 3], ['1e3', 1000]])('%s', (s, r) => expect(val(s as string)).toBeCloseTo(r as number, 11));
  it('radians', () => { expect(val('sin(pi)', 'rad')).toBe(0); expect(val('cos(pi)', 'rad')).toBe(-1); });
  it('explains itself', () => { expect(ev('tan(90)', 'deg').error).toMatch(/no value/); expect(ev('1/0').error).toMatch(/divide/); expect(ev('sqrt(-4)').error).toMatch(/real/); expect(ev('2+').error).toMatch(/missing/); expect(ev('blah(2)').error).toMatch(/blah/); expect(ev('import({})').error).toBeTruthy(); expect(ev('sin').error).toMatch(/bracket/); });
  it('numbers', () => { expect(formatNumber(0.1 + 0.2)).toBe('0.3'); expect(formatNumber(1234567.891)).toBe('1,234,567.891'); expect(formatNumber(1e20)).toBe('1e20'); expect(formatNumber(1.5e-12)).toBe('1.5e-12'); });
});
describe('derivatives', () => {
  for (const s of ['x^3', 'x^2*sin(x)', 'sin(x)/x', 'exp(-x^2)', 'ln(x)', 'log(x)', 'sqrt(1+x^2)', 'tan(x)', 'atan(2x)', '2^x', 'x^x', '(3x+1)^5', 'cos(sin(x))', 'ln(ln(x+3))', '1/(1+x^2)', 'abs(x)', 'cosh(x)', '5'])
    it(s, () => { const d = differentiate(s), f = f1(s); for (const x of [0.7, 1.3, 2.1]) { const h = 1e-5; expect(d.f(x)).toBeCloseTo((f(x + h) - f(x - h)) / (2 * h), 5); } for (const q of d.steps) { const a = f1(q.from), b = f1(q.to), x = 1.3, h = 1e-5; expect(b(x), q.rule + ' ' + q.from).toBeCloseTo((a(x + h) - a(x - h)) / (2 * h), 5); } });
  it('second derivative', () => expect(differentiate('sin(x)', 2).f(1)).toBeCloseTo(-Math.sin(1), 9));
  it('steps name the rules', () => { const r = differentiate('x^2*sin(3x)').steps.map((s) => s.rule); expect(r[0]).toBe('Product rule'); expect(r).toContain('Power rule'); expect(r).toContain('Chain rule'); });
});
describe('antiderivatives', () => {
  for (const s of ['x^2', '3x^2-2x+1', 'sin(x)', 'cos(2x+1)', 'exp(3x)', '1/x', '1/(2x+3)', 'sqrt(x)', 'x*sin(x)', 'x^2*exp(x)', 'x*exp(-2x)', 'ln(x)', 'x*ln(x)', '1/(1+x^2)', '2x/(1+x^2)', 'tan(x)', '(x+1)^2', '2^x', 'e^x', '5', '1/x^2', 'log(x)', 'x*(x-1)', 'abs(x)', '4/(9+4x^2)']) it(s, () => expect(antiderivative(s)).toBeTruthy());
  it('admits what it cannot do', () => { expect(antiderivative('exp(-x^2)')).toBeNull(); expect(antiderivative('sin(x)/x')).toBeNull(); });
});
describe('areas', () => {
  it.each([['x^2', 0, 3, 9], ['sin(x)', 0, Math.PI, 2], ['exp(-x^2)', -6, 6, Math.sqrt(Math.PI)], ['sign(x-1)', 0, 3, 1], ['1/sqrt(x)', 0, 1, 2], ['abs(x)', -1, 2, 2.5], ['x^2', 3, 0, -9], ['floor(x)', 0, 3, 3], ['sin(x)/x', 0, 1, 0.946083070367183], ['sin(20x)', 0, 3, (1 - Math.cos(60)) / 20], ['ln(x)', 0, 1, -1], ['max(0, 10-x^2)', -4, 4, 40 * Math.sqrt(10) / 3], ['x^40', 0, 2, 2 ** 41 / 41], ['abs(sin(x))', 0, 20, 12 + 1 - Math.cos(20 - 6 * Math.PI)]])('%s', (s, a, b, r) => expect(integral(f1(s as string), a as number, b as number).value).toBeCloseTo(r as number, Math.abs(r as number) > 1e6 ? 0 : 6));
  it('refuses infinite ones', () => { expect(integral(f1('1/x'), 0, 1).error).toMatch(/infinite/); expect(integral(f1('1/x'), -1, 1).error).toBeTruthy(); expect(integral(f1('1/x^2'), -1, 2).error).toBeTruthy(); expect(integral(f1('tan(x)'), 0, 3).error).toBeTruthy(); expect(integral(f1('sqrt(x)'), -2, 1).error).toMatch(/no value/); });
  it('bars close in', () => { const f = f1('x^2'); expect(riemann(f, 0, 3, 3, 'left').sum).toBeCloseTo(5); expect(Math.abs(riemann(f, 0, 3, 200, 'mid').sum - 9)).toBeLessThan(1e-3); });
});
describe('series', () => { it.each([['sin(x)', 0, [0, 1, 0, -1 / 6, 0, 1 / 120]], ['exp(x)', 0, [1, 1, 1 / 2, 1 / 6, 1 / 24, 1 / 120]], ['1/(1-x)', 0, [1, 1, 1, 1, 1, 1]], ['ln(1+x)', 0, [0, 1, -1 / 2, 1 / 3, -1 / 4, 1 / 5]], ['atan(x)', 0, [0, 1, 0, -1 / 3, 0, 1 / 5]], ['sqrt(1+x)', 0, [1, 1 / 2, -1 / 8, 1 / 16, -5 / 128, 7 / 256]], ['tan(x)', 0, [0, 1, 0, 1 / 3, 0, 2 / 15]], ['x^2', 3, [9, 6, 1, 0, 0, 0]]])('%s', (s, a, c) => taylor(s as string, a as number, 5).forEach((v, i) => expect(v).toBeCloseTo((c as number[])[i], 10))); it('no series at a pole', () => expect(() => taylor('1/x', 0, 4)).toThrow()); });
describe('points and equations', () => {
  it('zeros and turns', () => { expect(zeros(f1('x^2-4'), -10, 10)).toEqual([-2, 2]); expect(zeros(f1('(x-1)^2'), -10, 10)).toEqual([1]); expect(zeros(f1('1/x'), -10, 10)).toEqual([]); expect(zeros(f1('sin(x)'), -10, 10).length).toBe(7); expect(zeros(f1('tan(x)'), -5, 5).length).toBe(3); const t = turning(f1('x^3-3x'), -5, 5); expect(t.map((q) => [q.x, q.kind])).toEqual([[-1, 'top'], [1, 'bottom']]); });
  it('polynomials', () => { expect(polynomial(f1('(x-1)*(x+2)'))).toEqual([-2, 1, 1]); expect(polynomial(f1('sin(x)'))).toBeNull(); });
  it('solves', () => { expect(solve('2x+3=7').roots[0].x).toBe(2); expect(solve('x^2-5x+6=0').roots.map((r) => r.text)).toEqual(['2', '3']); expect(solve('x^2=5').roots[1].x).toBeCloseTo(Math.sqrt(5), 12); expect(solve('x^2+1=0').roots).toEqual([]); expect(solve('x+1=x').roots).toEqual([]); expect(solve('2(x+1)=2x+2').every).toBe(true); expect(solve('cos(x)=x').roots[0].x).toBeCloseTo(0.7390851332151607, 11); expect(solve('x^3-6x^2+11x-6=0').roots.map((r) => r.x)).toEqual([1, 2, 3]); });
  it('limits', () => { expect(limit(f1('sin(x)/x'), 0).both).toBe(1); expect(limit(f1('(x^2-1)/(x-1)'), 1).both).toBe(2); expect(limit(f1('sign(x)'), 0)).toEqual({ left: -1, right: 1, both: null }); expect(limit(f1('1/x^2'), 0).both).toBe(Infinity); });
  it('jumps', () => { expect(breaks(f1('floor(x)'), 0.5, 3.5)).toEqual([1, 2, 3]); expect(breaks(f1('x^3'), -10, 10)).toEqual([]); expect(breaks(f1('sin(8x)'), -10, 10)).toEqual([]); });
});
it('a ball from a half circle', () => { const r = revolve(f1('sqrt(9-x^2)'), -3, 3); expect(r.volume).toBeCloseTo(36 * Math.PI, 5); expect(r.side).toBeCloseTo(36 * Math.PI, 1); expect(revolve(f1('2'), 0, 5, 1).volume).toBeCloseTo(15 * Math.PI, 8); });
