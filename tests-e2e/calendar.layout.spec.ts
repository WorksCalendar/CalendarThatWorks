import { expect, test } from '@playwright/test';

test('a narrow embed keeps context, date selection, and event creation accessible', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/?layout=compact&width=600');
  const context = page.getByRole('complementary', { name: 'Calendar context' });
  const contextTrigger = page.getByRole('button', { name: 'Context', exact: true });
  await expect(context).toBeHidden();
  await contextTrigger.click();
  await expect(context.getByRole('region', { name: 'Crew on shift' })).toBeVisible();
  await expect(context.getByRole('button', { name: 'Close context panel' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(context).toBeHidden();
  await expect(contextTrigger).toBeFocused();

  await expect(page.getByRole('button', { name: 'Today', exact: true })).toBeVisible();
  const day = page.getByRole('gridcell').nth(3);
  const agenda = page.getByRole('region', { name: /Events on/ });
  await day.click({ position: { x: 4, y: 4 } });
  await expect(day).toHaveAttribute('aria-selected', 'true');
  await expect(agenda).toBeVisible();
  await expect(page.getByRole('dialog')).toBeHidden();
  await agenda.getByRole('button', { name: 'New event', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
});

test('the operations workspace shares navigation across Dispatch, Planner, and Month', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 950 });
  await page.goto('/?layout=operations');
  const navigation = page.getByRole('toolbar', { name: 'Calendar navigation' });
  const views = navigation.getByRole('group', { name: 'Calendar view' });
  await expect(views.getByRole('button', { name: 'Dispatch' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('complementary', { name: 'Calendar context' })).toBeVisible();
  await views.getByRole('button', { name: 'Planner' }).click();
  await expect(views.getByRole('button', { name: 'Planner' })).toHaveAttribute('aria-pressed', 'true');
  await navigation.getByRole('button', { name: 'Open main menu' }).click();
  await navigation.getByRole('menuitem', { name: /Saved views/ }).click();
  const sidebar = page.getByRole('complementary', { name: 'Filter and group sidebar' });
  await expect(sidebar.getByRole('tab', { name: /Saved/ })).toHaveAttribute('aria-selected', 'true');
  await sidebar.getByRole('button', { name: 'Close sidebar' }).click();
  await views.getByRole('button', { name: 'Month' }).click();
  await expect(page.getByRole('grid')).toBeVisible();
  await expect(page.getByRole('group', { name: 'Calendar view' })).toHaveCount(1);
});
