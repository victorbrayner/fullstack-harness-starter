import { test, expect } from '@playwright/test';

const apiUrl = process.env.API_URL || 'http://localhost:8000';

test('frontend renders and backend health returns ok', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.getByRole('main')).toBeVisible();
  await expect(page.getByText('Hello, Next.js!')).toBeVisible();
  await expect(page.getByRole('button', { name: 'OK' })).toBeVisible();

  const health = await request.get(`${apiUrl}/health`);
  expect(health.ok()).toBeTruthy();
  await expect(health.json()).resolves.toEqual({ status: 'ok' });
});
