import { expect, test } from '@playwright/test';
import { openWorkspace, type TestLocale } from './fixtures';

// Issue #110 acceptance: the Today card renders the Hebrew sentence RTL with
// lang="he" in every interface language, checked on the mobile-390 project.
const TITLES: Record<TestLocale, string> = {
  en: 'Phrase of the day',
  es: 'Frase del día',
  he: 'משפט היום',
};

test.describe('phrase of the day on Today', () => {
  for (const locale of ['en', 'es', 'he'] as TestLocale[]) {
    test(`${locale} shows the Hebrew phrase RTL with five glossary words at 390px`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name !== 'mobile-390', 'This is the focused phone regression.');
      await openWorkspace(page, { locale });

      const card = page.locator('.phrase-of-the-day');
      await card.scrollIntoViewIfNeeded();
      await expect(card).toBeVisible();
      await expect(card.getByRole('heading', { name: TITLES[locale] })).toBeVisible();

      const sentence = card.locator('.phrase-of-the-day__sentence');
      await expect(sentence).toHaveAttribute('lang', 'he');
      await expect(sentence).toHaveAttribute('dir', 'rtl');
      await expect(sentence).toContainText(/[֐-׿]/);

      const entries = card.locator('.phrase-of-the-day__glossary li');
      await expect(entries).toHaveCount(5);
      for (let index = 0; index < 5; index += 1) {
        const hebrew = entries.nth(index).locator('strong');
        await expect(hebrew).toHaveAttribute('lang', 'he');
        await expect(hebrew).toHaveAttribute('dir', 'rtl');
      }

      const dimensions = await page.evaluate(() => ({
        clientWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
      }));
      expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth + 1);

      const box = await card.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.x).toBeGreaterThanOrEqual(-1);
      expect(box!.x + box!.width).toBeLessThanOrEqual(391);
    });
  }
});
