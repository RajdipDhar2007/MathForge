/** Other ways to write an answer: a fraction, a root, a share of π, powers of ten, degrees and minutes. */
const near = (a: number, b: number) => Math.abs(a - b) <= 2e-14 * Math.max(1e-3, Math.abs(a));
/** p/q with the smallest q, by continued fractions. */
export function fraction(v: number, top = 10000): [number, number] | null { if (!Number.isFinite(v) || Math.abs(v) > 1e9) return null; let h0 = 0, h1 = 1, k0 = 1, k1 = 0, x = v; for (let i = 0; i < 24; i++) { const a = Math.floor(x), h = a * h1 + h0, k = a * k1 + k0; if (k > top) return null; if (near(v, h / k)) return [h, k]; [h0, h1, k0, k1] = [h1, h, k1, k]; if (x === a) return null; x = 1 / (x - a); } return null; }
const over = (top: string, q: number) => (q === 1 ? top : `${top}/${q}`);
/** Written as typed maths, or null when nothing simple matches to 14 digits. */
export function exact(v: number): string | null {
  if (!Number.isFinite(v) || Number.isInteger(v) || Math.abs(v) < 1e-9 || Math.abs(v) > 1e7) return null; const f = fraction(v); if (f) return over(String(f[0]), f[1]);
  const p = fraction(v / Math.PI, 360); if (p && Math.abs(p[0]) < 1000) return over(Math.abs(p[0]) === 1 ? (p[0] < 0 ? '-pi' : 'pi') : `${p[0]}*pi`, p[1]);
  const s = fraction(v * v, 3600); if (s && s[0] * s[1] < 1e8) { let n = s[0] * s[1], out = 1; for (let k = 2; k * k <= n; k++) while (n % (k * k) === 0) { n /= k * k; out *= k; } const g = gcd(out, s[1]); out /= g; const q = s[1] / g; if (n <= 2000 && q <= 200) return over(`${v < 0 ? '-' : ''}${out === 1 ? '' : `${out}*`}sqrt(${n})`, q); }
  return null;
}
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
export const mixed = (v: number) => { const f = fraction(v); if (!f || f[1] === 1 || Math.abs(v) < 1) return null; const s = v < 0 ? '−' : '', n = Math.abs(f[0]); return `${s}${Math.floor(n / f[1])} ${n % f[1]}/${f[1]}`; };
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹'; const sup = (n: number) => (n < 0 ? '⁻' : '') + [...String(Math.abs(n))].map((d) => SUP[+d]).join('');
export function sci(v: number, eng = false) { if (!v) return '0'; let e = Math.floor(Math.log10(Math.abs(v)) + 1e-12); if (eng) e = Math.floor(e / 3) * 3; const m = +(v / 10 ** e).toPrecision(10); return `${String(m).replace('-', '−')} × 10${sup(e)}`; }
export function dms(v: number) { const s = v < 0 ? '−' : '', a = Math.round(Math.abs(v) * 360000) / 100, d = Math.floor(a / 3600), m = Math.floor((a - d * 3600) / 60), c = +(a - d * 3600 - m * 60).toFixed(2); return `${s}${d}° ${m}′ ${c}″`; }
/** 360 = 2³ × 3² × 5 */
export function factors(n: number) { if (!Number.isInteger(n) || n < 4 || n > 1e13) return null; const o: string[] = []; let m = n, k = 0; for (let p = 2; p * p <= m; p += p === 2 ? 1 : 2) { let e = 0; while (m % p === 0) { m /= p; e++; } if (e) { o.push(p + (e > 1 ? sup(e) : '')); k += e; } } if (m > 1) { o.push(String(m)); k++; } return k === 1 ? 'a prime number' : o.join(' × '); }
