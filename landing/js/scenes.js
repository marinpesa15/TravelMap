// The phone sections: story, cities and countries, group map. CSS does the moving, this fills the maps and handles taps.
import { calm, json } from './motion.js?v=1';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const GROUP = [['Lisbon', 'LH'], ['Barcelona', 'JB'], ['Venice', 'MO'], ['Berlin', 'JB'], ['Lyon', 'LH'], ['Copenhagen', 'MO'], ['Vienna', 'LH'], ['Athens', 'MO'], ['Split', 'JB'], ['Seville', 'MO'], ['Amsterdam', 'LH']];
const COLOR = { LH: '#3b82f6', JB: '#8b5cf6', MO: '#06b6d4' };

export async function scenes() {
  const map = await json('/data/map.json');
  const west = (a, b) => a[0] - b[0], seen = map.pins.filter(p => p[0] > 0 && p[0] < 440 && p[1] < 900).sort(west);
  const pin = ([x, y, , kind], n) => `<g class="pin ${kind}" style="--x:${x}px;--y:${y}px;--n:${n}"><g><path class="st" d="M0 0v-12"/>${kind === 'story' ? '<circle class="rg" cy="-18" r="10.500"/>' : ''}<circle class="hd" cy="-18" r="7"/></g></g>`;
  const pins = seen.map(pin).join('') + map.wish.map((p, i) => pin([...p, '', 'wish'], seen.length + i)).join('');
  const left = d => Math.min(...d.match(/-?[\d.]+/g).filter((_, i) => !(i % 2)).map(Number));
  $('.story .map').innerHTML = pins;
  $('.countries .map').innerHTML = map.countries.sort((a, b) => left(a[1]) - left(b[1])).map(([st, d], n) => `<path class="cy ${st}" style="--n:${n}" fill-rule="evenodd" d="${d}"/>`).join('') + pins;
  $('.together .map').innerHTML = GROUP.map(([name, who], n) => { const p = map.pins.find(q => q[2] === name); return `<g class="av pin ${who}" style="--x:${p[0]}px;--y:${p[1]}px;--n:${n * 3}"><g><path d="M-7-9h14L0 0z"/><circle cy="-28" r="19" fill="${COLOR[who]}"/><text y="-22.500">${who}</text></g></g>`; }).join('');

  // story: taps like in the app, moves on by itself while visible
  const story = $('.story .set'), shots = $$('.shots img'), bars = $$('.bars i'); let at = 0, k = 0, raf = 0, last = 0;
  const show = n => { at = (n + shots.length) % shots.length; k = 0; shots.forEach((s, i) => s.classList.toggle('on', i === at)); paint(); };
  const paint = () => bars.forEach((b, i) => b.style.setProperty('--k', i < at ? 1 : i > at ? 0 : calm ? 1 : k));
  const run = now => { raf = 0; if (!('near' in story.dataset)) return; if (story.dataset.see === 'yes') k += Math.min(.05, (now - last) / 1000) / 5; last = now; if (k >= 1) show(at + 1); else paint(); raf = requestAnimationFrame(run); };
  $('.story .next').addEventListener('click', () => show(at + 1)); $('.story .prev').addEventListener('click', () => show(at - 1)); show(0);
  new IntersectionObserver(([e]) => { story.toggleAttribute('data-near', e.isIntersecting); if (e.isIntersecting && !raf && !calm) { last = performance.now(); raf = requestAnimationFrame(run); } }).observe(story);

  // cities and countries: switches once by itself, then it is yours
  const land = $('.countries .map'), tabs = $$('.switch button'); let touched = false;
  const view = v => { land.classList.toggle('land', v === 'countries'); tabs.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === v))); };
  tabs.forEach(b => b.addEventListener('click', () => { touched = true; view(b.dataset.view); }));
  if (calm) view('countries'); else $('.countries .set').addEventListener('seen', () => setTimeout(() => { if (!touched) view('countries'); }, 2600));

  // group: pick a person
  const group = $('.together'), people = $$('.people button');
  people.forEach(b => b.addEventListener('click', () => { const on = group.dataset.who !== b.dataset.who; if (on) group.dataset.who = b.dataset.who; else delete group.dataset.who; people.forEach(p => p.setAttribute('aria-pressed', String(on && p === b))); }));
}

/** Marks [data-see] elements once they are in view. */
export function see() {
  const io = new IntersectionObserver(list => { for (const e of list) if (e.isIntersecting) { io.unobserve(e.target); e.target.dataset.see = 'yes'; e.target.dispatchEvent(new Event('seen')); } }, { threshold: .28 });
  $$('[data-see]').forEach(e => io.observe(e));
}

/** The departure board flips once, when it first comes into view. After that the text stays put. */
export function board() {
  if (calm) return;
  const flip = (row, wait) => { const cells = $$('.dest i', row), goal = cells.map(c => c.dataset.c ??= c.textContent), from = performance.now() + wait; clearInterval(row.timer);
    row.timer = setInterval(() => { const t = performance.now() - from; let open = 0; cells.forEach((c, i) => { const done = t > 260 + i * 55; if (!done) open++; c.textContent = done ? goal[i] : t < 0 ? '\u00a0' : String.fromCharCode(65 + Math.random() * 26); }); if (!open) clearInterval(row.timer); }, 55); };
  $('.board').addEventListener('seen', () => $$('.board li').forEach((li, i) => flip(li, (i >> 1) * 160)));
}
