import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { add, counts } from '../landing/js/cities-logic.js';
import { buildCityIndex, searchCityRows } from '../js/place-search.js';

const data = JSON.parse(fs.readFileSync(new URL('../landing/data/cities.json', import.meta.url), 'utf8'));
const index = buildCityIndex(data.cities);
const find = (q, lang = 'de') => searchCityRows(index, q, { limit: 5, lang })[0];

describe('landing page city search', () => {
  it.each(['munchen', 'München', 'Munich'])('finds Munich as "%s"', q => {
    expect(find(q)).toMatchObject({ name: 'München', country: 'DE' });
  });
  it('names cities in the page language', () => {
    expect(find('Lissabon', 'en').name).toBe('Lisbon');
  });
  it('counts a city once and its country once', () => {
    const munich = find('Munich'), berlin = find('Berlin');
    const list = [munich, berlin, find('München', 'en')].reduce(add, []);
    expect(counts(list)).toEqual({ cities: 2, countries: 1 });
  });
  it('counts countries that have no shape on the globe', () => {
    expect(counts(add([], find('Singapur')))).toEqual({ cities: 1, countries: 1 });
  });
});
