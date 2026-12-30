import { create } from 'zustand';
import { LESSONS } from '../data/lessons';
import { ORDERS, WEIGH } from '../data/orders';
import { ITEMS } from '../gl/items';

export type Event = 'sum' | 'graph' | 'pattern' | 'slope' | 'area' | 'solve' | 'cut' | 'lesson' | 'order' | 'order-gold' | 'weigh' | 'blow' | 'forged' | 'pour' | 'pour-good';
interface Quest { id: string; text: string; on: Event; n: number }
const QUESTS: Quest[] = [{ id: 'q1', text: 'Work out 5 sums', on: 'sum', n: 5 }, { id: 'q2', text: 'Fill an order', on: 'order', n: 1 }, { id: 'q3', text: 'Land 15 hammer blows', on: 'blow', n: 15 }, { id: 'q4', text: 'Pour 4 areas', on: 'pour', n: 4 }, { id: 'q5', text: 'Turn a part on the lathe', on: 'cut', n: 1 }, { id: 'q6', text: 'Open 3 patterns', on: 'pattern', n: 3 }, { id: 'q7', text: 'Solve an equation', on: 'solve', n: 1 }, { id: 'q8', text: 'Finish a lesson', on: 'lesson', n: 1 }, { id: 'q9', text: 'Find the slope of a formula of your own', on: 'slope', n: 1 }, { id: 'q10', text: 'Make something weigh exactly right', on: 'weigh', n: 1 }];
export const RANKS = ['Visitor', 'Apprentice', 'Striker', 'Smith', 'Toolmaker', 'Engineer', 'Master smith', 'Grand master'];
const NEED = [0, 50, 160, 350, 650, 1050, 1650, 2500];
const XP: Partial<Record<Event, number>> = { sum: 1, lesson: 50, order: 25, 'order-gold': 15, weigh: 30, blow: 2, forged: 20, 'pour-good': 8, pour: 2, cut: 3, pattern: 2 };

export interface Data { xp: number; lessons: string[]; orders: Record<string, number>; weigh: Record<string, number>; best: Record<string, number>; items: string[]; pour: number; daily: string; counts: Partial<Record<Event, number>>; badges: string[]; day: { date: string; ids: string[]; n: Record<string, number>; done: string[] }; hints: string[] }
interface Badge { id: string; name: string; how: string; ok: (d: Data) => boolean }
const c = (d: Data, e: Event) => d.counts[e] ?? 0;
export const BADGES: Badge[] = [{ id: 'first', name: 'First sum', how: 'Work something out', ok: (d) => c(d, 'sum') > 0 }, { id: 'hundred', name: 'Hundred sums', how: 'Work out 100 sums', ok: (d) => c(d, 'sum') >= 100 }, { id: 'nail', name: 'First nail', how: 'Forge a nail', ok: (d) => d.items.includes('nail') }, { id: 'sword', name: 'Bladesmith', how: 'Forge a sword', ok: (d) => d.items.includes('sword') }, { id: 'crown', name: 'Royal warrant', how: 'Forge the crown', ok: (d) => d.items.includes('crown') }, { id: 'all', name: 'Full shelf', how: 'Forge every piece', ok: (d) => d.items.length >= ITEMS.length }, { id: 'order', name: 'Open for business', how: 'Fill your first order', ok: (d) => Object.keys(d.orders).length > 0 }, { id: 'orders', name: 'Order book closed', how: 'Fill every order', ok: (d) => ORDERS.every((o) => d.orders[o.id]) }, { id: 'gold', name: 'Perfect fit', how: 'Get 3 stars on 8 orders', ok: (d) => Object.values(d.orders).filter((s) => s >= 3).length >= 8 }, { id: 'free', name: 'Free hand', how: 'Write a formula that fits', ok: (d) => !!d.orders.o12 || !!d.orders.o13 || !!d.orders.o14 }, { id: 'scale', name: 'Honest scale', how: 'Pass every weigh-in', ok: (d) => WEIGH.every((w) => d.weigh[w.id]) }, { id: 'eye', name: 'Steady pour', how: 'Average under 6% in Pour', ok: (d) => d.pour > 0 && d.pour < 0.06 }, { id: 'scholar', name: 'Scholar', how: 'Finish every lesson', ok: (d) => d.lessons.length >= LESSONS.length }, { id: 'turner', name: 'Turner', how: 'Turn 10 parts', ok: (d) => c(d, 'cut') >= 10 }];
export const level = (xp: number) => { let l = 0; while (l < NEED.length - 1 && xp >= NEED[l + 1]) l++; return { l, name: RANKS[l], from: NEED[l], to: NEED[l + 1] ?? null, part: NEED[l + 1] ? (xp - NEED[l]) / (NEED[l + 1] - NEED[l]) : 1 }; };
export const questById = (id: string) => QUESTS.find((q) => q.id === id)!;

const KEY = 'mathforge.progress.v1', today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
export const daySeed = () => { let h = 7; for (const c of today()) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const fresh = (): Data => ({ xp: 0, lessons: [], orders: {}, weigh: {}, best: {}, items: [], pour: 0, daily: '', counts: {}, badges: [], day: { date: '', ids: [], n: {}, done: [] }, hints: [] });
function load(): Data { try { return { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { return fresh(); } }
function roll(d: Data): Data { if (d.day.date === today()) return d; const pool = QUESTS.filter((q) => !(q.on === 'lesson' && d.lessons.length >= LESSONS.length)), ids: string[] = []; let k = daySeed(); while (ids.length < 3) { k = (k * 1103515245 + 12345) >>> 0; ids.push(pool.splice(Math.floor((k / 4294967296) * pool.length), 1)[0].id); } return { ...d, day: { date: today(), ids, n: {}, done: [] } }; }

export interface Toast { id: number; title: string; sub?: string; kind: 'xp' | 'badge' | 'quest' | 'level' }
interface P { d: Data; toasts: Toast[]; track: (e: Event, by?: number) => void; mark: (f: (d: Data) => Data) => void; toast: (t: Omit<Toast, 'id'>) => void; drop: (id: number) => void; reset: () => void }
let tid = 1;
export const useProgress = create<P>((set, get) => ({
  d: roll(load()), toasts: [],
  toast: (t) => { const id = tid++; set((s) => ({ toasts: [...s.toasts.slice(-2), { ...t, id }] })); setTimeout(() => get().drop(id), 4200); },
  drop: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  mark: (f) => { const d = f(get().d); set({ d }); settle(); },
  track: (e, by = 1) => {
    let d = roll(get().d); const before = level(d.xp).l; d = { ...d, counts: { ...d.counts, [e]: (d.counts[e] ?? 0) + by }, xp: d.xp + (XP[e] ?? 0) * by };
    for (const id of d.day.ids) { const q = questById(id); if (q.on !== e || d.day.done.includes(id)) continue; const n = Math.min(q.n, (d.day.n[id] ?? 0) + by); d = { ...d, day: { ...d.day, n: { ...d.day.n, [id]: n } } }; if (n >= q.n) { d = { ...d, xp: d.xp + 30, day: { ...d.day, done: [...d.day.done, id] } }; get().toast({ kind: 'quest', title: q.text, sub: 'Done today. +30' }); } }
    set({ d }); settle(); const now = level(get().d.xp); if (now.l > before) get().toast({ kind: 'level', title: now.name, sub: 'A new rank. Look for a new finish in Settings' });
  },
  reset: () => { set({ d: roll(fresh()) }); settle(); },
}));
function settle() { const s = useProgress.getState(); let d = s.d; for (const b of BADGES) if (!d.badges.includes(b.id) && b.ok(d)) { d = { ...d, badges: [...d.badges, b.id] }; s.toast({ kind: 'badge', title: b.name, sub: b.how }); } if (d !== s.d) useProgress.setState({ d }); try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* private window: progress lasts for this visit */ } }
