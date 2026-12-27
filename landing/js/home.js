import { hero } from './hero.js?v=1';
import { board, scenes, see } from './scenes.js?v=1';
import { route } from './route.js?v=1';

const html = document.documentElement;
// Placeholder and language switch
const city = document.getElementById('city'), name = () => { city.placeholder = html.dataset.lang === 'en' ? 'Search a city' : 'Stadt suchen'; };
name(); new MutationObserver(name).observe(html, { attributeFilter: ['data-lang'] });

// Without WebGL or on a broken connection the page simply stays without the globe
hero().catch(e => { console.warn('globe', e); html.classList.remove('intro'); document.querySelector('.hero').classList.add('plain'); });
board(); route();
scenes().catch(e => console.warn('scenes', e)).finally(see);
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || a.hash.length < 2) return; e.preventDefault(); document.querySelector(a.hash)?.scrollIntoView({ behavior: html.classList.contains('motion') ? 'smooth' : 'auto' }); history.replaceState(null, '', a.hash === '#start' ? location.pathname : a.hash); });
