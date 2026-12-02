import { expect, test, type Page } from '@playwright/test';
import { allPages } from './pages';

/**
 * Photo rules: a photo never shows twice on the same page, and appears on at most two pages
 * (a home card may reuse the photo that opens the page it leads to, as a visual link).
 * A component that rotates several photos in one place counts as a single slot.
 */
const MAX_PAGES_PER_PHOTO = 2;

async function photoSlots(page: Page) {
  return page.$$eval('img', imgs => {
    const slots = new Map<Element, Set<string>>();
    for (const img of imgs) {
      const id = img.getAttribute('src')?.match(/site\/[a-z0-9/_-]+/)?.[0];
      if (!id) continue;
      const slot = img.closest('[data-photo-slot]') ?? img;
      if (!slots.has(slot)) slots.set(slot, new Set());
      slots.get(slot)!.add(id);
    }
    return [...slots.values()].map(ids => [...ids]);
  });
}

test.describe('photos', () => {
  // Same content on both layouts: once is enough
  test.skip(({ isMobile }) => isMobile);

  const spanish = allPages.filter(p => p.lang === 'es');

  test('never repeat on a page and appear on at most two pages', async ({
    page,
  }) => {
    const pagesOf = new Map<string, string[]>();
    for (const { path } of spanish) {
      await page.goto(path);
      const slots = await photoSlots(page);
      const count = new Map<string, number>();
      for (const id of slots.flat()) count.set(id, (count.get(id) ?? 0) + 1);
      const repeated = [...count].filter(([, n]) => n > 1).map(([id]) => id);
      expect(repeated, `repeated on ${path}`).toEqual([]);
      for (const id of count.keys())
        pagesOf.set(id, [...(pagesOf.get(id) ?? []), path]);
    }
    const overused = [...pagesOf].filter(
      ([, paths]) => paths.length > MAX_PAGES_PER_PHOTO
    );
    expect(overused, 'photos on too many pages').toEqual([]);
  });
});

// Regression: an entrance animation paused by the motion control (paused from the start with
// "reduce motion") left the hero photos at opacity 0
test.describe('page hero', () => {
  for (const { path } of allPages) {
    test(`${path} shows its scene with motion paused`, async ({ page }) => {
      await page.goto(path);
      const scene = page.locator('[aria-labelledby="page-title"] img').first();
      if ((await scene.count()) === 0) return; // pages without a photo scene
      await expect
        .poll(() =>
          scene.evaluate(img => {
            // Opacity of every ancestor (the photo's own fade-in depends on the network)
            let opacity = 1;
            for (let e = img.parentElement; e; e = e.parentElement)
              opacity *= Number(getComputedStyle(e).opacity);
            return opacity;
          })
        )
        .toBeGreaterThan(0.99);
    });
  }
});
