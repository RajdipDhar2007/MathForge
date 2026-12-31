/** The calculator's keys type into whichever box was used last. */
let last: HTMLInputElement | HTMLTextAreaElement | null = null;
addEventListener('focusin', (e) => { const el = e.target as HTMLElement; if (el.matches('[data-m]')) last = el as HTMLInputElement; });
export const field = () => (last?.isConnected ? last : document.querySelector<HTMLInputElement>('#lcd'));
const tell = (el: HTMLElement) => el.dispatchEvent(new Event('input', { bubbles: true }));
/** `|` in the text says where the cursor goes next. Selected text is put inside. */
export function insert(t: string, el = field()) { if (!el) return; if (document.activeElement !== el) el.focus({ preventScroll: true }); const a = el.selectionStart ?? el.value.length, b = el.selectionEnd ?? a, mid = el.value.slice(a, b), k = t.indexOf('|'), out = k < 0 ? t : t.slice(0, k) + mid + t.slice(k + 1); el.setRangeText(out, a, b, 'end'); if (k >= 0) { const c = a + k + mid.length; el.setSelectionRange(c, c); } tell(el); }
export function erase(el = field()) { if (!el) return; el.focus({ preventScroll: true }); const a = el.selectionStart ?? 0, b = el.selectionEnd ?? 0; if (a !== b) el.setRangeText('', a, b, 'end'); else if (a) { const w = el.value.slice(0, a).match(/([a-z]{2,}\(|Ans|.)$/i)?.[0].length ?? 1; el.setRangeText('', a - w, a, 'end'); } tell(el); }
export function step(d: number, el = field()) { if (!el) return; el.focus({ preventScroll: true }); const p = Math.max(0, Math.min(el.value.length, (d < 0 ? el.selectionStart : el.selectionEnd)! + d)); el.setSelectionRange(p, p); }
export function wipe(el = field()) { if (!el) return; el.focus({ preventScroll: true }); el.setRangeText('', 0, el.value.length, 'end'); tell(el); }
