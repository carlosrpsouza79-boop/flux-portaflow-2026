import { test, expect } from '../playwright-fixture';

/**
 * Smoke tests for Site Preview Feature
 * 
 * These are basic tests to verify the preview functionality is accessible
 * and the core components are rendering correctly.
 */

test.describe('Preview Smoke Tests', () => {
  test('should load the main dashboard page', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Page should load without errors
    expect(page.url()).toContain('/');
  });

  test('should load preview page for real environment', async ({ page }) => {
    await page.goto('/preview/real');
    await page.waitForLoadState('networkidle');
    
    // Should be on preview page
    expect(page.url()).toContain('/preview/real');
    
    // Should have some content (either welcome screen or dashboard)
    const body = page.locator('body');
    await expect(body).toBeVisible();
  });

  test('should load preview page for project environment', async ({ page }) => {
    await page.goto('/preview/projeto');
    await page.waitForLoadState('networkidle');
    
    // Should be on preview page
    expect(page.url()).toContain('/preview/projeto');
    
    // Should have some content
    const body = page.locator('body');
    await expect(body).toBeVisible();
  });

  test('should have exit button in preview mode', async ({ page }) => {
    await page.goto('/preview/real');
    await page.waitForLoadState('networkidle');
    
    // Look for exit button (case-insensitive, works with Portuguese)
    const exitButton = page.locator('button').filter({ hasText: /sair|exit|fechar/i });
    await expect(exitButton.first()).toBeVisible({ timeout: 5000 });
  });

  test('should preserve URL parameters in preview', async ({ page }) => {
    const url = '/preview/real?estado=SP&cnl=Fixo';
    await page.goto(url);
    await page.waitForLoadState('networkidle');
    
    // URL parameters should be preserved
    const currentUrl = new URL(page.url());
    expect(currentUrl.searchParams.get('estado')).toBe('SP');
    expect(currentUrl.searchParams.get('cnl')).toBe('Fixo');
  });
});
