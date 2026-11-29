import { expect, test } from '@playwright/test';

// The homepage's phone menu: the main links first and in a fixed order, How it
// works and the guides folded away, the whole menu on one phone screen.
test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

test('the phone menu leads with the main links and folds the rest', async ({ page }) => {
  await page.goto('/');
  await page.locator('button.burger').click();
  const menu = page.locator('#mnav');
  await expect(menu).toBeVisible();
  await expect(menu.locator('.m-main > a')).toHaveText([/^Coach\s*Pro AI$/i, 'Pricing', /^Open Studio/, /^GitHub/, 'Sign in']);

  // How it works and Guides start closed; the guides list has no second Privacy.
  const more = menu.locator('details.m-more');
  await expect(more).toHaveCount(2);
  for (const d of await more.all()) await expect(d).not.toHaveAttribute('open', '');
  await expect(menu.getByRole('link', { name: 'Instagram Unfollowers' })).toBeHidden();
  await more.nth(1).locator('summary').click();
  await expect(menu.getByRole('link', { name: 'Instagram Unfollowers' })).toBeVisible();
  await expect(more.nth(1).getByRole('link', { name: /^Privacy/ })).toHaveCount(0);

  // Closed, the menu fits the screen below the header.
  await more.nth(1).locator('summary').click();
  expect(await menu.evaluate((el) => el.scrollHeight <= el.clientHeight)).toBe(true);

  await menu.getByRole('link', { name: 'Pricing' }).click();
  await page.waitForURL(/\/pricing$/);
});
