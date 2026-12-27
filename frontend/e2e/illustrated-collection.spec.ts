import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const collection = '/?collection=illustrated&lang=';
const painted = '.word-collection [data-visual-detail="painted"]';

test('a public word plays once when it comes into view, and again from the mouse or the keyboard', async ({ page }) => {
  await page.goto(collection + 'es');
  const scene = page.locator('[data-visual-id="weather.sun"]');
  await expect(page.locator('.word-collection button.atelier-trigger')).toHaveCount(14);
  await scene.scrollIntoViewIfNeeded();
  await expect(scene).toHaveAttribute('data-playing', '');
  await expect(scene).not.toHaveAttribute('data-playing', '', { timeout: 14000 });
  await scene.hover();
  await expect(scene).toHaveAttribute('data-playing', '');
  await expect(scene).not.toHaveAttribute('data-playing', '', { timeout: 14000 });
  const button = page
    .locator('button.atelier-trigger')
    .filter({ has: page.locator('[data-visual-id="weather.sun"]') });
  await button.press('Enter');
  await expect(scene).toHaveAttribute('data-playing', '');
  await expect(scene.locator('video')).toHaveJSProperty('muted', true);
  await expect(scene).toHaveAttribute('data-clip', 'ready');
  await expect(scene).not.toHaveAttribute('data-playing', '', { timeout: 14000 });
  await expect
    .poll(() => scene.evaluate((el) => el.getAnimations({ subtree: true }).length), { timeout: 6000 })
    .toBe(0);
});

test('read-only samples handle reduced motion, Hebrew, examples and both palettes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(collection + 'he');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator(painted)).toHaveCount(14);
  await expect(page.locator('.atelier-trigger')).toHaveCount(0);
  await page.locator('summary').first().click();
  await expect(page.locator('details p').first()).toBeVisible();
  for (let i = 0; i < 2; i++) {
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth))
      .toBeLessThanOrEqual(1);
    expect(
      await page.locator('.word-collection').evaluate((el) => el.getAnimations({ subtree: true }).length),
    ).toBe(0);
    if (test.info().project.name === 'desktop-1440') {
      const scan = await new AxeBuilder({ page })
        .include('.word-collection')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze();
      expect(scan.violations).toEqual([]);
    }
    await page.locator('.collection-theme').click();
  }
});

test.describe('Uncached catalog request', () => {
  // An installed worker serves the bundled dictionary from its public cache.
  // Bypass that cache in this test alone so the 503 reaches the recovery UI.
  test.use({ serviceWorkers: 'block' });

  test('a missing public dictionary can be retried without an account', async ({ page }) => {
    const path = '**/content/starter-dictionary-v2.8.json';
    await page.route(path, (route) => route.fulfill({ status: 503, body: 'Unavailable' }));
    await page.goto(collection + 'en');
    await expect(page.getByRole('alert')).toContainText('could not be loaded');
    await page.unroute(path);
    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(page.locator(painted)).toHaveCount(14);
  });
});

test('the second volume keeps its gestures and language without replacing the first', async ({ page }) => {
  await page.goto(collection + 'es');
  await page.locator('.collection-chapter a').click();
  await expect(page.locator(painted)).toHaveCount(12);
  const dog = page.locator('[data-visual-id="nature.dog"]');
  await expect(dog).toBeVisible();
  await page.locator('.atelier-trigger').filter({ has: dog }).press('Space');
  await expect(dog).toHaveAttribute('data-playing', '');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('.word-collection nav a[lang="he"]').click();
  await expect(page.locator('.word-collection')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator(painted)).toHaveCount(12);
  await expect(page.locator('.atelier-trigger')).toHaveCount(0);
  await expect(dog).toBeVisible();
  await page.locator('.collection-chapter a').click();
  await expect(page.locator(painted)).toHaveCount(14);
});

test('the home lesson defers its artwork until selected and preserves Hebrew', async ({ page }) => {
  const parts: string[] = [];
  page.on('request', (request) => {
    if (/\/art-direction\/words\/home\.(?!key)/.test(request.url())) parts.push(request.url());
  });
  await page.goto(collection + 'es');
  await expect(page.locator(painted)).toHaveCount(14);
  expect(parts).toHaveLength(0);
  await page.locator('.collection-shelf a').click();
  await expect(page.locator(painted)).toHaveCount(12);
  expect(parts.length).toBeGreaterThan(0);
  await page.locator('.atelier-trigger').first().press('Enter');
  await expect(page.locator(painted).first()).toHaveAttribute('data-playing', '');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('nav a[lang="he"]').click();
  await expect(page.locator('.word-collection')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator(painted)).toHaveCount(12);
  await expect(page.locator('.atelier-trigger')).toHaveCount(0);
  await page.locator('summary').first().click();
  await expect(page.locator('details p').first()).toBeVisible();
});

test('the drawn collection keeps its finite scroll gesture and a distinct keyboard gesture', async ({ page }) => {
  await page.goto(collection + 'es&art=drawn');
  const scene = page.locator('[data-visual-id="weather.sun"]');
  await expect(page.locator('.word-collection button.atelier-trigger')).toHaveCount(14);
  await scene.scrollIntoViewIfNeeded();
  await expect(scene).toHaveAttribute('data-exploring', '');
  await expect(scene.locator('.atelier-rays')).toHaveCSS('animation-name', 'atelierTurn');
  const button = page
    .locator('button.atelier-trigger')
    .filter({ has: page.locator('[data-visual-id="weather.sun"]') });
  await button.press('Enter');
  await expect(scene).toHaveAttribute('data-activated', '');
  await expect(scene.locator('.atelier-rays')).toHaveCSS('animation-name', 'atelierSpin');
  await button.press('Space');
  await expect(scene).not.toHaveAttribute('data-activated', '', { timeout: 3000 });
  await expect
    .poll(() => scene.evaluate((el) => el.getAnimations({ subtree: true }).length), { timeout: 6000 })
    .toBe(0);
});
