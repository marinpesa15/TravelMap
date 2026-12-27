export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
export const io = x => { x = clamp(x); return x < .5 ? 4 * x ** 3 : 1 - 4 * (1 - x) ** 3; };
/** Spring from 0 to 1, tau seconds after its start. */
export function step(tau, w = 12, z = 1) {
  if (tau <= 0) return 0;
  if (z >= 1) return 1 - Math.exp(-w * tau) * (1 + w * tau);
  const d = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * tau) * (Math.cos(d * tau) + z * w / d * Math.sin(d * tau));
}
/** A value that follows its target like a critically damped spring and can be redirected at any time. */
export class Follow {
  constructor(x, w = 4) { this.x = this.to = x; this.v = 0; this.w = w; }
  jump(x) { this.x = this.to = x; this.v = 0; }
  tick(dt) {
    const d = this.x - this.to, e = Math.exp(-this.w * dt), k = (this.v + this.w * d) * dt;
    this.x = this.to + (d + k) * e; this.v = (this.v - this.w * k) * e;
    return this.x;
  }
}
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const h = (tag, cls, parent, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; parent?.append(e); return e; };
export const json = async url => { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.json(); };
