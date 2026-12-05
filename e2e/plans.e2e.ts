import { expect, test } from '@playwright/test';
import { daysFromNow, seedSampleData, signIn } from './fixtures';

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

test('a host edits a plan, and the people going see the change', async ({ page, browser }) => {
  await signIn(page, 'sam');
  await page.getByRole('link', { name: 'Edit Movie night' }).click();
  await expect(page.getByRole('heading', { name: 'Edit plan' })).toBeVisible();
  await expect(page.getByText('1 person is going.')).toBeVisible();
  await expect(page.getByLabel('What')).toHaveValue('Movie night');
  await page.getByLabel('What').fill('Movie night: Dune');
  await page.getByLabel('Time').fill('20:00');
  await page.getByLabel('How many can join').selectOption('4');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('Saved your changes to “Movie night: Dune”.')).toBeVisible();
  await expect(page.getByRole('article', { name: 'Movie night: Dune' })).toContainText('3 spots left');

  const lena = await browser.newPage();
  await signIn(lena, 'lena');
  const movie = lena.getByRole('region', { name: 'Your plans' }).getByRole('article', { name: 'Movie night: Dune' });
  await expect(movie).toContainText('Edited');
  await expect(movie).toContainText('8:00 PM');
  await expect(movie.getByRole('link', { name: /^Edit/ })).toHaveCount(0);

  await lena.goto('/plans/movie/edit');
  await expect(lena.getByText('You can only edit upcoming plans you host.')).toBeVisible();
});

test('a trip plan links to rides there, and to offering one when there are none', async ({ page, browser }) => {
  await signIn(page, 'mei');
  const hike = page.getByRole('article', { name: 'Day hike at Devil’s Lake' });
  await expect(hike).toContainText('No rides to Baraboo in the 3 days before yet.');
  await hike.getByRole('link', { name: 'Offer a ride' }).click();

  await expect(page.getByRole('heading', { name: 'Offer a ride' })).toBeVisible();
  await expect(page.getByLabel('To', { exact: true })).toHaveValue('Baraboo, WI');
  await expect(page.getByLabel('Date', { exact: true })).toHaveValue(daysFromNow(21));
  await page.getByLabel('Total cost of the drive ($)').fill('40');
  await page.getByRole('button', { name: 'Post ride' }).click();
  await expect(page.getByText('Your ride is posted: Evanston → Baraboo, WI.')).toBeVisible();

  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Plans' }).click();
  await expect(hike).toContainText('You’re driving to Baraboo, WI');

  const lena = await browser.newPage();
  await signIn(lena, 'lena');
  const hikeForLena = lena.getByRole('article', { name: 'Day hike at Devil’s Lake' });
  await expect(hikeForLena).toContainText('1 ride to Baraboo around then.');
  await hikeForLena.getByRole('link', { name: 'See rides' }).click();
  await expect(lena.getByRole('heading', { name: 'Rides', exact: true })).toBeVisible();
  await expect(lena.getByLabel('City')).toHaveValue('Baraboo');
  await expect(lena.getByRole('article')).toHaveCount(1);
  await expect(lena.getByRole('article', { name: 'Evanston to Baraboo, WI' })).toContainText('Driven by Mei Chen');
});
