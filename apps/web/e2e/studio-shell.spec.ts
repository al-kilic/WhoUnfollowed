import { expect, test, type Page } from '@playwright/test';
import { createUser, signIn, type Plan } from './helpers/db';

// Studio's frame: the upgrade sheet per plan, signing out from the sidebar,
// the Results default sort, and the phone layout (menu, tabs, row marks).

async function openSheet(page: Page) {
  // Ask coach is locked without Pro AI; its chip opens the one upgrade sheet.
  await page.goto('/app/ask');
  await page.locator('.s-top button.s-badge.acc').first().click();
  const sheet = page.getByRole('dialog');
  await expect(sheet).toBeVisible();
  return sheet;
}

const sheetCases: { plan: Plan; included: number; legacyNote: boolean }[] = [
  { plan: 'earlyLifetime', included: 2, legacyNote: false },
  { plan: 'legacy', included: 2, legacyNote: true },
  { plan: 'none', included: 0, legacyNote: false },
];

for (const c of sheetCases) {
  test(`upgrade sheet for ${c.plan}: Radar and compare marked as in the plan only when they are`, async ({ page, context }) => {
    const user = await createUser(c.plan);
    await signIn(context, user);
    const sheet = await openSheet(page);
    await expect(sheet.getByText('In your plan')).toHaveCount(c.included);
    await expect(sheet.getByText('You already have Pro.', { exact: false })).toHaveCount(c.legacyNote ? 1 : 0);
  });
}

test('the sidebar signs a member out', async ({ page, context }) => {
  const user = await createUser('none');
  await signIn(context, user);
  await page.goto('/app/results');
  await expect(page.locator('.s-acct b')).toHaveText(user.email);
  await page.locator('.s-sideft').getByRole('button', { name: 'Sign out' }).click();
  await page.waitForURL((u) => u.pathname === '/');
  await page.goto('/app/results');
  await expect(page.locator('.s-acct b')).toHaveText('Not signed in');
  expect((await context.cookies()).find((k) => k.name === 'auth_session' && k.value === user.sessionId)).toBeUndefined();
});

test('no sign-out button for a visitor without an account', async ({ page }) => {
  await page.goto('/app/results');
  await expect(page.locator('.s-sideft').getByRole('button', { name: 'Sign out' })).toHaveCount(0);
});

test('Results open newest first', async ({ page }) => {
  await page.goto('/app/results?sample=1');
  const sort = page.locator('.s-seg button').first();
  await expect(sort).toHaveAttribute('aria-pressed', 'true');
  await expect(sort).toHaveText(/Newest/);
  await sort.click();
  await expect(sort).toHaveText(/Oldest/);
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 360, height: 700 }, hasTouch: true, isMobile: true });

  test('the menu has its close button in the header, big rows, and locks the page', async ({ page }) => {
    await page.goto('/app/results?sample=1');
    await page.getByRole('button', { name: 'Open menu' }).click();
    const drawer = page.getByRole('dialog', { name: 'Open menu' });
    const close = drawer.locator('.s-side').getByRole('button', { name: 'Close menu' });
    await expect(close).toBeFocused();
    // It opens from the right edge, the side of the More button.
    await expect.poll(() => drawer.locator('.s-side').evaluate((el) => Math.round(el.getBoundingClientRect().right))).toBe(360);
    // Sub-pages live in each page's tabs, not in the phone menu.
    await expect(drawer.locator('.s-sub')).toBeHidden();
    for (const h of await drawer.locator('.s-ni').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height))) expect(h).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('hidden');
    await page.keyboard.press('Escape');
    await expect(drawer).toHaveCount(0);
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('');
  });

  test('every Results mark fits inside its row', async ({ page }) => {
    await page.goto('/app/results?sample=1');
    const row = page.locator('.s-rlist .s-rr').first();
    await expect(row).toBeVisible();
    const fit = await row.evaluate((r) => {
      const box = r.getBoundingClientRect();
      return [...r.querySelectorAll('.s-marks button')].map((b) => {
        const x = b.getBoundingClientRect();
        return x.width >= 40 && x.height >= 44 && x.left >= box.left - 1 && x.right <= box.right + 1;
      });
    });
    expect(fit).toEqual([true, true, true, true, true]);
  });

  test('the open section tab is scrolled into view', async ({ page }) => {
    await page.goto('/app/radar/people?sample=1');
    const bar = page.locator('.s-sn');
    const on = bar.locator('a.on');
    await expect(on).toHaveText(/People/);
    await expect.poll(() => on.evaluate((a) => {
      const x = a.getBoundingClientRect(), b = a.closest('.s-sn')!.getBoundingClientRect();
      return x.left >= b.left - 1 && x.right <= b.right + 1;
    })).toBe(true);
  });

  test('no page scrolls sideways', async ({ page }) => {
    await page.goto('/app/today?sample=1');
    for (const p of ['/app/today', '/app/results', '/app/history', '/app/radar', '/app/radar/people', '/app/ask', '/app/create', '/app/plan', '/app/plan/goals', '/app/you']) {
      await page.goto(p);
      await page.waitForLoadState('networkidle');
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), p).toBeLessThanOrEqual(0);
    }
  });
});

test.describe('Pro AI in the navigation', () => {
  test('a visitor sees a Pro AI chip on each locked page and the card opens the sheet', async ({ page }) => {
    await page.goto('/app/radar');
    const side = page.locator('.s-app > .s-side');
    // Ask, Create, Plan, plus Radar's Growth and People (Fixes has free fixes, no chip).
    await expect(side.locator('.s-propill')).toHaveCount(5);
    await side.getByRole('button', { name: /What Pro AI adds/ }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
  });

  test('a Pro AI member sees no chips and no card', async ({ page, context }) => {
    const user = await createUser('monthly');
    await signIn(context, user);
    await page.goto('/app/radar');
    const side = page.locator('.s-app > .s-side');
    await expect(side.locator('.s-acct small')).toHaveText('Pro AI');
    await expect(side.locator('.s-propill')).toHaveCount(0);
    await expect(side.locator('.s-procard')).toHaveCount(0);
  });
});

test.describe('phone tab bar', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('Today, Results, Radar, Coach and More at the bottom; Coach has its own switch', async ({ page }) => {
    await page.goto('/app/results?sample=1');
    const bar = page.locator('.s-bnav');
    await expect(bar).toBeVisible();
    await expect(bar.locator('a, button')).toHaveText(['Today', 'Results', 'Radar', 'Coach', 'More']);
    await expect(bar.getByRole('link', { name: 'Results' })).toHaveAttribute('aria-current', 'page');
    // The bar sits on the bottom edge and the page can scroll its last content above it.
    const box = await bar.boundingBox();
    expect(Math.round((box?.y ?? 0) + (box?.height ?? 0))).toBe(844);

    await bar.getByRole('link', { name: 'Coach' }).click();
    await page.waitForURL(/\/app\/ask/);
    const sw = page.locator('.s-cswitch');
    await expect(sw.getByRole('link', { name: 'Ask coach' })).toHaveAttribute('aria-current', 'page');
    await sw.getByRole('link', { name: 'Create' }).click();
    await page.waitForURL(/\/app\/create/);
    await expect(bar.getByRole('link', { name: 'Coach' })).toHaveAttribute('aria-current', 'page');

    await bar.getByRole('button', { name: 'Open menu' }).click();
    await expect(page.getByRole('dialog', { name: 'Open menu' })).toBeVisible();
  });

  test('a visitor sees Pro AI on the Coach tab', async ({ page }) => {
    await page.goto('/app/results');
    await expect(page.locator('.s-bnav .s-bnav-pro')).toHaveText('Pro AI');
  });

  test('the tab bar and coach switch stay off on desktop', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const p = await ctx.newPage();
    await p.goto('/app/ask?sample=1');
    await expect(p.locator('.s-bnav')).toBeHidden();
    await expect(p.locator('.s-cswitch')).toBeHidden();
    await ctx.close();
  });
});
