import { pickVideos } from './ui';
﻿import { expect, test } from '@playwright/test';
test('Meus projetos no editor leva a lista visível e focada sem rolagem manual (#81)', async ({ page }) => {
  await page.goto('/');
  await pickVideos(page, 'e2e/fixtures/fala-com-pausas.webm');
  await expect(page.getByTestId('saved')).toBeVisible({ timeout: 30000 });
  await page.getByTestId('menu-close').click();
  const heading = page.getByRole('heading', { name: 'Meus projetos' });
  await expect(heading).toBeInViewport({ ratio: 0.9 });
  await expect(heading).toBeFocused();
  await expect(page.getByTestId('projects')).toBeInViewport();
  await expect(page.locator('[data-testid^="project-p-"]')).toHaveCount(1);
});


test('logo saves the draft and returns home without a reload', async ({ page }) => {
  await page.goto('/');
  await pickVideos(page, 'e2e/fixtures/fala-com-pausas.webm');
  await expect(page.getByTestId('saved')).toBeVisible({ timeout: 30000 });
  const start = await page.evaluate(() => performance.timeOrigin);
  await page.locator('.topbar .brand').click();
  await expect(page.getByTestId('file-input')).toBeAttached();
  await expect(page.locator('[data-testid^="project-p-"]')).toHaveCount(1);
  expect(await page.evaluate(() => performance.timeOrigin)).toBe(start);
});
