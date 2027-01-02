import { expect, test, type Page } from '@playwright/test';
import { createUser, signIn, sql } from './helpers/db';

// Pro AI is $9.99 a month or $59 a year, and it is the only thing sold: free is
// a link to the free check, Lifetime and the old Pro are gone.
const PAGES = [
  ['/pricing', /Yearly/, /Monthly/],
  ['/es/pricing', /Anual/, /Mensual/],
  ['/pt/pricing', /Anual/, /Mensal/],
] as const;

const buyButton = (page: Page) => page.locator('.pu-card .pu-btn');

for (const [path, yearly, monthly] of PAGES) {
  test(`${path} shows the current prices and sells only Pro AI`, async ({ page }) => {
    await page.goto(path);
    const card = page.locator('.pu-card');
    await expect(card).toHaveCount(1);
    await expect(page.getByRole('radio', { name: yearly })).toBeChecked();
    await expect(card).toContainText('$4.91');
    await expect(buyButton(page)).toContainText('$59');
    await page.getByRole('radio', { name: monthly }).check();
    await expect(buyButton(page)).toContainText('$9.99');
    await expect(page.locator('#pu-end')).toContainText('$9.99');
    await expect(page.locator('#hm')).not.toContainText(/lifetime|insider|14\.99|\$99|\$69/i);
  });

  test(`${path}: every block fits the window`, async ({ page }) => {
    for (const [width, height] of [[1440, 900], [1366, 660], [1024, 768], [390, 844], [390, 664], [360, 640]] as const) {
      await page.setViewportSize({ width, height });
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const tooBig = await page.evaluate(() => {
        const phone = innerWidth <= 860;
        const room = innerHeight - 62; // under the header
        const out: string[] = [];
        const need = (name: string, size: number, max: number) => { if (size > max + 1) out.push(`${name} ${Math.round(size)} > ${max}`); };
        const h = (sel: string) => document.querySelector(sel)!.getBoundingClientRect().height;
        need('sideways', document.documentElement.scrollWidth, innerWidth);
        need('buy button', document.querySelector('#pu-buy')!.getBoundingClientRect().bottom, innerHeight);
        need('card', h('.pu-card'), room);
        document.querySelectorAll('.pu-pick label').forEach((l) => need('plan option', l.scrollWidth, l.clientWidth));
        if (!phone) for (const s of ['.pu-hero', '.pu-features']) need(s, h(s), s === '.pu-hero' ? room : room - 72);
        const free = room - 72; // the buy bar covers the rest
        for (const s of ['.pu-deck', '.pu-compare']) need(s, h(s), free);
        document.querySelectorAll('.pu-deck article').forEach((a) => need(`cut off: ${a.className}`, a.scrollHeight, a.clientHeight));
        const all = [...document.querySelectorAll<HTMLDetailsElement>('.pu-faq details')];
        document.head.insertAdjacentHTML('beforeend', '<style>.pu-faq details::details-content{transition:none!important}</style>');
        all.forEach((d, i) => { all.forEach((x, k) => { x.open = k === i; }); need(`question ${i + 1}`, h('.pu-faq'), free); });
        return out;
      });
      expect(tooBig, `${width}x${height}`).toEqual([]);
    }
  });
}

test('the examples and the comparison answer to clicks', async ({ page }) => {
  await page.goto('/pricing');
  await page.getByRole('button', { name: /^Find out what to fix/ }).click();
  await expect(page.locator('.pu-fixes')).toBeVisible();
  await page.getByRole('button', { name: /^Ask the AI coach/ }).click();
  await page.getByRole('button', { name: 'Should I post more Reels?' }).click();
  await expect(page.locator('.pu-answer')).toContainText('410 saves');
  await page.getByRole('button', { name: /^Get 30 days of post ideas/ }).click();
  await page.getByRole('button', { name: 'Thursday, a carousel' }).first().click();
  await expect(page.locator('.pu-idea')).toContainText('My Sintra roll came out green, and the fix');
  await page.getByRole('link', { name: 'Start with the free check' }).click();
  await page.waitForURL((u) => u.pathname === '/');
});

test('on a phone every buy button asks for the chosen plan', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const plans: unknown[] = [];
  await page.route('**/api/stripe/checkout', async (route) => {
    plans.push(route.request().postDataJSON()?.billing);
    await route.fulfill({ status: 500, json: { error: 'test' } });
  });
  await page.goto('/pricing');
  await page.getByRole('radio', { name: /Monthly/ }).check();
  await buyButton(page).click();
  await expect.poll(() => plans).toEqual(['monthly']);
  await expect(page.locator('.pr-err')).toBeVisible();
  // The bar appears once the button has scrolled away, and leaves for the last call.
  const bar = page.locator('.pu-bar');
  await expect(bar).toBeHidden();
  await page.locator('#compare').scrollIntoViewIfNeeded();
  await expect(bar).toContainText('$9.99');
  await bar.getByRole('button').click();
  await expect.poll(() => plans).toEqual(['monthly', 'monthly']);
  await page.locator('#pu-end').scrollIntoViewIfNeeded();
  await expect(bar).toBeHidden();
  await page.getByRole('radio', { name: /Yearly/ }).check();
  await page.locator('#pu-end .pu-btn').click();
  await expect.poll(() => plans).toEqual(['monthly', 'monthly', 'yearly']);
});

// What each kind of member sees on the card.
for (const [plan, button, text] of [
  ['monthly', 'Manage billing', "You're on Pro AI"],
  ['legacy', 'Get Pro AI for $59', 'You keep your Pro features until your end date'],
  ['earlyLifetime', null, 'You are an Insider'],
  ['lifetimeAi', null, 'You are an Insider'],
  ['none', 'Get Pro AI for $59', 'Upgrade to Pro AI'],
] as const) {
  test(`a ${plan} member sees the right card`, async ({ page, context }) => {
    await signIn(context, await createUser(plan, { createdAt: new Date('2027-02-01T00:00:00Z') }));
    await page.goto('/pricing');
    await expect(page.locator('.pu-top')).toContainText(text);
    if (button) await expect(buyButton(page)).toHaveText(button);
    else await expect(buyButton(page)).toHaveCount(0);
    // Only people who can buy get the other buy buttons.
    await expect(page.locator('#pu-end')).toHaveCount(button?.startsWith('Get') ? 1 : 0);
    if (plan !== 'monthly') await expect(page.locator('.pu-top')).not.toContainText("You're on Pro AI");
  });
}

// Accounts made before the offer, never subscribed: $4.99 first, then $9.99.
for (const plan of ['none', 'legacy'] as const) {
  test(`an existing ${plan} account is offered its first month for $4.99`, async ({ page, context }) => {
    await signIn(context, await createUser(plan, { createdAt: new Date('2026-12-20T00:00:00Z') }));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/pricing');
    await expect(page.getByRole('radio', { name: /Monthly/ })).toBeChecked();
    await expect(buyButton(page)).toHaveText('Get Pro AI for $4.99');
    await expect(buyButton(page)).toBeInViewport({ ratio: 1 });
    await expect(page.locator('.pu-card .pu-note')).toContainText('Then $9.99 a month');
    await expect(page.locator('#pu-end p')).toContainText('Then $9.99 a month');
    await page.getByRole('radio', { name: /Yearly/ }).check();
    await expect(buyButton(page)).toHaveText('Get Pro AI for $59');
  });
}

test('someone who subscribed before does not get the first month again', async ({ page, context }) => {
  const user = await createUser('monthly', { createdAt: new Date('2026-12-20T00:00:00Z') });
  await sql`update profiles set subscription_status = 'cancelled', current_period_end = now() - interval '1 day' where user_id = ${user.id}`;
  await signIn(context, user);
  await page.goto('/pricing');
  await page.getByRole('radio', { name: /Monthly/ }).check();
  await expect(buyButton(page)).toHaveText('Get Pro AI for $9.99');
  await expect(page.locator('.pu-top')).not.toContainText('$4.99');
});

test('See all features scrolls to them, and a buy button is on screen from there to the footer', async ({ page }) => {
  for (const [width, height] of [[1440, 900], [1366, 660], [390, 844]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto('/pricing');
    const bar = page.locator('.pu-bar');
    await expect(bar).toBeHidden();
    await page.getByRole('link', { name: 'See all features' }).click();
    await expect(page.locator('#pu-features-h')).toBeInViewport();
    for (const block of ['#features', '#compare', '.pu-faq', 'footer']) {
      await page.locator(block).last().evaluate((el) => el.scrollIntoView({ block: el.tagName === 'FOOTER' ? 'end' : 'center', behavior: 'instant' }));
      // The bar, or the last call's own button when that is what you are looking at.
      await expect.poll(() => page.evaluate(() => [...document.querySelectorAll('.pu-bar.on .pu-btn, #pu-end .pu-btn')].some((b) => {
        const r = b.getBoundingClientRect();
        return r.top + r.height * 0.4 >= 61 && r.bottom <= innerHeight;
      })), { message: `${block} at ${width}x${height}` }).toBe(true);
      if (block !== 'footer') await expect(bar.getByRole('button')).toBeInViewport({ ratio: 1 });
    }
  }
});
