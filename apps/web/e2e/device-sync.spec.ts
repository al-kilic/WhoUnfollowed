import { expect, test, type Browser, type Page } from '@playwright/test';
import { hash } from '@node-rs/argon2';
import { BIG_ZIP } from './global-setup';
import { createUser, onboard, sql, type TestUser } from './helpers/db';
import { uploadFromHome } from './helpers/upload';

const PASSWORD = 'Sync-journey-pass-1';

// A real login: the sync key is derived from the password in the browser.
async function device(browser: Browser, user: TestUser, size = { width: 1280, height: 900 }): Promise<Page> {
  const context = await browser.newContext({ viewport: size });
  const page = await context.newPage();
  await page.goto('/login');
  await page.getByLabel('Email').fill(user.email);
  await page.getByRole('textbox', { name: 'Password' }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Log in' }).click();
  await page.waitForURL(/\/app/, { timeout: 30_000 });
  return page;
}

const exportsStored = async (userId: string) => (await sql`select id from cloud_snapshots where user_id = ${userId} and deleted_at is null`).length;
const marksRevision = async (userId: string) => Number((await sql`select revision from cloud_marks where user_id = ${userId}`)[0]?.revision ?? 0);
const row = (page: Page, name: string) => page.getByRole('group', { name: `@${name}` });

test('exports, marks and deletes travel between a laptop and a phone', async ({ browser }) => {
  test.setTimeout(180_000);
  const user = await createUser('monthly');
  await onboard(user.id);
  await sql`update users set password_hash = ${await hash(PASSWORD, { memoryCost: 19456, timeCost: 2, parallelism: 1 })} where id = ${user.id}`;

  const laptop = await device(browser, user);
  await uploadFromHome(laptop, BIG_ZIP);

  // Off until switched on: nothing leaves by itself.
  await laptop.goto('/app/you');
  const toggle = laptop.getByRole('switch', { name: 'Keep my devices in sync' });
  await expect(toggle).not.toBeChecked();
  expect(await exportsStored(user.id)).toBe(0);
  await toggle.check();
  await expect.poll(() => exportsStored(user.id), { timeout: 30_000 }).toBe(1);

  // The phone has nothing uploaded and still opens with the export.
  const phone = await device(browser, user, { width: 390, height: 844 });
  await phone.goto('/app/results');
  await expect(row(phone, 'noback_129')).toBeVisible({ timeout: 30_000 });
  expect(await exportsStored(user.id)).toBe(1);

  // The key stays after the tab is gone.
  const context = phone.context();
  await phone.close();
  const reopened = await context.newPage();
  await reopened.goto('/app/results');
  await expect(row(reopened, 'noback_129')).toBeVisible();
  await expect(reopened.getByRole('textbox', { name: 'Account password' })).toHaveCount(0);

  // A mark made on the phone shows on the laptop, and so does taking it off.
  const before = await marksRevision(user.id);
  await row(reopened, 'noback_129').getByRole('button', { name: 'Keep' }).click();
  await expect.poll(() => marksRevision(user.id), { timeout: 30_000 }).toBeGreaterThan(before);
  await laptop.goto('/app/results');
  await expect(row(laptop, 'noback_129').getByRole('button', { name: 'Keep' })).toHaveAttribute('aria-pressed', 'true', { timeout: 30_000 });
  const marked = await marksRevision(user.id);
  await row(laptop, 'noback_129').getByRole('button', { name: 'Keep' }).click();
  await expect.poll(() => marksRevision(user.id), { timeout: 30_000 }).toBeGreaterThan(marked);
  await reopened.reload();
  await expect(row(reopened, 'noback_129').getByRole('button', { name: 'Keep' })).toHaveAttribute('aria-pressed', 'false', { timeout: 30_000 });

  // Deleting on the phone removes it from the laptop and empties the server copy.
  await reopened.goto('/app/history');
  await reopened.getByRole('button', { name: /^Delete / }).first().click();
  await expect(reopened.getByText('Delete from all your devices?')).toBeVisible();
  await reopened.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect.poll(() => exportsStored(user.id), { timeout: 30_000 }).toBe(0);
  const [left] = await sql`select length(encrypted_blob) as bytes from cloud_snapshots where user_id = ${user.id}`;
  expect(Number(left?.bytes)).toBe(0);
  await laptop.goto('/app/results');
  await expect(row(laptop, 'noback_129')).toHaveCount(0, { timeout: 30_000 });
  expect(await exportsStored(user.id)).toBe(0);
});
