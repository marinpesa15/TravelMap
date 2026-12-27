// Builds the small data files of the landing page from the app's own data.
//   landing/data/cities.json  cities with 100,000+ people, same row format as data/places.json
//   landing/data/lights.json  city lights on the globe: [lng, lat, population]
// Usage: node scripts/build-landing-data.mjs
import fs from 'node:fs';
const at = p => new URL('../' + p, import.meta.url);
const { cities, countries } = JSON.parse(fs.readFileSync(at('data/places.json'), 'utf8'));
const r = n => Math.round(n * 100) / 100;
fs.writeFileSync(at('landing/data/cities.json'), JSON.stringify({
  cities: cities.filter(c => c[5] >= 100000).map(([n, de, lat, lng, cc]) => [n, de, r(lat), r(lng), cc]), countries
}));
fs.writeFileSync(at('landing/data/lights.json'), JSON.stringify(cities.slice(0, 7000).map(c => [r(c[3]), r(c[2]), Math.round(c[5] / 1000)])));
