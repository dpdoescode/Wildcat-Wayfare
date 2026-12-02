import { expect, type Page } from '@playwright/test';
// @ts-expect-error plain JS module shared with the dev seed script
import { daysFromNow, people, seedSampleData, writeDoc } from '../scripts/sample-data.mjs';

export { daysFromNow, people, seedSampleData, writeDoc };

export type Person = keyof typeof people;

export async function signIn(page: Page, who: Person) {
  const { email, name } = people[who] as { email: string; name: string };
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Sign in with Northwestern Google' })).toBeVisible();
  await page.evaluate(async ({ path, email, name }) => {
    const { signInToEmulator } = await import(path);
    await signInToEmulator(email, name);
  }, { path: '/e2e/emulator-auth.ts', email, name });
  await expect(page.getByRole('heading', { name: 'Break plans' })).toBeVisible();
}

export async function openRides(page: Page) {
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Rides' }).click();
  await expect(page.getByRole('heading', { name: 'Rides', exact: true })).toBeVisible();
}
