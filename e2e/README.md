# E2E Tests for Site Preview Feature

This directory contains end-to-end tests for the Site Preview feature using Playwright.

## Test Coverage

The E2E tests validate the following scenarios:

### 1. Complete Preview Flow
- Entering preview mode from the main dashboard
- Applying filters before entering preview
- Navigating between Real and Project pages in preview mode
- Copying preview URLs to clipboard
- Exiting preview mode

### 2. URL Sharing
- Opening preview URLs in new sessions
- Preserving filter state through URL parameters
- Handling multiple filter parameters
- Graceful handling of malformed URL parameters

### 3. Responsive Behavior
- Desktop viewport (1920x1080)
- Laptop viewport (1366x768)
- Tablet viewport (768x1024)
- Mobile viewport (375x667)

### 4. Filter Interaction
- Changing filters within preview mode
- Maintaining filters when navigating between pages
- URL updates when filters change

### 5. Preview Mode Isolation
- Verification that editing controls are hidden
- Confirmation that data visualization components are displayed
- Simplified navigation layout

### 6. Error Handling
- Graceful handling of missing data
- Display of WelcomeScreen when no data is available
- Preview controls remain functional even without data

## Prerequisites

Before running the tests, ensure:

1. Install Playwright browsers (first time only):
   ```bash
   npx playwright install
   ```

2. Build the application:
   ```bash
   npm run build
   ```

3. The preview server will be started automatically by Playwright

## Running the Tests

### Run all E2E tests
```bash
npm run test:e2e
```

### Run tests in UI mode (interactive)
```bash
npm run test:e2e:ui
```

### Run tests in headed mode (see browser)
```bash
npm run test:e2e:headed
```

### Run specific test file
```bash
npx playwright test e2e/preview.spec.ts
```

### Run tests in a specific browser
```bash
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit
```

## Test Structure

Each test follows this pattern:
1. **Setup**: Navigate to the appropriate page and wait for load
2. **Action**: Perform user interactions (click, type, navigate)
3. **Assertion**: Verify expected outcomes using Playwright assertions

## Screenshots

Tests in the responsive behavior suite generate screenshots for visual verification. These are saved to `e2e/screenshots/` and are gitignored.

## Debugging

To debug a failing test:

1. Run in headed mode to see the browser:
   ```bash
   npm run test:e2e:headed
   ```

2. Use Playwright Inspector:
   ```bash
   npx playwright test --debug
   ```

3. View test traces (after a test run):
   ```bash
   npx playwright show-report
   ```

## Notes

- Tests are designed to be resilient to missing data (will skip or show WelcomeScreen)
- Tests use flexible selectors to work with internationalized text (Portuguese)
- Tests validate both functional behavior and visual presence of components
- All tests validate the complete user journey, not just isolated components
