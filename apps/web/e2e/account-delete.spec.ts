import { expect, test } from '@playwright/test';
import { createUser, signIn, sql } from './helpers/db';

// You > Settings: deleting the account takes a 3-second hold. A short press
// does nothing; a full hold removes the account and signs the member out.
// (The deletion also reports plan and age to analytics and Telegram, which
// are off on the e2e server; lib/accountDeleted.test.ts covers that part.)
test('a short press keeps the account, a full hold deletes it', async ({ page, context }) => {
  const user = await createUser('none');
  await signIn(context, user);
  await page.goto('/app/you');
  const hold = page.locator('button.s-hold');
  await hold.scrollIntoViewIfNeeded();
  const box = await hold.boundingBox();
  if (!box) throw new Error('no delete button');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);

  await page.mouse.down();
  await page.waitForTimeout(800);
  await page.mouse.up();
  await page.waitForTimeout(500);
  expect(await sql`select 1 from users where id = ${user.id}`).toHaveLength(1);

  await page.mouse.down();
  await page.waitForURL((u) => u.pathname === '/', { timeout: 15_000 });
  await page.mouse.up();
  expect(await sql`select 1 from users where id = ${user.id}`).toHaveLength(0);
  expect(await sql`select 1 from sessions where user_id = ${user.id}`).toHaveLength(0);
  expect(await page.evaluate(() => localStorage.getItem('wu.syncSignedOut'))).toBe('1');
});
