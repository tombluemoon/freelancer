import { test, expect } from '@playwright/test';

test('renders the English home page and public listings', async ({ page }) => {
  await page.goto('/en');
  await expect(page.getByRole('heading', { name: 'Find the right gig. Find the right worker.' })).toBeVisible();
  await page.getByRole('link', { name: 'Browse listings' }).click();
  await expect(page.getByRole('heading', { name: 'Find freelance work around the world' })).toBeVisible();
});

test('opens the demo sign-in screen', async ({ page }) => {
  await page.goto('/en/sign-in');
  await expect(page.getByRole('heading', { name: 'Choose a role and explore the MVP' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sign in as seeker' })).toBeVisible();
});
