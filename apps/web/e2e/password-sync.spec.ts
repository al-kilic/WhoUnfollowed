import { expect, test, type Browser, type Page } from '@playwright/test';
import { hash } from '@node-rs/argon2';
import { BIG_ZIP } from './global-setup';
import { createUser, onboard, sql, type TestUser } from './helpers/db';
import { uploadFromHome } from './helpers/upload';

const FIRST = 'Sync-password-pass-1';
const SECOND = 'Sync-password-pass-2';

async function device(browser: Browser, user: TestUser, password: string): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  await page.goto('/login');
  await page.getByLabel('Email').fill(user.email);
  await page.getByRole('textbox', { name: 'Password' }).fill(password);
  await page.getByRole('button', { name: 'Log in' }).click();
  await page.waitForURL(/\/app/, { timeout: 30_000 });
  return page;
}

// Exports synced while paying must not lock a member out of their own password
// once the plan has ended.
test('a lapsed member with synced exports changes password; other devices are signed out', async ({ browser }) => {
  test.setTimeout(180_000);
  const user = await createUser('monthly');
  await onboard(user.id);
  await sql`update users set password_hash = ${await hash(FIRST, { memoryCost: 19456, timeCost: 2, parallelism: 1 })} where id = ${user.id}`;
  const stored = async () => (await sql`select md5(encrypted_blob) as h from cloud_snapshots where user_id = ${user.id} and deleted_at is null`).map((r) => r.h as string);

  const laptop = await device(browser, user, FIRST);
  await uploadFromHome(laptop, BIG_ZIP);
  await laptop.goto('/app/you');
  await laptop.getByRole('switch', { name: 'Keep my devices in sync' }).check();
  await expect.poll(async () => (await stored()).length, { timeout: 45_000 }).toBe(1);
  await device(browser, user, FIRST);
  const [before] = await stored();

  await sql`update profiles set subscription_status = 'none', current_period_end = now() - interval '2 days' where user_id = ${user.id}`;
  await laptop.goto('/app/you');
  await laptop.locator('#cp-current').fill(FIRST);
  await laptop.locator('#cp-new').fill(SECOND);
  await laptop.locator('#cp-confirm').fill(SECOND);
  await laptop.getByRole('button', { name: 'Change password' }).click();

  await expect(laptop.getByText('Password updated.')).toBeVisible({ timeout: 45_000 });
  expect((await stored())[0]).not.toBe(before);
  const [sessions] = await sql`select count(*)::int as n from sessions where user_id = ${user.id}`;
  expect(sessions?.n).toBe(1);
});
