import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fc from 'fast-check';
import { cleanupPreviewState } from './preview-utils';

/**
 * Property-Based Tests for Preview Exit Logic
 * 
 * These tests validate that exiting preview mode properly cleans up
 * any persisted state and doesn't leave the application in preview mode.
 */

describe('Preview Exit Property Tests', () => {
  beforeEach(() => {
    // Clear storage before each test
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    // Clean up after each test
    localStorage.clear();
    sessionStorage.clear();
  });

  /**
   * **Validates: Requirements 5.4**
   * 
   * Feature: site-preview, Property 8: Exit Does Not Persist Preview State
   * 
   * For any preview session, after exiting preview mode and cleaning up state,
   * no preview-related data should remain in localStorage or sessionStorage.
   */
  it('should remove all preview state from localStorage after cleanup', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            key: fc.string({ minLength: 1, maxLength: 20 }),
            value: fc.string({ maxLength: 100 })
          }),
          { minLength: 1, maxLength: 10 }
        ),
        (previewData) => {
          // Setup: Add preview-related items to localStorage
          previewData.forEach(({ key, value }) => {
            localStorage.setItem(`preview_${key}`, value);
          });

          // Verify preview data was stored
          const previewKeysBefore = Object.keys(localStorage).filter(k => 
            k.startsWith('preview_') || k.includes('preview')
          );
          expect(previewKeysBefore.length).toBeGreaterThan(0);

          // Execute cleanup
          cleanupPreviewState();

          // Verify all preview data was removed
          const previewKeysAfter = Object.keys(localStorage).filter(k => 
            k.startsWith('preview_') || k.includes('preview')
          );
          expect(previewKeysAfter).toHaveLength(0);
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * **Validates: Requirements 5.4**
   * 
   * Feature: site-preview, Property 8: Exit Does Not Persist Preview State
   * 
   * For any preview session, after exiting preview mode and cleaning up state,
   * no preview-related data should remain in sessionStorage.
   */
  it('should remove all preview state from sessionStorage after cleanup', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            key: fc.string({ minLength: 1, maxLength: 20 }),
            value: fc.string({ maxLength: 100 })
          }),
          { minLength: 1, maxLength: 10 }
        ),
        (previewData) => {
          // Setup: Add preview-related items to sessionStorage
          previewData.forEach(({ key, value }) => {
            sessionStorage.setItem(`preview_${key}`, value);
          });

          // Verify preview data was stored
          const previewKeysBefore = Object.keys(sessionStorage).filter(k => 
            k.startsWith('preview_') || k.includes('preview')
          );
          expect(previewKeysBefore.length).toBeGreaterThan(0);

          // Execute cleanup
          cleanupPreviewState();

          // Verify all preview data was removed
          const previewKeysAfter = Object.keys(sessionStorage).filter(k => 
            k.startsWith('preview_') || k.includes('preview')
          );
          expect(previewKeysAfter).toHaveLength(0);
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * **Validates: Requirements 5.4**
   * 
   * Feature: site-preview, Property 8: Exit Does Not Persist Preview State
   * 
   * Cleanup should be idempotent - calling it multiple times should not cause errors
   * and should always result in a clean state.
   */
  it('should be idempotent - multiple cleanups should not cause errors', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            key: fc.string({ minLength: 1, maxLength: 20 }),
            value: fc.string({ maxLength: 100 })
          }),
          { minLength: 1, maxLength: 10 }
        ),
        fc.integer({ min: 1, max: 5 }),
        (previewData, cleanupCount) => {
          // Setup: Add preview-related items
          previewData.forEach(({ key, value }) => {
            localStorage.setItem(`preview_${key}`, value);
            sessionStorage.setItem(`preview_${key}`, value);
          });

          // Execute cleanup multiple times
          for (let i = 0; i < cleanupCount; i++) {
            expect(() => cleanupPreviewState()).not.toThrow();
          }

          // Verify state is clean after all cleanups
          const localPreviewKeys = Object.keys(localStorage).filter(k => 
            k.startsWith('preview_') || k.includes('preview')
          );
          const sessionPreviewKeys = Object.keys(sessionStorage).filter(k => 
            k.startsWith('preview_') || k.includes('preview')
          );

          expect(localPreviewKeys).toHaveLength(0);
          expect(sessionPreviewKeys).toHaveLength(0);
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * **Validates: Requirements 5.4**
   * 
   * Feature: site-preview, Property 8: Exit Does Not Persist Preview State
   * 
   * Cleanup should only remove preview-related keys, not other application data.
   */
  it('should preserve non-preview data during cleanup', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            key: fc.string({ minLength: 1, maxLength: 20 }),
            value: fc.string({ maxLength: 100 })
          }),
          { minLength: 1, maxLength: 5 }
        ),
        fc.array(
          fc.record({
            key: fc.string({ minLength: 1, maxLength: 20 }),
            value: fc.string({ maxLength: 100 })
          }),
          { minLength: 1, maxLength: 5 }
        ),
        (previewData, normalData) => {
          // Ensure normal data keys don't contain 'preview'
          const safeNormalData = normalData.filter(({ key }) => 
            !key.includes('preview') && !key.startsWith('preview_')
          );

          // Skip if no safe normal data
          fc.pre(safeNormalData.length > 0);

          // Setup: Add both preview and normal data
          previewData.forEach(({ key, value }) => {
            localStorage.setItem(`preview_${key}`, value);
          });
          safeNormalData.forEach(({ key, value }) => {
            localStorage.setItem(key, value);
          });

          // Store expected normal data
          const expectedNormalData = safeNormalData.map(({ key }) => ({
            key,
            value: localStorage.getItem(key)
          }));

          // Execute cleanup
          cleanupPreviewState();

          // Verify preview data was removed
          const previewKeys = Object.keys(localStorage).filter(k => 
            k.startsWith('preview_') || k.includes('preview')
          );
          expect(previewKeys).toHaveLength(0);

          // Verify normal data was preserved
          expectedNormalData.forEach(({ key, value }) => {
            expect(localStorage.getItem(key)).toBe(value);
          });
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * **Validates: Requirements 5.4**
   * 
   * Feature: site-preview, Property 8: Exit Does Not Persist Preview State
   * 
   * Cleanup should handle edge cases gracefully (empty storage, malformed keys, etc.)
   */
  it('should handle cleanup gracefully when storage is empty', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        // Ensure storage is empty
        localStorage.clear();
        sessionStorage.clear();

        // Cleanup should not throw on empty storage
        expect(() => cleanupPreviewState()).not.toThrow();

        // Storage should remain empty
        expect(localStorage.length).toBe(0);
        expect(sessionStorage.length).toBe(0);
      }),
      { numRuns: 10 }
    );
  });

  /**
   * **Validates: Requirements 5.4**
   * 
   * Feature: site-preview, Property 8: Exit Does Not Persist Preview State
   * 
   * After cleanup, attempting to read preview state should return null/undefined
   */
  it('should return null for preview keys after cleanup', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.string({ minLength: 1, maxLength: 20 }),
          { minLength: 1, maxLength: 10 }
        ),
        (previewKeys) => {
          // Setup: Add preview data
          previewKeys.forEach(key => {
            localStorage.setItem(`preview_${key}`, 'some-value');
            sessionStorage.setItem(`preview_${key}`, 'some-value');
          });

          // Execute cleanup
          cleanupPreviewState();

          // Verify all preview keys return null
          previewKeys.forEach(key => {
            expect(localStorage.getItem(`preview_${key}`)).toBeNull();
            expect(sessionStorage.getItem(`preview_${key}`)).toBeNull();
          });
        }
      ),
      { numRuns: 100 }
    );
  });
});
