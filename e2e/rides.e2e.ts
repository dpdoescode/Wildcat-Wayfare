import { expect, test } from '@playwright/test';
import { openRides, seedSampleData, signIn } from './fixtures';

test.beforeEach(async () => {
  await seedSampleData();
});

test('a new student says where they will be over break before seeing anything', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(async ({ path }) => {
    const { signInToEmulator } = await import(path);
    await signInToEmulator('newbie@u.northwestern.edu', 'Casey New');
  }, { path: '/e2e/emulator-auth.ts' });

  await expect(page.getByRole('heading', { name: 'What does your break look like?' })).toBeVisible();
  await expect(page.getByLabel('Name')).toHaveValue('Casey New');
  await page.getByLabel('Year').selectOption('First-year');
  await page.getByLabel('Major').fill('History');
  await page.getByLabel('Over break I’m…').selectOption('home');
  await page.getByLabel('Home city').fill('Detroit, MI');
  await page.getByRole('button', { name: 'Music' }).click();
  await page.getByRole('button', { name: 'Find people' }).click();
  await expect(page.getByRole('heading', { name: 'Break plans' })).toBeVisible();
  await expect(page.getByText('Going home to Detroit, MI · 1 other student will be there too')).toBeVisible();
});

test('riders see who is driving, join at a fixed price, and can reach the car', async ({ page }) => {
  await signIn(page, 'mei');
  await openRides(page);
  const madison = page.getByRole('article', { name: 'Evanston to Madison, WI' });
  await expect(madison).toContainText('Driven by Jordan Ruiz');
  await expect(madison).toContainText('Verified NU student');
  await expect(madison).toContainText('Junior · Economics');
  await expect(madison).toContainText('Gray Honda Civic');
  await expect(madison).toContainText('$15');

  await madison.getByRole('button', { name: 'Join ride' }).click();
  const yours = page.getByRole('region', { name: 'Your rides' });
  await expect(yours.getByRole('article', { name: 'Evanston to Madison, WI' })).toContainText('You’re riding');
  await expect(yours.getByRole('link', { name: 'email the car' })).toHaveAttribute('href', /jordan@u\.northwestern\.edu/);
  await expect(yours.getByRole('button', { name: 'Share trip details' })).toBeVisible();
});

test('the return drive shows up when searching for rides back to campus', async ({ page }) => {
  await signIn(page, 'mei');
  await openRides(page);
  await page.getByLabel('City').fill('Evanston');
  await expect(page.getByRole('article', { name: 'Madison, WI to Evanston' })).toBeVisible();
  await page.getByLabel('City').fill('Detroit');
  await expect(page.getByRole('article')).toHaveCount(1);
});

test('a driver posts a round trip, then cancels, and riders are told', async ({ page, browser }) => {
  await signIn(page, 'priya');
  await openRides(page);
  await page.getByRole('link', { name: 'Offer a ride' }).click();
  await expect(page.getByRole('heading', { name: 'Offer a ride' })).toBeVisible();
  await page.getByLabel('To', { exact: true }).fill('Indianapolis, IN');
  const date = await page.getByLabel('Date', { exact: true }).getAttribute('min');
  await page.getByLabel('Date', { exact: true }).fill(date!);
  await page.getByLabel('Total cost of the drive ($)').fill('60');
  await expect(page.getByText('you get back $40 of your $60')).toBeVisible();
  await page.getByLabel(/I’m also driving back/).check();
  await page.getByLabel('Return date').fill(date!);
  await page.getByRole('button', { name: 'Post both rides' }).click();
  await expect(page.getByRole('article', { name: 'Evanston to Indianapolis, IN' })).toBeVisible();
  await expect(page.getByRole('article', { name: 'Indianapolis, IN to Evanston' })).toBeVisible();

  // Sam joins Alex's Detroit ride in the sample data; Alex cancels it.
  const alex = await browser.newPage();
  await signIn(alex, 'alex');
  await openRides(alex);
  alex.on('dialog', (d) => d.accept());
  await alex.getByRole('article', { name: 'Evanston to Detroit, MI' }).getByRole('button', { name: 'Cancel trip' }).click();
  await expect(alex.getByText('You cancelled this trip.')).toBeVisible();

  const sam = await browser.newPage();
  await signIn(sam, 'sam');
  await openRides(sam);
  await expect(sam.getByRole('alert')).toHaveText('The driver cancelled this trip. Find another ride below.');
  await expect(sam.getByRole('article', { name: 'Evanston to Detroit, MI' })).not.toContainText('Join ride');
});
