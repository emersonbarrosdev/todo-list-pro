import { test as base, expect } from '@playwright/test';

// A per-test record proves that the interceptor, not DNS/CORS, blocked a request.
const test = base.extend<{ blockedRequests: string[] }>({
  blockedRequests: async ({}, use) => { await use([]); },
});

test.describe('Nottiva End-to-End Application Flow', () => {
  test.beforeEach(async ({ context, blockedRequests }) => {
    // Test-only browser context: explicit mock auth and no external HTTP/API traffic.
    await context.addInitScript(() => {
      (window as Window & { __TODO_PRO_ENV__?: Record<string, string> }).__TODO_PRO_ENV__ = {
        CLERK_PUBLISHABLE_KEY: 'placeholder-e2e-only',
        API_URL: '/api',
        PRODUCTION: 'false',
      };
    });
    await context.route('**/*', async route => {
      const url = new URL(route.request().url());
      if (url.origin !== 'http://localhost:4288' || /^\/api(?:\/|$)/.test(url.pathname)) {
        await route.abort('blockedbyclient');
        blockedRequests.push(url.href);
        return;
      }
      await route.continue();
    });
    // The legacy app does not require WebSockets; block all, including HMR.
    await context.routeWebSocket('**/*', ws => ws.close());
  });

  test('should complete end-to-end user workflow: login, project, create, edit, priority, complete, filter, remove', async ({ page }) => {
    // 1. Visit Auth page
    await page.goto('/auth');
    await expect(page.locator('.brand-title')).toHaveText('Nottiva');
    await expect(page.locator('.brand-icon')).toHaveAttribute('src', 'favicon.svg');
    await expect(page).toHaveTitle('Nottiva');

    // 2. Submit test email
    const emailInput = page.locator('#email-input');
    await emailInput.fill('developer@example.invalid');
    await page.locator('#btn-continue').click();

    // 3. Enter 6-digit OTP
    const firstDigit = page.locator('.otp-digit').first();
    await expect(firstDigit).toBeVisible({ timeout: 10000 });
    await firstDigit.fill('1');
    await page.locator('.otp-digit').nth(1).fill('2');
    await page.locator('.otp-digit').nth(2).fill('3');
    await page.locator('.otp-digit').nth(3).fill('4');
    await page.locator('.otp-digit').nth(4).fill('5');
    await page.locator('.otp-digit').nth(5).fill('6');

    // Wait for tasks view to load
    await expect(page.locator('.workspace-header')).toBeVisible({ timeout: 15000 });

    // 4. Handle project onboarding modal if displayed
    const onboardingInput = page.locator('#initial-project-name');
    if (await onboardingInput.isVisible({ timeout: 2000 }).catch(() => false)) {
      await onboardingInput.fill('Projeto E2E Test');
      await page.locator('#btn-confirm-onboarding').click();
    }

    // 5. Open New Task modal via header
    await page.locator('#btn-header-new-task').click();
    const creationModal = page.locator('.creation-modal');
    const detailsSheet = page.locator('.details-sheet');
    await expect(creationModal).toBeVisible();

    // Fill title
    const titleInput = page.locator('#new-task-title');
    await titleInput.fill('Implementar suíte E2E automatizada');

    // Click explicit Criar tarefa button
    await page.locator('#btn-create-task-submit').click();
    await expect(creationModal).toBeHidden({ timeout: 5000 });

    // Verify task row appears in list
    const taskRow = page.locator('.task-row').first();
    await expect(taskRow).toBeVisible();
    await expect(taskRow.locator('.task-title')).toContainText('Implementar suíte E2E automatizada');

    // 6. Open task details sheet for editing
    await taskRow.click();
    await expect(detailsSheet).toBeVisible();

    // 7. Edit description
    const descTextarea = page.locator('.desc-textarea');
    await descTextarea.fill('Esta é uma **descrição importante** da tarefa simplificada.');

    // 8. Change priority to High via pill button
    await page.locator('.pill-btn', { hasText: 'Alta' }).click();

    // Verify button is dirty and click Salvar
    const saveBtn = page.locator('#btn-save-task');
    await expect(saveBtn).toHaveClass(/dirty/);
    await saveBtn.click();

    // Successful parent save closes the panel; reopen to verify persisted mock data.
    await expect(detailsSheet).toBeHidden();

    // Verify priority tag on task row
    await expect(taskRow.locator('.priority-high')).toBeVisible();

    // 9. Change status to Done
    await taskRow.click();
    await expect(detailsSheet).toBeVisible();
    await expect(descTextarea).toHaveValue('Esta é uma **descrição importante** da tarefa simplificada.');
    await page.locator('#btn-workflow-start').click();
    await expect(detailsSheet).toBeHidden();
    await page.locator('.filter-pill', { hasText: 'Todas' }).click();
    await taskRow.click();
    await page.locator('#btn-workflow-finish').click();
    await expect(detailsSheet).toBeHidden();
    await taskRow.click();
    await page.locator('.btn-qa-approve').click();
    await expect(detailsSheet).toBeHidden();

    // 10. Test filters (pure client-side)
    // Filter "Backlog" should hide the completed task
    await page.locator('.filter-pill', { hasText: 'Backlog' }).click();
    await expect(page.locator('.task-row')).toHaveCount(0);

    // Filter "Done" should show the completed task
    await page.locator('.filter-pill', { hasText: 'Done' }).click();
    await expect(page.locator('.task-row')).toHaveCount(1);

    // Return to "Todas"
    await page.locator('.filter-pill', { hasText: 'Todas' }).click();
    await expect(page.locator('.task-row')).toHaveCount(1);

    // 11. Remove task via details sheet delete button
    await taskRow.click();
    await expect(detailsSheet).toBeVisible();
    await page.locator('.btn-delete').click();
    await expect(detailsSheet).toBeHidden();

    await expect(page.locator('.task-row')).toHaveCount(0);
  });

  test('should block external and API requests in the isolated browser', async ({ page, blockedRequests }) => {
    await page.goto('/auth');
    for (const url of ['https://example.invalid/no-network', '/api/health']) {
      const target = new URL(url, page.url()).href;
      const failed = page.waitForEvent('requestfailed', request => request.url() === target);
      const blocked = await page.evaluate(async target => {
        try {
          await fetch(target);
          return false;
        } catch {
          return true;
        }
      }, url);
      expect(blocked).toBe(true);
      const request = await failed;
      expect(request.failure()?.errorText).toContain('ERR_BLOCKED_BY_CLIENT');
      await expect.poll(() => blockedRequests.filter(value => value === target).length).toBe(1);
    }
  });

  test('should support keyboard shortcuts N, Ctrl+K, and Esc', async ({ page }) => {
    await page.goto('/auth');
    await page.evaluate(() => {
      const mockUser = { id: 'mock-user-shortcuts', email: 'shortcuts@example.invalid' };
      localStorage.setItem('todo_pro_clerk_mock_user', JSON.stringify(mockUser));
    });

    await page.goto('/');
    
    await expect(page.locator('.workspace-header')).toBeVisible({ timeout: 15000 });

    // Press 'N' to open new task sheet
    await page.keyboard.press('n');
    await expect(page.locator('.creation-modal')).toBeVisible();

    // Press 'Esc' to close sheet
    await page.keyboard.press('Escape');
    await expect(page.locator('.creation-modal')).toBeHidden();

    // Press 'Control+K' to focus search input
    await page.keyboard.press('Control+k');
    await expect(page.locator('#header-search-input')).toBeFocused();
  });
});
