// The hero: a short intro flight, then a globe to turn and to put your own pins on.
import { calm, clamp, Follow, h, io, json, smooth, step } from './motion.js?v=1';
import { add, counts } from './cities-logic.js?v=1';

const NY = [-74, 40.71], LON = [-.13, 51.5], IST = [28.95, 41.01], END = 5.2;
const PLANE = '<svg width="34" height="34" viewBox="0 0 24 24"><path fill="#fff" d="M21.5 13.2v-1.500L13.400 6.800V2.600a1.400 1.400 0 0 0-2.800 0v4.200L2.500 11.700v1.500l8.100-2.500v5.600l-2.300 1.700v1.300l3.700-1.100 3.700 1.100V18l-2.300-1.700v-5.600z"/></svg>';
const PIN = '<i class="hd"></i><i class="st"></i>';
const root = document.querySelector('.hero'), $ = s => root.querySelector(s), html = document.documentElement;
const lang = () => html.dataset.lang === 'en' ? 'en' : 'de';

export async function hero() {
  const canvas = $('.globe'), layer = $('.marks'), small = innerWidth < 760;
  const [{ makeGlobe }, world, lights, map] = await Promise.all([import('./globe.js?v=1'), json('/data/world.json'), json('/data/lights.json'), json('/data/map.json')]);
  const G = makeGlobe(canvas, world, lights, small);
  const cam = { lng: new Follow(-52, 3), lat: new Follow(36, 3), r: new Follow(1, 3.2), x: new Follow(0, 3.6), y: new Follow(0, 3.6), tilt: new Follow(.1, 3) };
  const plane = h('div', 'plane', layer, PLANE); plane.style.opacity = 0;
  let t = 0, raf = 0, last = 0, near = true, w = 0, hh = 0, spots = { intro: {}, rest: {} }, drift = !calm, flight = null, busy = 0, filled = null;

  function layout() {
    w = root.clientWidth; hh = root.clientHeight; G.size(w, hh);
    const o = root.getBoundingClientRect(), b = $('.stage').getBoundingClientRect(), wide = w >= 900;
    const vh = Math.min(hh, innerHeight);
    spots.rest = { x: b.left - o.left + b.width / 2, y: b.top - o.top + b.height / 2, r: wide ? Math.min(b.width * .5, b.height * .5) : Math.min(b.width * .47, b.height * .47) };
    spots.intro = { x: w / 2, y: vh * (wide ? .72 : .66), r: Math.min(w * (wide ? .36 : .62), vh * (wide ? .5 : .4)) };
    const s = t >= 2.9 ? spots.rest : spots.intro; for (const k of ['x', 'y', 'r']) cam[k].jump(s[k]);
  }
  const go = s => { for (const k of ['x', 'y', 'r']) cam[k].to = s[k]; };
  const look = (lng, lat) => { cam.lng.to = lng + 360 * Math.round((cam.lng.x - lng) / 360); cam.lat.to = clamp(lat, -65, 70); };

  // ── pins ──
  const marks = [];
  const pin = (at, cls, t0) => { const m = { at, t0, out: 1e9, e: h('div', 'mark ' + cls, layer, PIN) }; marks.push(m); return m; };
  const samples = () => map.pins.forEach(([, , , kind, lng, lat], i) => pin([lng, lat], kind, 3.2 + i * .045));
  const wipe = () => { marks.splice(0).forEach(m => m.e.remove()); [...G.arcs].forEach(a => a.drop()); flight = null; };

  // ── flights ──
  function fly(from, to, secs, done) { G.arcs.slice(0, -4).forEach(a => a.drop()); flight = { a: G.arc(from, to), t0: t, secs, done }; }

  // ── intro, a list of moments ──
  let cues = [];
  const say = on => html.classList.toggle('intro', on);
  function intro() {
    t = 0; wipe(); G.clear(); say(true); root.dataset.at = 'ask'; busy = 1;
    cam.lng.jump(-62); cam.lat.jump(34); go(spots.intro); for (const k of ['x', 'y', 'r']) cam[k].jump(spots.intro[k]); cam.r.jump(spots.intro.r * .8); cam.r.to = spots.intro.r;
    pin(NY, '', 0);
    cues = [
      [.35, () => { fly(NY, LON, 1.05, () => pin(LON, '', t)); look(-22, 38); }],
      [1.5, () => { fly(LON, IST, .9, () => pin(IST, '', t)); look(18, 38); }],
      [2.6, () => { root.dataset.at = 'out'; }],
      [2.9, () => { go(spots.rest); look(9, 44); samples(); root.dataset.at = 'done'; say(false); }],
      [END, () => { busy = 0; }]
    ];
  }
  function finished() { t = END + 5; cues = []; busy = 0; wipe(); samples(); marks.forEach(m => { m.t0 = 0; }); say(false); root.dataset.at = 'done'; cam.lng.jump(9); cam.lat.jump(44); go(spots.rest); for (const k of ['x', 'y', 'r']) cam[k].jump(spots.rest[k]); }

  // ── the visitor's own map ──
  let mine = [];
  const status = $('.try [role=status]');
  function show() {
    const c = counts(mine), n = $('.count'); root.classList.toggle('own', mine.length > 0); root.classList.toggle('enough', mine.length > 2);
    n.querySelectorAll('b').forEach((b, i) => { const v = String(i % 2 ? c.countries : c.cities); if (b.textContent !== v) { b.textContent = v; b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); } });
    n.querySelectorAll('[data-one]').forEach((s, i) => { s.textContent = (i % 2 ? c.countries : c.cities) === 1 ? s.dataset.one : s.dataset.many; });
  }
  function place(city) {
    if (busy) { cues = []; finished(); }
    if (!mine.length) wipe();
    const next = add(mine, city), to = [city.lng, city.lat], from = mine.length ? [mine.at(-1).lng, mine.at(-1).lat] : [cam.lng.x, clamp(cam.lat.x - 30, -60, 60)];
    drift = false; look(...to);
    if (next === mine) { const m = marks.find(x => x.at[0] === city.lng && x.at[1] === city.lat); if (m) m.t0 = t; wake(); return; }
    // A flight still in the air lands at once
    if (flight) { const f = flight; flight = null; f.a.u.hd.value = 1; f.done?.(); }
    mine = next;
    const land = () => { pin(to, 'own', t); G.fill(city.country); filled = t; show(); status.textContent = lang() === 'de' ? `${city.name} ist auf deiner Karte.` : `${city.name} is on your map.`; };
    if (calm) { land(); cam.lng.jump(cam.lng.to); cam.lat.jump(cam.lat.to); G.U.k.value = 1; } else fly(from, to, 1.15, land);
    wake();
  }
  $('.reset').addEventListener('click', () => { mine = []; wipe(); G.clear(); show(); samples(); marks.forEach((m, i) => { m.t0 = t + i * .02; }); look(9, 44); drift = !calm; status.textContent = ''; $('.try input').focus({ preventScroll: true }); wake(); });
  root.querySelectorAll('.chips button').forEach(b => b.addEventListener('click', () => { const [lat, lng, country] = b.dataset.city.split('|'); place({ name: b.querySelector(`[lang=${lang()}]`).textContent, lat: +lat, lng: +lng, country }); }));
  search(place);

  // ── turning by hand ──
  const grab = $('.stage'); let hold = null;
  grab.addEventListener('pointerdown', e => { if (busy || e.button) return; hold = { x: e.clientX, y: e.clientY, id: e.pointerId, v: 0, at: e.timeStamp }; drift = false; grab.setPointerCapture(e.pointerId); });
  grab.addEventListener('pointermove', e => {
    if (!hold || e.pointerId !== hold.id) return;
    const k = 57 / cam.r.x, dx = (e.clientX - hold.x) * k, dy = (e.clientY - hold.y) * k, dt = Math.max(8, e.timeStamp - hold.at);
    hold.v = hold.v * .6 + dx / dt * .4; hold.x = e.clientX; hold.y = e.clientY; hold.at = e.timeStamp;
    cam.lng.jump(cam.lng.x - dx); if (e.pointerType === 'mouse') cam.lat.jump(clamp(cam.lat.x + dy, -65, 70)); wake();
  });
  const drop = e => { if (!hold || e.pointerId !== hold.id) return; if (!calm && e.type === 'pointerup' && e.timeStamp - hold.at < 80) cam.lng.to = cam.lng.x - clamp(hold.v * 380, -70, 70); hold = null; wake(); };
  grab.addEventListener('pointerup', drop); grab.addEventListener('pointercancel', drop);
  grab.addEventListener('keydown', e => { const d = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, 12], ArrowDown: [0, -12] }[e.key]; if (!d || busy) return; e.preventDefault(); drift = false; cam.lng.to += d[0]; cam.lat.to = clamp(cam.lat.to + d[1], -65, 70); if (calm) { cam.lng.jump(cam.lng.to); cam.lat.jump(cam.lat.to); } wake(); });
  $('.again').addEventListener('click', () => { mine = []; show(); drift = !calm; intro(); wake(); });

  // ── drawing ──
  function draw() {
    G.view(cam.lng.x, cam.lat.x, cam.r.x, cam.x.x, cam.y.x, cam.tilt.x);
    if (filled !== null) { G.U.k.value = smooth((t - filled) / .9); if (t - filled > 1) filled = null; }
    const base = clamp(cam.r.x / 330, .72, 1.35);
    for (const m of marks) { const p = G.project(m.at), s = calm ? 1 : step(t - m.t0, 18, .6); m.e.style.opacity = p.vis * clamp(s * 3); m.e.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) scale(${(base * s).toFixed(3)})`; }
    if (flight) {
      const k = clamp((t - flight.t0) / flight.secs), e = io(k) * .6 + k * .4, { a } = flight; a.u.hd.value = e;
      const p = G.project(a.at(e)), b = G.project(a.at(clamp(e - .015))), c = G.project(a.at(clamp(e + .015)));
      plane.style.opacity = clamp(k / .08) * clamp((1 - k) / .06); plane.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) rotate(${(Math.atan2(c.y - b.y, c.x - b.x) * 180 / Math.PI + 90).toFixed(1)}deg) scale(${base.toFixed(2)})`;
      if (k >= 1) { const f = flight; flight = null; plane.style.opacity = 0; f.done?.(); }
    }
    G.render();
  }
  function tick(now) {
    raf = 0; if (!near) return;
    const dt = clamp((now - last) / 1000, 0, .05); last = now; t += dt;
    while (cues.length && t >= cues[0][0]) cues.shift()[1]();
    if (drift && !busy) cam.lng.to = 9 + Math.sin((t - END) * .16) * 16;
    if (!hold) for (const k in cam) cam[k].tick(dt);
    draw();
    // The globe is finished, let CSS bring in the rest
    if (!calm) raf = requestAnimationFrame(tick);
  }
  const wake = () => { if (!raf && near) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  new IntersectionObserver(([e]) => { near = e.isIntersecting; wake(); }).observe(root);
  let first = true; new ResizeObserver(() => { if (first) { first = false; return; } layout(); wake(); }).observe(root);
  layout();
  if (html.classList.contains('intro')) intro(); else finished();
  root.classList.add('live'); draw(); wake();
}

/** The city field. Data loads on first focus, Enter waits for it. */
function search(place) {
  const box = $('.try form'), input = box.querySelector('input'), list = box.querySelector('ul'); let data = null, hits = [], at = 0, run = 0;
  const load = () => data ??= Promise.all([import('./place-search.js?v=1'), json('/data/cities.json')]).then(([s, d]) => ({ s, cities: s.buildCityIndex(d.cities), names: Object.fromEntries(d.countries.map(([c, en, de]) => [c, { en, de: de || en }])) }))
    .catch(e => { data = null; throw e; });
  const close = () => { hits = []; list.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); };
  const mark = i => { at = i; [...list.children].forEach((li, n) => li.setAttribute('aria-selected', String(n === i))); if (hits.length) input.setAttribute('aria-activedescendant', 'hit-' + i); };
  async function find() {
    const id = ++run, q = input.value; if (q.trim().length < 2) { close(); return; }
    let d; try { d = await load(); } catch { list.replaceChildren(h('li', 'none', null, lang() === 'de' ? 'Die Suche lädt gerade nicht. Probier eine Stadt von unten.' : 'Search is not loading right now. Try a city below.')); list.hidden = false; return; }
    if (id !== run) return;
    hits = d.s.searchCityRows(d.cities, q, { limit: 5, lang: lang() });
    list.replaceChildren(...hits.map((c, i) => { const li = h('li', '', null), s = h('small', '', null); li.id = 'hit-' + i; li.role = 'option'; li.append(c.name, s); s.textContent = d.names[c.country]?.[lang()] ?? ''; li.addEventListener('pointerdown', e => e.preventDefault()); li.addEventListener('click', () => take(i)); return li; }));
    if (!hits.length) list.append(h('li', 'none', null, lang() === 'de' ? 'Hier nicht dabei. In der App sind es fast 70.000 Orte.' : 'Not in this demo. The app knows almost 70,000 places.'));
    list.hidden = false; input.setAttribute('aria-expanded', 'true'); mark(0);
  }
  const take = i => { const c = hits[i]; if (!c) return; run++; input.value = ''; close(); place(c); };
  input.addEventListener('focus', () => load().catch(() => {}), { once: true });
  input.addEventListener('input', find);
  input.addEventListener('blur', close);
  input.addEventListener('keydown', e => {
    if (e.key === 'Escape') close();
    else if (hits.length && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); mark((at + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length); }
  });
  box.addEventListener('submit', async e => { e.preventDefault(); if (!hits.length) await find(); take(at); });
}
