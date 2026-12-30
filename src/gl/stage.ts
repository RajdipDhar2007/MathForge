import * as THREE from 'three';
import { Engine, calm, type QualityName } from './engine';
import { AT, Forge, type Station } from './forge';
import { Machine } from './machine';
import { H, Plate, W, type Win } from './plate';
import { Lathe } from './lathe';
import { Anvil } from './anvil';

export interface Spot { id: string; x: number; y: number }
const VIEW: Record<Station, { t: [number, number, number]; r: number; az: number; el: number }> = { calc: { t: [0, 2.6, 0], r: 22.5, az: 0, el: 0.78 }, plate: { t: [0, 4.5, -0.8], r: 21, az: 0, el: 0.2 }, lathe: { t: [0, 2.9, -0.2], r: 21.5, az: -0.2, el: 0.3 }, anvil: { t: [0, 2.1, 0], r: 17, az: 0.16, el: 0.34 } };
export class Stage {
  e: Engine; f: Forge; machine: Machine; plate: Plate; lathe: Lathe; anvil: Anvil; at: Station = 'calc'; onKey?: (id: string) => void; onWin?: (w: Win) => void; onHover?: (p: { x: number; y: number; u: number; v: number } | null) => void; private ray = new THREE.Raycaster(); private drag: { x: number; y: number; w: Win; moved: boolean } | null = null; private touch = new Map<number, { x: number; y: number }>(); private pinch = 0; private far = 1;
  constructor(box: HTMLElement, q: QualityName | 'auto') {
    this.e = new Engine(box, q); this.f = new Forge(this.e); this.machine = new Machine(this.f); this.plate = new Plate(this.f); this.lathe = new Lathe(this.f); this.anvil = new Anvil(this.f); this.e.scene.add(this.machine.group, this.plate.group, this.lathe.group, this.anvil.group); this.e.onTick((dt) => { if (this.at === 'calc') this.machine.tick(dt); if (this.at === 'plate') this.plate.tick(dt); if (this.at === 'lathe') this.lathe.tick(dt); if (this.at === 'anvil') this.anvil.tick(dt); });
    void this.f.model('bench_vice_01').then((m) => { const b = new THREE.Box3().setFromObject(m), k = 3.6 / Math.max(...b.getSize(new THREE.Vector3()).toArray()); m.scale.setScalar(k); m.position.set(AT.calc - 7.2, -b.min.y * k, -2.4); m.rotation.y = 0.6; this.e.scene.add(m); }).catch(() => undefined);
    const c = this.e.renderer.domElement; c.addEventListener('pointerdown', this.down, true); c.addEventListener('pointermove', this.move, true); c.addEventListener('pointerup', this.up, true); c.addEventListener('pointercancel', this.up, true); c.addEventListener('pointerleave', () => this.onHover?.(null)); c.addEventListener('wheel', this.wheel, { capture: true, passive: false }); this.go('calc', true);
  }
  private cast(ev: { clientX: number; clientY: number }) { const r = this.e.renderer.domElement.getBoundingClientRect(); this.ray.setFromCamera(new THREE.Vector2((ev.clientX - r.left) / r.width * 2 - 1, 1 - (ev.clientY - r.top) / r.height * 2), this.e.camera); }
  private onPlate(ev: { clientX: number; clientY: number }) { if (this.at !== 'plate') return null; this.cast(ev); const h = this.ray.intersectObject(this.plate.face)[0]; if (!h) return null; const p = this.plate.group.worldToLocal(h.point.clone()); return Math.abs(p.x) <= W && Math.abs(p.y) <= H ? p : null; }
  private down = (ev: PointerEvent) => {
    if (this.at === 'calc') { this.cast(ev); const h = this.ray.intersectObjects(this.machine.hit)[0]; if (h && ev.button === 0) { ev.stopImmediatePropagation(); const id = h.object.userData.key as string; this.machine.press(id); this.onKey?.(id); } return; } const p = this.onPlate(ev); if (!p || (ev.button !== 0 && ev.pointerType === 'mouse')) return; ev.stopImmediatePropagation(); this.touch.set(ev.pointerId, { x: ev.clientX, y: ev.clientY }); this.pinch = 0; this.drag = { x: p.x, y: p.y, w: this.plate.win, moved: false }; try { this.e.renderer.domElement.setPointerCapture(ev.pointerId); } catch { /* synthetic event */ }
  };
  private move = (ev: PointerEvent) => {
    const el = this.e.renderer.domElement; if (this.touch.has(ev.pointerId)) { ev.stopImmediatePropagation(); this.touch.set(ev.pointerId, { x: ev.clientX, y: ev.clientY }); if (this.touch.size === 2) { const [a, b] = [...this.touch.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (this.pinch) { const m = this.onPlate({ clientX: (a.x + b.x) / 2, clientY: (a.y + b.y) / 2 }); if (m) this.zoom(this.pinch / d, m.x, m.y); } this.pinch = d; this.drag = null; return; } const g = this.drag, p = this.onPlate(ev); if (g && p) { if (Math.hypot(p.x - g.x, p.y - g.y) > 0.05) g.moved = true; if (g.moved) { el.style.cursor = 'grabbing'; this.onWin?.({ s: g.w.s, cx: g.w.cx - (p.x - g.x) * g.w.s, cy: g.w.cy - (p.y - g.y) * g.w.s }); } } return; }
    if (ev.buttons) return; if (this.at === 'calc') { this.cast(ev); el.style.cursor = this.ray.intersectObjects(this.machine.hit).length ? 'pointer' : ''; } else { const p = this.onPlate(ev), w = this.plate.win; el.style.cursor = p ? 'crosshair' : ''; this.onHover?.(p ? { x: w.cx + p.x * w.s, y: w.cy + p.y * w.s, u: p.x, v: p.y } : null); }
  };
  private up = (ev: PointerEvent) => { if (!this.touch.delete(ev.pointerId)) return; ev.stopImmediatePropagation(); this.pinch = 0; if (this.drag && !this.drag.moved && ev.type === 'pointerup') { const w = this.plate.win; this.onHover?.({ x: w.cx + this.drag.x * w.s, y: w.cy + this.drag.y * w.s, u: this.drag.x, v: this.drag.y }); } this.drag = null; this.e.renderer.domElement.style.cursor = ''; };
  private wheel = (ev: WheelEvent) => { const p = this.onPlate(ev); if (!p) return; ev.preventDefault(); ev.stopImmediatePropagation(); this.zoom(Math.exp(Math.max(-0.4, Math.min(0.4, ev.deltaY * 0.0014))), p.x, p.y); };
  zoom(k: number, u = 0, v = 0) { const w = this.plate.win, s = Math.max(1e-5, Math.min(1e6, w.s * k)); this.onWin?.({ s, cx: w.cx + u * (w.s - s), cy: w.cy + v * (w.s - s) }); }
  recut() { this.lathe.again(); }
  /** Walk to a part of the workshop. */
  go(s: Station, now = false) { const far = Math.abs(AT[s] - AT[this.at]); this.at = s; this.f.go(s, now); this.view(now ? 0 : Math.min(2.1, 1 + far / 30)); this.onHover?.(null); }
  setFar(k: number) { if (k === this.far) return; this.far = k; this.view(0.6); }
  view(dur = 1.2) { const v = VIEW[this.at], t = new THREE.Vector3(...v.t).add(new THREE.Vector3(AT[this.at], 0, 0)), r = v.r * this.far; this.e.controls.minAzimuthAngle = -1.15; this.e.controls.maxAzimuthAngle = 1.15; this.e.fly(new THREE.Vector3(Math.sin(v.az) * Math.cos(v.el), Math.sin(v.el), Math.cos(v.az) * Math.cos(v.el)).multiplyScalar(r).add(t), t, calm() ? 0 : dur); }
  screen(u: number, v: number, z = 0.2) { const p = this.plate.group.localToWorld(new THREE.Vector3(u, v, z)).project(this.e.camera), r = this.e.renderer.domElement.getBoundingClientRect(); return { x: (p.x + 1) / 2 * r.width, y: (1 - p.y) / 2 * r.height }; }
  dispose() { this.e.dispose(); }
}
