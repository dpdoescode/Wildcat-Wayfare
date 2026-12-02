import { expect, test } from '@playwright/test';
import { seedSampleData, signIn } from './fixtures';

test.beforeEach(async () => {
  await seedSampleData();
});

test('people staying on campus find each other, with shared interests first', async ({ page }) => {
  await signIn(page, 'mei');
  await expect(page.getByText('Staying on campus · 2 other students will be there too')).toBeVisible();
  await page.getByRole('link', { name: /See who’s around/ }).click();

  const people = page.getByRole('article');
  // Sam shares three interests with Mei, Lena one; the team account is hidden from the page.
  await expect(people).toHaveCount(2);
  await expect(people.first()).toHaveAccessibleName('Sam Patel');
  await expect(people.first().getByRole('link', { name: 'Say hi' })).toHaveAttribute('href', /^mailto:sam@u\.northwestern\.edu/);

  await page.getByRole('button', { name: 'Everyone' }).click();
  await page.getByLabel('Search').fill('madison');
  await expect(page.getByRole('article')).toHaveCount(2);
});

test('joining a plan puts it under Your plans and opens an email to the group', async ({ page }) => {
  await signIn(page, 'mei');
  const chicago = page.getByRole('article', { name: 'Deep dish and the Art Institute' });
  await expect(chicago).toContainText('Hosted by Sam Patel');
  await expect(chicago).toContainText('You’re both into Movies, Exploring Chicago');
  await expect(chicago).toContainText('4 spots left');
  await chicago.getByRole('button', { name: 'I’m in' }).click();

  const yours = page.getByRole('region', { name: 'Your plans' });
  await expect(yours.getByRole('article', { name: 'Deep dish and the Art Institute' })).toContainText('You’re going');
  await expect(yours.getByRole('link', { name: 'email the group' })).toHaveAttribute('href', /sam@u\.northwestern\.edu/);

  await page.getByRole('button', { name: 'Trip away' }).click();
  await expect(page.getByRole('region', { name: 'Join a plan' }).getByRole('article')).toHaveCount(1);
});

test('a host starts a plan, cancels another, and the people going are told', async ({ page, browser }) => {
  await signIn(page, 'sam');
  await page.getByRole('link', { name: 'Start a plan' }).click();
  await page.getByLabel('What').fill('Board games');
  const day = await page.getByLabel('Day').getAttribute('min');
  await page.getByLabel('Day').fill(day!);
  await page.getByRole('button', { name: 'Post plan' }).click();
  await expect(page.getByText('“Board games” is posted.')).toBeVisible();
  await expect(page.getByText('Today · Nobody has joined yet')).toBeVisible();

  page.on('dialog', (d) => d.accept());
  await page.getByRole('article', { name: 'Movie night' }).getByRole('button', { name: 'Cancel plan' }).click();
  await expect(page.getByText('You cancelled this plan.')).toBeVisible();

  const lena = await browser.newPage();
  await signIn(lena, 'lena');
  await expect(lena.getByRole('alert')).toHaveText('The host cancelled this plan.');
});
