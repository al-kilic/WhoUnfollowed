import { expect, test } from '@playwright/test';

// The price is $9.99 a month or $69 a year, and Lifetime is no longer sold.
for (const [path, yearly, monthly] of [
  ['/pricing', 'Yearly', 'Monthly'],
  ['/es/pricing', 'Anual', 'Mensual'],
  ['/pt/pricing', 'Anual', 'Mensal'],
] as const) {
  test(`${path} shows the current prices and no Lifetime`, async ({ page }) => {
    await page.goto(path);
    const pro = page.locator('.plans .plan.hl');
    const price = pro.locator('.price');
    await page.getByRole('button', { name: monthly }).first().click();
    await expect(price).toContainText('9.99');
    await page.getByRole('button', { name: yearly }).first().click();
    await expect(price).toContainText('69');
    await expect(pro).toContainText('$5.75');
    await expect(page.locator('.plans .plan')).toHaveCount(2);
    await expect(page.locator('#hm')).not.toContainText(/lifetime|insider|14\.99|\$99/i);
  });
}

test('on a phone the page fits and the buy button asks for the chosen plan', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const plans: unknown[] = [];
  await page.route('**/api/stripe/checkout', async (route) => {
    plans.push(route.request().postDataJSON()?.billing);
    await route.fulfill({ status: 500, json: { error: 'test' } });
  });
  await page.goto('/pricing');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  // Both plan columns of the comparison table are on the screen.
  const box = await page.locator('.pr-tbl thead th').last().boundingBox();
  expect(box!.x + box!.width).toBeLessThanOrEqual(390);
  const buy = page.locator('.plans .plan.hl .pbtn');
  await page.getByRole('button', { name: 'Monthly' }).first().click();
  await buy.click();
  await expect.poll(() => plans.at(-1)).toBe('monthly');
  await expect(page.locator('.pr-err')).toBeVisible();
  await page.getByRole('button', { name: 'Yearly' }).first().click();
  await buy.click();
  await expect.poll(() => plans.at(-1)).toBe('yearly');
});
