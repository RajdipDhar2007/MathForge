import { breaks, type F1 } from '../math/calculus';
import { W, H } from './plate-size';

export interface Win { cx: number; cy: number; s: number }
/** Cut a line of points to the window, splitting where it leaves. */
export function clip(line: number[], w: number, h: number): number[][] {
  const out: number[][] = []; let cur: number[] = []; for (let i = 2; i < line.length; i += 2) { const x0 = line[i - 2], y0 = line[i - 1], x1 = line[i], y1 = line[i + 1]; let a = 0, b = 1, ok = true; const dx = x1 - x0, dy = y1 - y0; for (const [p, q] of [[-dx, x0 + w], [dx, w - x0], [-dy, y0 + h], [dy, h - y0]]) { if (p === 0) { if (q < 0) ok = false; } else { const r = q / p; if (p < 0) a = Math.max(a, r); else b = Math.min(b, r); } } if (!ok || a > b) { if (cur.length > 2) out.push(cur); cur = []; continue; } if (!cur.length || a > 0) { if (cur.length > 2) out.push(cur); cur = [x0 + a * dx, y0 + a * dy]; } cur.push(x0 + b * dx, y0 + b * dy); if (b < 1) { out.push(cur); cur = []; } } if (cur.length > 2) out.push(cur); return out;
}
/** Points of y = f(x) across the window, in plate units, split at jumps. */
export function trace(f: F1, w: Win, n = 1100): number[][] {
  const X = (u: number) => w.cx + u * w.s, Y = (y: number) => (y - w.cy) / w.s, cuts = [-W, ...breaks(f, X(-W), X(W), 1500).map((x) => (x - w.cx) / w.s), W], lines: number[][] = [], cap = H * 40;
  for (let c = 1; c < cuts.length; c++) { const a = cuts[c - 1], b = cuts[c], e = c > 1 ? 1e-7 : 0, e2 = c < cuts.length - 1 ? 1e-7 : 0; let cur: number[] = []; const m = Math.max(8, Math.ceil(n * (b - a) / (2 * W))); for (let i = 0; i <= m; i++) { const u = i === 0 ? a + e : i === m ? b - e2 : a + (b - a) * i / m, y = Y(f(X(u))); if (!Number.isFinite(y)) { if (cur.length > 2) lines.push(cur); cur = []; continue; } cur.push(u, Math.max(-cap, Math.min(cap, y))); } if (cur.length > 2) lines.push(cur); }
  return lines.flatMap((l) => clip(l, W, H));
}
