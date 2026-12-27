// The golden route: flies down the page with the scroll position and lands in the app icon. Also moves the plane in the top bar.
import { calm, clamp } from './motion.js?v=1';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

export function route() {
  const root = $('.rest'), svg = $('.route'), plan = $('.plan'), flown = $$('.flown'), tip = $('.tip'), dock = $('[data-dock]');
  let len = 0, marks = [], end = 0, y = -1, raf = 0, last = 0, near = false, key = '';
  function layout() {
    const o = root.getBoundingClientRect(), w = o.width, small = w < 900, d = dock.getBoundingClientRect(), now = [w, o.height, d.top - o.top].map(Math.round).join();
    if (now === key) return; key = now; end = d.top - o.top - 8;
    let x = w * (small ? .5 : .72), q = -20, path = `M${x} ${q}`;
    const to = (nx, ny) => { const m = (ny - q) * .5; path += `C${x} ${q + m} ${nx} ${ny - m} ${nx} ${ny}`; x = nx; q = ny; };
    // Stops are "x y" pairs inside an element, data-stop-s for narrow screens. Only downwards, so every height has one spot.
    const stops = $$('[data-stop]').flatMap(e => { const r = e.getBoundingClientRect(); return (small ? e.dataset.stopS : e.dataset.stop).split(',').map(s => { const [a, b] = s.trim().split(' ').map(Number); return [w * a, r.top - o.top + r.height * b]; }); }).sort((a, b) => a[1] - b[1]);
    for (const [nx, ny] of stops) if (ny > q + 60) to(nx, ny);
    to(d.left - o.left + d.width / 2, end);
    [plan, ...flown].forEach(p => p.setAttribute('d', path)); len = plan.getTotalLength();
    marks = Array.from({ length: 801 }, (_, i) => { const s = len * i / 800; return [plan.getPointAtLength(s).y, s]; }); y = -1;
  }
  const lengthAt = v => { let a = 0, b = marks.length - 1; while (b - a > 1) { const m = a + b >> 1; if (marks[m][0] < v) a = m; else b = m; } const [p, s] = marks[a], [q, r] = marks[b]; return s + (r - s) * clamp((v - p) / (q - p || 1)); };
  function tick(now) {
    raf = 0; if (!near) return; raf = requestAnimationFrame(tick);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    const vh = innerHeight, top = root.getBoundingClientRect().top; let want = clamp(vh * .62 - top, -20, end); if (end - want < vh * .1) want = end;
    if (y === want) return; if (y === -1) y = want;
    if (Math.abs(want - y) > vh * 1.3) y = want - Math.sign(want - y) * vh * 1.3;
    y = Math.abs(want - y) < .4 ? want : y + (want - y) * (1 - Math.exp(-dt * 6));
    const s = lengthAt(y), p = plan.getPointAtLength(s), a = plan.getPointAtLength(Math.max(0, s - 10)), b = plan.getPointAtLength(Math.min(len, s + 10)), landed = y > end - 4;
    flown.forEach(f => { f.style.strokeDasharray = `${Math.max(0, s - 16)} ${len + 99}`; });
    tip.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI}) scale(${landed || y < -10 ? 0 : 1})`); dock.classList.toggle('in', landed); svg.classList.toggle('on', s > 20);
  }
  const wake = () => { if (near && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  if (!calm) { layout(); new ResizeObserver(() => { layout(); wake(); }).observe(root); new IntersectionObserver(([e]) => { near = e.isIntersecting; wake(); }, { rootMargin: '20% 0px' }).observe(root); }

  // top bar and light follow the section in the middle of the screen
  const links = $$('.stops a'), jet = $('.jet'); let spot = -6;
  const mid = new IntersectionObserver(list => { for (const e of list) if (e.isIntersecting) {
    document.body.dataset.sky = e.target.dataset.sky ?? 'night'; const on = links.find(a => a.hash === '#' + e.target.id);
    links.forEach(a => a === on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    const x = on ? on.offsetLeft + on.offsetWidth / 2 : e.target.id === 'start' ? -6 : spot; if (x !== spot) jet.style.setProperty('--way', x < spot ? '-90deg' : '90deg'); spot = x; jet.style.setProperty('--jet', x + 'px');
  } }, { rootMargin: '-50% 0px -50% 0px' });
  $$('.hero, .rest > section').forEach(s => mid.observe(s));
}
