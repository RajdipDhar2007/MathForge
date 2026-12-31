import { useCallback, useEffect, useRef, useState } from 'react';
import { Plot, type Item, type Mark, type View } from './plot';
import { IB } from './bits';
export interface PaperProps { items: Item[]; marks?: Mark[]; view?: View; onView?: (v: View) => void; fit?: [number, number] | [number, number, number, number] | null; fitKey?: string; drag?: { x: number; set: (x: number) => void }[]; pick?: (x: number) => void; pi?: boolean; label: string; plot?: (p: Plot | null) => void }
/** Graph paper in React. Give `fit` and a `fitKey`: the view moves only when the key changes. */
export function Paper({ items, marks, view, onView, fit, fitKey, drag, pick, pi, label, plot }: PaperProps) {
  const [p, setP] = useState<Plot | null>(null), first = useRef(view), cb = useRef({ onView, plot }); useEffect(() => { cb.current = { onView, plot }; });
  const el = useCallback((c: HTMLCanvasElement | null) => { if (!c) return; const q = new Plot(c, first.current ?? { x: 0, y: 0, s: 0.022, r: 1 }); q.onView = (v) => cb.current.onView?.(v); setP(q); cb.current.plot?.(q); if (import.meta.env.DEV || location.search.includes('test')) (window as unknown as { plot: Plot }).plot = q; return () => { q.dispose(); setP(null); cb.current.plot?.(null); }; }, []);
  useEffect(() => { if (!p) return; p.drag = drag ?? []; p.onPick = pick ?? null; p.pi = !!pi; p.set(items, marks); }, [p, items, marks, drag, pick, pi]);
  const want = useRef(fit); useEffect(() => { want.current = fit; }); useEffect(() => { if (p && want.current) p.fit(...want.current as [number, number]); }, [p, fitKey]);
  return <div className="paper"><canvas ref={el} tabIndex={0} role="img" aria-label={`${label}. Arrow keys move, plus and minus zoom.`} /><div className="ptools"><IB i="plus" label="Zoom in" onClick={() => p?.zoom(0.6)} /><IB i="minus" label="Zoom out" onClick={() => p?.zoom(1 / 0.6)} /><IB i="home" label="Back to the start" onClick={() => { if (fit) p?.fit(...fit as [number, number]); else p?.go({ x: 0, y: 0, s: 0.022, r: 1 }); }} /></div></div>;
}
