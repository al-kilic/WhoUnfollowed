import { expect, test } from '@playwright/test';

test('Coach in the menu opens the coach page', async ({ page }) => {
  await page.goto('/');
  await page.locator('header').getByRole('link', { name: /^Coach/ }).first().click();
  await expect(page).toHaveURL(/\/instagram-coach$/);
});

test('the coach page answers questions and keeps a Pro AI button on screen', async ({ page }) => {
  for (const [width, height] of [[1440, 900], [390, 844], [360, 640]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto('/instagram-coach');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.getByRole('button', { name: 'Should I post more Reels?' }).click();
    await expect(page.locator('.pu-answer')).toContainText('410 saves');
    const box = page.locator('.cp-box');
    const size = (await box.boundingBox())!.height;
    await box.getByRole('button', { name: 'Create' }).click();
    await box.getByRole('button', { name: 'Check this before you load your next roll.' }).click();
    await expect(box.locator('.cp-post')).toContainText('Check this before you load your next roll.');
    expect(Math.abs((await box.boundingBox())!.height - size), `create at ${width}`).toBeLessThan(2);
    await box.getByRole('button', { name: 'Reminders' }).click();
    await expect(box.getByText('Time to check who left')).toBeVisible();
    expect(Math.abs((await box.boundingBox())!.height - size), `reminders at ${width}`).toBeLessThan(2);
    await expect(box.locator('.cp-post')).toBeHidden();
    const bar = page.locator('.pu-bar');
    for (const block of ['.cp-steps', '.cp-stay', '.cp-why', '.cp-sees', '#faq']) {
      await page.locator(block).evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await expect(bar.getByRole('link', { name: 'Get Pro AI for $9.99 a month' }), `${block} at ${width}`).toBeInViewport({ ratio: 1 });
    }
  }
  await page.locator('.pu-bar').getByRole('link').click();
  await expect(page).toHaveURL(/\/pricing\?plan=monthly$/);
  await expect(page.locator('#pu-buy')).toHaveText('Get Pro AI for $9.99');
});
