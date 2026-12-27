import { expect, test, type Page } from '@playwright/test';
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { createUser, onboard, signIn } from './helpers/db';
import { uploadFromHome } from './helpers/upload';
import { FIXTURES } from './global-setup';

const DAY = 86_400;
const NOW = Math.floor(Date.now() / 1000);

// Two exports a month apart: one friend you still follow and one fan leave.
async function zipOf(name: string, daysAgo: number, followers: string[], following: string[]): Promise<string> {
  const requireFromCore = createRequire(path.join(FIXTURES, '..', '..', '..', '..', 'packages', 'core', 'package.json'));
  type Zip = { file(n: string, d: string): void; generateAsync(o: { type: 'nodebuffer' }): Promise<Buffer> };
  const JSZip = requireFromCore('jszip') as new () => Zip;
  const zip = new JSZip();
  const entry = (u: string) => ({ title: u, media_list_data: [], string_list_data: [{ href: `https://www.instagram.com/${u}`, value: u, timestamp: NOW - 400 * DAY }] });
  const dir = 'connections/followers_and_following';
  zip.file(`${dir}/followers_1.json`, JSON.stringify(followers.map(entry)));
  zip.file(`${dir}/following.json`, JSON.stringify({ relationships_following: following.map(entry) }));
  const date = new Date((NOW - daysAgo * DAY) * 1000).toISOString().slice(0, 10);
  const file = path.join(FIXTURES, `instagram-${name}-${date}-x.zip`);
  writeFileSync(file, await zip.generateAsync({ type: 'nodebuffer' }));
  return file;
}

const stay = Array.from({ length: 30 }, (_, i) => `stay_${i}`);

async function twoExports(page: Page): Promise<void> {
  await uploadFromHome(page, await zipOf('old', 40, [...stay, 'quiet_friend', 'old_fan'], [...stay, 'quiet_friend']));
  await uploadFromHome(page, await zipOf('new', 1, stay, [...stay, 'quiet_friend']));
}

test('Why they left sorts who went, and names them for Pro AI', async ({ page, context }) => {
  const user = await createUser('monthly');
  await onboard(user.id);
  await signIn(context, user);
  await twoExports(page);
  await page.goto('/app/radar/why');
  await expect(page.getByRole('heading', { name: '2 people unfollowed you' })).toBeVisible();
  await expect(page.getByRole('link', { name: '@quiet_friend' })).toBeVisible();
  await page.getByRole('button', { name: /You never followed them/ }).click();
  await expect(page.getByRole('link', { name: '@old_fan' })).toBeVisible();
  await expect(page.getByRole('link', { name: '@quiet_friend' })).toHaveCount(0);
});

test('a free member sees the counts and no names', async ({ page, context }) => {
  const user = await createUser('none');
  await onboard(user.id);
  await signIn(context, user);
  await twoExports(page);
  await page.goto('/app/radar/why');
  await expect(page.getByRole('heading', { name: '2 people unfollowed you' })).toBeVisible();
  await expect(page.getByText('quiet_friend')).toHaveCount(0);
  await expect(page.getByText(/comes with Pro AI/)).toBeVisible();
});

test('one export: says what is missing', async ({ page }) => {
  await uploadFromHome(page, await zipOf('only', 1, stay, stay));
  await page.goto('/app/radar/why');
  await expect(page.getByRole('heading', { name: 'One more export and this fills in' })).toBeVisible();
});

// The stretched profile link once covered the whole card, so every tap opened
// the last person listed.
test('a tap on a row opens that person, and the mark button stays a button', async ({ page, context }) => {
  const user = await createUser('monthly');
  await onboard(user.id);
  await signIn(context, user);
  await twoExports(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/app/radar/why');
  const rows = page.locator('.s-why-row');
  await expect(rows).toHaveCount(2);
  for (const row of await rows.all()) {
    const under = (selector: string) => row.locator(selector).evaluate((el) => {
      el.scrollIntoView({ block: 'center' });
      const box = el.getBoundingClientRect();
      const top = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
      return top?.closest('a')?.getAttribute('href') ?? top?.closest('button')?.getAttribute('aria-pressed');
    });
    const name = (await row.locator('b').innerText()).slice(1);
    expect(await under('a b')).toBe(`https://www.instagram.com/${name}`);
    expect(await under('.s-why-mark')).toBe('false');
  }
});
