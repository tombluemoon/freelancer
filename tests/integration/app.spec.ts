import { test, expect } from '@playwright/test';

test('placeholder integration test', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/.*/);
});
