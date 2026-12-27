import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

const store = 'https://apps.apple.com/de/app/travelmap/id6814927672';

test.describe('landing page', () => {
  test('switches from German to English', async ({ app, screen }) => {
    await app.open('/');
    await screen.getByRole('button', 'DE').tap();
    await screen.getByRole('button', 'EN').tap();

    await expect(screen.getByText('Your travels on a world map.')).toBeVisible();
    await expect(screen.getByText('Deine Reisen auf einer Weltkarte.')).toBeHidden();
  });

  test('every call to action leads to the App Store', async ({ app, browser }) => {
    await app.open('/');

    await expect(browser.locator('#store')).toHaveAttribute('href', store);
    await expect(browser.locator('.get')).toHaveAttribute('href', store);
    await expect(browser.locator('.more a')).toHaveAttribute('href', store);
    await expect(browser.locator('.landing .store')).toHaveAttribute('href', store);
  });

  test('an invite link explains how to accept it', async ({ app, screen }) => {
    await app.open('/map.html?token=e2e-test');

    await expect(screen.getByRole('heading', 'Du bist zu TravelMap eingeladen.')).toBeVisible();
  });

  test('an old bookmark of the web app shows no invite', async ({ app, browser, screen }) => {
    await app.open('/map.html');

    await expect(browser.locator('.farewell-only')).toBeVisible();
    await expect(screen.getByRole('heading', 'Du bist zu TravelMap eingeladen.')).toBeHidden();
  });

  test.each([['/privacy.html'], ['/support.html'], ['/sitemap.xml'], ['/robots.txt'], ['/.well-known/apple-app-site-association']])('serves %s', async (path, { request }) => {
    expect(await request.get(path)).toBeOK();
  });

  test('the update manifest names a valid version', async ({ request }) => {
    const manifest = await (await request.get('/app-version.json')).json();

    expect(manifest).toMatchObject({ latest: expect.stringMatching(/^\d+\.\d+\.\d+$/), minimum: expect.stringMatching(/^\d+\.\d+\.\d+$/) });
  });
});
