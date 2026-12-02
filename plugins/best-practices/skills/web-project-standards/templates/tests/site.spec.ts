import { expect, test } from '@playwright/test';
import { href } from '../src/i18n/routes';
import { allPages } from './pages';

for (const { lang, page: pageId, path } of allPages) {
  test.describe(path, () => {
    test('declares its language and links to the other version', async ({
      page,
    }) => {
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      for (const other of ['es', 'en'] as const) {
        await expect(
          page.locator(`link[rel="alternate"][hreflang="${other}"]`)
        ).toHaveAttribute('href', new RegExp(`${href(pageId, other)}$`));
      }
      await expect(
        page.locator('link[rel="alternate"][hreflang="x-default"]')
      ).toHaveAttribute('href', new RegExp(`${href(pageId, 'es')}$`));
    });

    test('has a single h1 and no horizontal scroll', async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('h1')).toHaveCount(1);
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth
      );
      expect(overflow, 'page is wider than the screen').toBeLessThanOrEqual(0);
    });
  });
}

test('the first Tab reaches the skip link, which jumps to the content', async ({
  page,
}) => {
  await page.goto('/es/');
  await page.keyboard.press('Tab');
  const skip = page.locator('.skip-link');
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await expect(skip).toHaveAttribute('href', '#main-content');
  await expect(page.locator('main#main-content')).toHaveCount(1);
});

test('the language switch keeps the visitor on the same page', async ({
  page,
  isMobile,
}) => {
  await page.goto('/es/colegios/');
  if (isMobile) await page.getByRole('button', { name: 'Menú' }).click();
  await page.getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(/\/en\/schools\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('the root sends visitors to the Spanish site', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/es\/$/);
});

test('unknown URLs get the bilingual 404', async ({ page }) => {
  const response = await page.goto('/es/no-existe/');
  expect(response?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText([
    'No encontramos esta página',
    "We couldn't find this page",
  ]);
});
