// The visitor's own pins. A city is identified by its position, names change with the language.
const same = (a, b) => a.lat === b.lat && a.lng === b.lng;
export const add = (list, city) => list.some(c => same(c, city)) ? list : [...list, city];
export const counts = list => ({ cities: list.length, countries: new Set(list.map(c => c.country)).size });
