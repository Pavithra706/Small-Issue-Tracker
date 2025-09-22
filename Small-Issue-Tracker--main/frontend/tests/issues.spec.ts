import { test, expect } from '@playwright/test';

// Helper to create an issue via API directly
async function createIssue(baseUrl: string, data: Partial<{title: string; description: string; status: string; priority: string; assignee?: string;}>) {
  const res = await fetch(`${baseUrl}/issues`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: data.title ?? `Test Issue ${Date.now()}`,
      description: data.description ?? 'E2E description',
      status: data.status ?? 'open',
      priority: data.priority ?? 'medium',
      assignee: data.assignee ?? ''
    })
  });
  if(!res.ok) throw new Error('Failed to seed issue');
  return res.json();
}

const API = 'http://127.0.0.1:8000';

test.describe('Issue Tracker', () => {
  test('list loads and can search/filter', async ({ page }) => {
    await createIssue(API, { title: 'Alpha Foo', priority: 'low' });
    await createIssue(API, { title: 'Beta Bar', priority: 'high', status: 'in_progress' });

    await page.goto('/');
    await expect(page.getByText('Small Issue Tracker')).toBeVisible();

    // Search by title
    await page.getByLabel('Search title').fill('Alpha');
    await page.waitForTimeout(600);
    await expect(page.getByRole('cell', { name: 'Alpha Foo' }).first()).toBeVisible();

    // Clear search and filter by status to see 'Beta Bar'
    await page.getByLabel('Search title').fill('');
    await page.getByLabel('Status').click();
    await page.getByRole('option', { name: 'In Progress' }).click();
    await expect(page.getByRole('row', { name: /Beta Bar/ }).first()).toBeVisible();
  });

  test('can create issue from UI', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Create Issue' }).click();

    await page.getByLabel('Title').fill('Created via UI');
    await page.getByLabel('Description').fill('Some description');
    await page.getByLabel('Status').click();
    await page.getByRole('option', { name: 'Open' }).click();
    await page.getByLabel('Priority').click();
    await page.getByRole('option', { name: 'High' }).click();
    await page.getByLabel('Assignee').fill('Tester');
    await page.getByRole('button', { name: 'Create' }).click();

    // Rely on content check instead of URL (handles hash routing)
    await expect(page.getByRole('cell', { name: 'Created via UI' }).first()).toBeVisible();
  });

  test('can view detail', async ({ page }) => {
    const seeded = await createIssue(API, { title: 'Detail Target', priority: 'low' });
    await page.goto('/');
    await page.getByRole('row', { name: /Detail Target/ }).first().getByRole('button', { name: 'Open' }).click();
    await expect(page.getByText('Issue Detail')).toBeVisible();
    await expect(page.getByText('Detail Target')).toBeVisible();
  });
});