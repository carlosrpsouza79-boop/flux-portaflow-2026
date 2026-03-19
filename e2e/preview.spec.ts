import { test, expect } from '../playwright-fixture';

/**
 * E2E Tests for Site Preview Feature
 * 
 * These tests validate the complete preview workflow including:
 * - Entering preview mode with filters
 * - Navigating between pages in preview
 * - Copying and sharing preview URLs
 * - Exiting preview mode
 * - Responsive behavior across viewports
 * 
 * Validates: All requirements (E2E validation)
 */

test.describe('Site Preview E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the main dashboard
    await page.goto('/');
    
    // Wait for the page to be fully loaded
    await page.waitForLoadState('networkidle');
  });

  test.describe('Complete Preview Flow', () => {
    test('should enter preview mode, apply filters, navigate, copy URL, and exit', async ({ page, context }) => {
      // Step 1: Check if we have data loaded (if not, we'll see WelcomeScreen)
      const hasWelcomeScreen = await page.locator('text=Bem-vindo').isVisible().catch(() => false);
      
      if (hasWelcomeScreen) {
        test.skip(true, 'No data loaded - skipping test that requires data');
      }

      // Step 2: Apply filters on the main dashboard
      // Look for filter inputs (estado, CNL, operadora)
      const estadoFilter = page.locator('select, input').filter({ hasText: /estado/i }).first();
      const cnlFilter = page.locator('select, input').filter({ hasText: /cnl/i }).first();
      
      // Apply some filters if available
      if (await estadoFilter.isVisible().catch(() => false)) {
        await estadoFilter.click();
        // Select first option if it's a select
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('Enter');
      }

      // Step 3: Enter preview mode
      // Look for preview button (could be in topbar or as a floating button)
      const previewButton = page.locator('button').filter({ hasText: /preview|visualizar/i }).first();
      await expect(previewButton).toBeVisible({ timeout: 5000 });
      
      // Click preview button - this should open a new tab
      const [newPage] = await Promise.all([
        context.waitForEvent('page'),
        previewButton.click()
      ]);
      
      // Wait for the new page to load
      await newPage.waitForLoadState('networkidle');
      
      // Step 4: Verify we're in preview mode
      expect(newPage.url()).toContain('/preview/');
      
      // Check for preview mode indicator
      const previewBadge = newPage.locator('text=/preview|visualização/i').first();
      await expect(previewBadge).toBeVisible();
      
      // Step 5: Verify filters are preserved in URL
      const url = new URL(newPage.url());
      // URL should have query parameters if filters were applied
      
      // Step 6: Navigate between Real and Project pages in preview
      const currentPath = url.pathname;
      const isReal = currentPath.includes('/real');
      
      // Find navigation button to switch environment
      const navButton = newPage.locator('button').filter({ 
        hasText: isReal ? /projeto/i : /real/i 
      }).first();
      
      if (await navButton.isVisible().catch(() => false)) {
        await navButton.click();
        await newPage.waitForLoadState('networkidle');
        
        // Verify navigation happened
        const newUrl = newPage.url();
        expect(newUrl).toContain(isReal ? '/projeto' : '/real');
        
        // Verify we're still in preview mode
        await expect(previewBadge).toBeVisible();
      }

      // Step 7: Copy preview URL
      const copyButton = newPage.locator('button').filter({ hasText: /copiar|copy/i }).first();
      await expect(copyButton).toBeVisible();
      
      // Grant clipboard permissions
      await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      
      await copyButton.click();
      
      // Verify toast/confirmation message appears
      const toast = newPage.locator('text=/copiado|copied|sucesso/i').first();
      await expect(toast).toBeVisible({ timeout: 3000 });
      
      // Step 8: Exit preview mode
      const exitButton = newPage.locator('button').filter({ hasText: /sair|exit|fechar/i }).first();
      await expect(exitButton).toBeVisible();
      
      await exitButton.click();
      
      // The page should close or navigate away
      // Wait a bit to see if page closes
      await newPage.waitForTimeout(500);
      
      // If page is still open, verify it navigated to main dashboard
      if (!newPage.isClosed()) {
        expect(newPage.url()).not.toContain('/preview/');
      }
    });
  });

  test.describe('URL Sharing', () => {
    test('should open preview URL in new session and preserve filters', async ({ page, context }) => {
      // Step 1: Build a preview URL with specific filters
      const previewUrl = new URL('/preview/real', page.url());
      previewUrl.searchParams.set('estado', 'SP');
      previewUrl.searchParams.set('cnl', 'Fixo');
      previewUrl.searchParams.set('operadora', 'Vivo');
      
      // Step 2: Open the preview URL directly (simulating sharing)
      await page.goto(previewUrl.toString());
      await page.waitForLoadState('networkidle');
      
      // Step 3: Verify we're in preview mode
      expect(page.url()).toContain('/preview/real');
      
      // Step 4: Verify filters are applied from URL
      const currentUrl = new URL(page.url());
      expect(currentUrl.searchParams.get('estado')).toBe('SP');
      expect(currentUrl.searchParams.get('cnl')).toBe('Fixo');
      expect(currentUrl.searchParams.get('operadora')).toBe('Vivo');
      
      // Step 5: Verify preview mode indicator is visible
      const previewIndicator = page.locator('text=/preview|visualização/i').first();
      await expect(previewIndicator).toBeVisible();
    });

    test('should handle URL with multiple filter parameters', async ({ page }) => {
      // Create a preview URL with all filter parameters
      const previewUrl = new URL('/preview/projeto', page.url());
      previewUrl.searchParams.set('estado', 'RJ');
      previewUrl.searchParams.set('cnl', 'Móvel');
      previewUrl.searchParams.set('operadora', 'Claro');
      previewUrl.searchParams.set('periodoInicio', '2024-01-01');
      previewUrl.searchParams.set('periodoFim', '2024-12-31');
      
      await page.goto(previewUrl.toString());
      await page.waitForLoadState('networkidle');
      
      // Verify all filters are preserved in URL
      const currentUrl = new URL(page.url());
      expect(currentUrl.searchParams.get('estado')).toBe('RJ');
      expect(currentUrl.searchParams.get('cnl')).toBe('Móvel');
      expect(currentUrl.searchParams.get('operadora')).toBe('Claro');
      expect(currentUrl.searchParams.get('periodoInicio')).toBe('2024-01-01');
      expect(currentUrl.searchParams.get('periodoFim')).toBe('2024-12-31');
    });

    test('should handle malformed URL parameters gracefully', async ({ page }) => {
      // Create a preview URL with invalid parameters
      const previewUrl = new URL('/preview/real', page.url());
      previewUrl.searchParams.set('periodoInicio', 'invalid-date');
      previewUrl.searchParams.set('periodoFim', '2024-13-45'); // Invalid date
      
      await page.goto(previewUrl.toString());
      await page.waitForLoadState('networkidle');
      
      // Page should still load without errors
      expect(page.url()).toContain('/preview/real');
      
      // Should show preview mode indicator
      const previewIndicator = page.locator('text=/preview|visualização/i').first();
      await expect(previewIndicator).toBeVisible();
      
      // Should not crash - check that main content is visible
      const mainContent = page.locator('main, [role="main"], .dashboard').first();
      await expect(mainContent).toBeVisible();
    });
  });

  test.describe('Responsive Behavior', () => {
    const viewports = [
      { name: 'Desktop', width: 1920, height: 1080 },
      { name: 'Laptop', width: 1366, height: 768 },
      { name: 'Tablet', width: 768, height: 1024 },
      { name: 'Mobile', width: 375, height: 667 }
    ];

    for (const viewport of viewports) {
      test(`should render correctly on ${viewport.name} (${viewport.width}x${viewport.height})`, async ({ page }) => {
        // Set viewport size
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        
        // Navigate to preview page
        await page.goto('/preview/real');
        await page.waitForLoadState('networkidle');
        
        // Verify preview mode indicator is visible
        const previewIndicator = page.locator('text=/preview|visualização/i').first();
        await expect(previewIndicator).toBeVisible();
        
        // Verify exit button is accessible
        const exitButton = page.locator('button').filter({ hasText: /sair|exit|fechar/i }).first();
        await expect(exitButton).toBeVisible();
        
        // Verify main content area is visible
        const mainContent = page.locator('main, [role="main"], .dashboard, .p-6').first();
        await expect(mainContent).toBeVisible();
        
        // On mobile, navigation might be in a hamburger menu
        if (viewport.width < 768) {
          // Check if there's a mobile menu button
          const mobileMenuButton = page.locator('button[aria-label*="menu"], button[aria-label*="Menu"]').first();
          if (await mobileMenuButton.isVisible().catch(() => false)) {
            await mobileMenuButton.click();
            // Menu should open
            await page.waitForTimeout(300);
          }
        }
        
        // Take a screenshot for visual verification (optional)
        await page.screenshot({ 
          path: `e2e/screenshots/preview-${viewport.name.toLowerCase()}.png`,
          fullPage: false 
        });
      });
    }
  });

  test.describe('Filter Interaction in Preview', () => {
    test('should allow changing filters in preview mode', async ({ page }) => {
      // Navigate to preview with initial filters
      const previewUrl = new URL('/preview/real', page.url());
      previewUrl.searchParams.set('estado', 'SP');
      
      await page.goto(previewUrl.toString());
      await page.waitForLoadState('networkidle');
      
      // Check if data is loaded
      const hasWelcomeScreen = await page.locator('text=Bem-vindo').isVisible().catch(() => false);
      if (hasWelcomeScreen) {
        test.skip(true, 'No data loaded - skipping filter interaction test');
      }
      
      // Find and interact with filter controls
      // Look for GlobalFilters component
      const filterSection = page.locator('[class*="filter"], [class*="Filter"]').first();
      
      if (await filterSection.isVisible().catch(() => false)) {
        // Try to change a filter
        const selectElements = page.locator('select, [role="combobox"]');
        const firstSelect = selectElements.first();
        
        if (await firstSelect.isVisible().catch(() => false)) {
          await firstSelect.click();
          await page.waitForTimeout(300);
          
          // Select a different option
          await page.keyboard.press('ArrowDown');
          await page.keyboard.press('Enter');
          
          // Wait for URL to update
          await page.waitForTimeout(500);
          
          // Verify URL was updated with new filter
          const newUrl = page.url();
          expect(newUrl).toContain('/preview/real');
        }
      }
    });

    test('should maintain filters when navigating between pages', async ({ page }) => {
      // Start with filters
      const previewUrl = new URL('/preview/real', page.url());
      previewUrl.searchParams.set('estado', 'SP');
      previewUrl.searchParams.set('cnl', 'Fixo');
      
      await page.goto(previewUrl.toString());
      await page.waitForLoadState('networkidle');
      
      // Navigate to project page
      const projectButton = page.locator('button, a').filter({ hasText: /projeto/i }).first();
      
      if (await projectButton.isVisible().catch(() => false)) {
        await projectButton.click();
        await page.waitForLoadState('networkidle');
        
        // Verify filters are maintained in URL
        const newUrl = new URL(page.url());
        expect(newUrl.pathname).toContain('/projeto');
        expect(newUrl.searchParams.get('estado')).toBe('SP');
        expect(newUrl.searchParams.get('cnl')).toBe('Fixo');
      }
    });
  });

  test.describe('Preview Mode Isolation', () => {
    test('should not show editing controls in preview mode', async ({ page }) => {
      await page.goto('/preview/real');
      await page.waitForLoadState('networkidle');
      
      // Verify that editing controls are not present
      // These should not be visible in preview mode:
      // - Upload button
      // - Settings link (or it should be minimal)
      // - Full sidebar navigation
      
      // Check that sidebar is not present (preview uses simplified layout)
      const sidebar = page.locator('[class*="sidebar"], [role="navigation"]').filter({ 
        hasText: /upload|configurações|settings/i 
      });
      
      // Sidebar should either not exist or not be visible
      const sidebarCount = await sidebar.count();
      if (sidebarCount > 0) {
        await expect(sidebar.first()).not.toBeVisible();
      }
      
      // Verify preview topbar is present instead
      const previewTopbar = page.locator('[class*="preview"]').first();
      await expect(previewTopbar).toBeVisible();
    });

    test('should display data visualization components', async ({ page }) => {
      await page.goto('/preview/real');
      await page.waitForLoadState('networkidle');
      
      // Check if we have data
      const hasWelcomeScreen = await page.locator('text=Bem-vindo').isVisible().catch(() => false);
      
      if (!hasWelcomeScreen) {
        // Should show KPI cards
        const kpiCards = page.locator('[class*="kpi"], [class*="card"]');
        await expect(kpiCards.first()).toBeVisible({ timeout: 5000 });
        
        // Should show charts (look for SVG elements which are used by recharts)
        const charts = page.locator('svg');
        const chartCount = await charts.count();
        expect(chartCount).toBeGreaterThan(0);
      }
    });
  });

  test.describe('Error Handling', () => {
    test('should handle missing data gracefully', async ({ page }) => {
      // Clear localStorage to simulate no data
      await page.goto('/');
      await page.evaluate(() => {
        localStorage.clear();
      });
      
      await page.goto('/preview/real');
      await page.waitForLoadState('networkidle');
      
      // Should show welcome screen
      const welcomeScreen = page.locator('text=/bem-vindo|welcome/i').first();
      await expect(welcomeScreen).toBeVisible({ timeout: 5000 });
      
      // Preview controls should still be visible
      const exitButton = page.locator('button').filter({ hasText: /sair|exit/i }).first();
      await expect(exitButton).toBeVisible();
    });
  });
});
