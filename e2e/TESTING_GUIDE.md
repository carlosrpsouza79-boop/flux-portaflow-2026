# E2E Testing Guide for Site Preview

## Quick Start

### First Time Setup

1. **Install Playwright browsers** (only needed once):
   ```bash
   npx playwright install
   ```

2. **Build the application**:
   ```bash
   npm run build
   ```

### Running Tests

**Run all E2E tests:**
```bash
npm run test:e2e
```

**Run smoke tests only (quick validation):**
```bash
npx playwright test e2e/preview-smoke.spec.ts
```

**Run full preview tests:**
```bash
npx playwright test e2e/preview.spec.ts
```

## Test Suites

### 1. Smoke Tests (`preview-smoke.spec.ts`)
Quick validation tests that verify:
- Preview pages load correctly
- Basic navigation works
- URL parameters are preserved
- Exit button is present

**Run time:** ~30 seconds

### 2. Full E2E Tests (`preview.spec.ts`)
Comprehensive tests covering:
- Complete preview workflow
- URL sharing and filter preservation
- Responsive behavior across viewports
- Filter interactions
- Error handling

**Run time:** ~5-10 minutes (depending on browser count)

## Running Tests in Different Modes

### Interactive UI Mode (Recommended for Development)
```bash
npm run test:e2e:ui
```
- Visual test runner
- Step through tests
- Time travel debugging
- See what Playwright sees

### Headed Mode (See Browser)
```bash
npm run test:e2e:headed
```
- Watch tests run in real browser
- Useful for debugging visual issues
- Slower than headless mode

### Specific Browser
```bash
# Chromium only
npx playwright test --project=chromium

# Firefox only
npx playwright test --project=firefox

# WebKit (Safari) only
npx playwright test --project=webkit

# Mobile Chrome
npx playwright test --project="Mobile Chrome"

# Mobile Safari
npx playwright test --project="Mobile Safari"
```

### Debug Mode
```bash
npx playwright test --debug
```
- Opens Playwright Inspector
- Pause and step through tests
- Inspect page state
- Edit selectors live

## Test Data Requirements

The E2E tests are designed to work with or without data:

- **With data**: Tests validate full functionality including filters and data visualization
- **Without data**: Tests verify WelcomeScreen is shown and preview controls still work

To test with data:
1. Navigate to `/upload` in the application
2. Upload sample data files
3. Run the E2E tests

## Viewing Test Results

### HTML Report (Generated after test run)
```bash
npx playwright show-report
```
- Detailed test results
- Screenshots of failures
- Traces for debugging
- Filter by status (passed/failed/skipped)

### Screenshots
Failed tests automatically capture screenshots saved to:
- `test-results/` directory

Responsive tests generate reference screenshots saved to:
- `e2e/screenshots/` directory (gitignored)

### Traces
Traces are captured on first retry and include:
- Network activity
- Console logs
- DOM snapshots
- Screenshots at each step

View traces:
```bash
npx playwright show-trace test-results/path-to-trace.zip
```

## Continuous Integration

The tests are configured for CI with:
- Automatic retries (2 retries on CI)
- Single worker (no parallel execution on CI)
- HTML reporter for artifacts
- Automatic server startup

### GitHub Actions Example
```yaml
- name: Install dependencies
  run: npm ci

- name: Install Playwright Browsers
  run: npx playwright install --with-deps

- name: Build application
  run: npm run build

- name: Run E2E tests
  run: npm run test:e2e

- name: Upload test results
  if: always()
  uses: actions/upload-artifact@v3
  with:
    name: playwright-report
    path: playwright-report/
```

## Troubleshooting

### Tests fail with "page.goto: net::ERR_CONNECTION_REFUSED"
**Solution:** Ensure the application is built:
```bash
npm run build
```

### Tests timeout waiting for server
**Solution:** Increase timeout in `playwright.config.ts`:
```typescript
webServer: {
  timeout: 180 * 1000, // 3 minutes
}
```

### Browser not installed
**Solution:** Install Playwright browsers:
```bash
npx playwright install
```

### Tests are flaky
**Solutions:**
1. Increase timeout for specific assertions:
   ```typescript
   await expect(element).toBeVisible({ timeout: 10000 });
   ```

2. Wait for network to be idle:
   ```typescript
   await page.waitForLoadState('networkidle');
   ```

3. Use more specific selectors

### Port already in use
**Solution:** Kill the process using port 4173:
```bash
# Windows
netstat -ano | findstr :4173
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:4173 | xargs kill -9
```

## Best Practices

1. **Run smoke tests first** - Quick validation before full suite
2. **Use UI mode for debugging** - Visual feedback is invaluable
3. **Keep tests independent** - Each test should work in isolation
4. **Use data-testid for stable selectors** - Less brittle than text/class selectors
5. **Wait for network idle** - Ensures page is fully loaded
6. **Take screenshots on failure** - Already configured automatically
7. **Use traces for debugging** - Captured on retry automatically

## Performance Tips

1. **Run specific tests during development:**
   ```bash
   npx playwright test -g "should enter preview mode"
   ```

2. **Run only changed tests:**
   ```bash
   npx playwright test --only-changed
   ```

3. **Reduce browser count for faster feedback:**
   ```bash
   npx playwright test --project=chromium
   ```

4. **Use headed mode sparingly** - Headless is much faster

## Writing New Tests

When adding new E2E tests:

1. Add to appropriate spec file or create new one
2. Follow existing test structure
3. Use descriptive test names
4. Add comments explaining complex interactions
5. Handle both data and no-data scenarios
6. Use flexible selectors (text matching with regex)
7. Add appropriate waits (networkidle, visibility)
8. Verify both functional and visual aspects

Example test structure:
```typescript
test('should do something specific', async ({ page }) => {
  // Setup
  await page.goto('/preview/real');
  await page.waitForLoadState('networkidle');
  
  // Action
  const button = page.locator('button').filter({ hasText: /action/i });
  await button.click();
  
  // Assertion
  await expect(page.locator('.result')).toBeVisible();
  expect(page.url()).toContain('expected-path');
});
```
