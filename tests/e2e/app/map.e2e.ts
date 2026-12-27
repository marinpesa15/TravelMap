import { test as base } from '@e2e-dev/web';
import { expect } from 'e2e';

// Demo user: 30 visited cities in 21 countries, 8 wishlist cities, 3 friends, 2 groups.
const test = base.extend<{ map: { cities: string; countries: string } }>({
  map: async ({ app, browser }, use) => {
    await app.open('/map.html');
    await browser.locator('#stat-cities-num').filter({ hasText: /^30$/ }).waitFor({ timeout: 20_000 });
    await browser.locator('#app-splash').waitFor({ state: 'detached' });
    await use({ cities: '#stat-cities-num', countries: '#stat-countries-num' });
  },
});

test.describe('map', () => {
  test('counts visited cities and their countries', async ({ map, browser }) => {
    await expect(browser.locator(map.cities)).toHaveText('30');
    await expect(browser.locator(map.countries)).toHaveText('21');
  });

  test('adds a searched city with its new country', async ({ map, browser, screen }) => {
    await screen.getByPlaceholder('Städte suchen...').fill('Valencia');
    await screen.getByText('Valencia, Venezuela').tap();
    await browser.locator('#dialog-add').tap();

    await expect(screen.getByText('Valencia hinzugefügt ✓')).toBeVisible();
    await expect(browser.locator(map.cities)).toHaveText('31');
    await expect(browser.locator(map.countries)).toHaveText('22');
  });

  test('does not count a new country for a city in a visited one', async ({ map, browser, screen }) => {
    await screen.getByPlaceholder('Städte suchen...').fill('Valencia');
    await screen.getByText('Valencia, Spanien').tap();
    await browser.locator('#dialog-add').tap();

    await expect(browser.locator(map.cities)).toHaveText('31');
    await expect(browser.locator(map.countries)).toHaveText('21');
  });

  test('a wishlist city does not count as visited', async ({ map, browser, screen }) => {
    await screen.getByPlaceholder('Städte suchen...').fill('Valencia');
    await screen.getByText('Valencia, Venezuela').tap();
    await browser.locator('#city-dialog [data-type="wishlist"]').tap();
    await browser.locator('#dialog-add').tap();
    await screen.getByText('Valencia hinzugefügt ✓').waitFor();
    await screen.getByRole('button', 'Orte').tap();

    await expect(browser.locator('#nav-wishlist-count')).toHaveText('9');
    await expect(browser.locator('#nav-visited-count')).toHaveText('30');
  });

  test('cancelling the dialog adds nothing', async ({ map, browser, screen }) => {
    await screen.getByPlaceholder('Städte suchen...').fill('Valencia');
    await screen.getByText('Valencia, Venezuela').tap();
    await browser.locator('#dialog-cancel').tap();
    await browser.locator('#city-dialog').waitFor({ state: 'hidden' });

    await expect(browser.locator(map.cities)).toHaveText('30');
  });

  test('finds cities without a connection', async ({ map, browser, screen }) => {
    await browser.evaluate(() => { Object.defineProperty(navigator, 'onLine', { get: () => false }); window.dispatchEvent(new Event('offline')); });
    await screen.getByPlaceholder('Städte suchen...').fill('Valencia');

    await expect(screen.getByText('Valencia, Spanien')).toBeVisible();
  });

  test('says so when no city matches offline', async ({ map, browser, screen }) => {
    await browser.evaluate(() => { Object.defineProperty(navigator, 'onLine', { get: () => false }); window.dispatchEvent(new Event('offline')); });
    await screen.getByPlaceholder('Städte suchen...').fill('Xyzqwv');

    await expect(screen.getByText('Keine Ergebnisse')).toBeVisible();
  });
});

test.describe('places', () => {
  test('the wishlist filter shows only wishlist cities', async ({ map, browser, screen }) => {
    await screen.getByRole('button', 'Orte').tap();
    await browser.locator('#nav-wishlist').tap();

    const list = browser.locator('#places-list');
    await expect(list.getByRole('button')).toHaveCount(8);
    await expect(list.getByRole('button', /^Tokio/)).toBeVisible();
  });
});

test.describe('friends', () => {
  test.beforeEach(async ({ map, screen }) => {
    await screen.getByRole('button', 'Freunde').tap();
  });

  test('lists every friend', async ({ browser }) => {
    await expect(browser.locator('#friends-list .social-name')).toHaveText(['Jonas Becker', 'Mira Okafor', 'Elif Demir']);
  });

  test('lists every group', async ({ browser, screen }) => {
    await screen.getByRole('tab', 'Gruppen').tap();

    await expect(browser.locator('#groups-list .social-name')).toHaveText(['Interrail Sommer', 'WG Leipzig']);
  });
});

test.describe('settings', () => {
  test('switches the app to English', async ({ map, screen }) => {
    await screen.getByRole('button', 'Profil').nth(1).tap(); // the first one is the avatar
    await screen.getByText('English').tap();

    await expect(screen.getByRole('heading', 'Profile')).toBeVisible();
  });
});
