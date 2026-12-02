import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { allPages } from './pages';

/**
 * Automated WCAG 2.2 A/AA scan of every page in both languages, on desktop and mobile.
 * Axe finds about 57% of issues by volume (Deque 2021, the vendor's own data); the rest
 * (keyboard flow, meaning of alt texts, reading order) still needs a manual review.
 */
for (const { path } of allPages) {
  test(`no WCAG A/AA violations on ${path}`, async ({ page }) => {
    await page.goto(path);
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    const summary = violations.map(
      v =>
        `${v.id} (${v.impact}): ${v.help}\n` +
        v.nodes.map(n => `    ${n.target.join(' ')}`).join('\n')
    );
    expect(summary, summary.join('\n')).toEqual([]);
  });
}
