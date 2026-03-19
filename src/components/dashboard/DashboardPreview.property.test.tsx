import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { parseFiltersFromUrl, filtersToQueryParams, buildPreviewUrl } from '@/lib/preview-utils';
import type { FilterState } from '@/lib/types';

/**
 * Property-Based Tests for DashboardPreview Component
 * 
 * These tests validate universal properties that should hold true
 * for all valid inputs to the DashboardPreview component.
 */

// Helper function to normalize filter state (matches the behavior of our error handling)
// Whitespace-only values are treated as empty strings
function normalizeFilterState(filters: FilterState): FilterState {
  return {
    estado: filters.estado?.trim() || '',
    cnl: filters.cnl?.trim() || '',
    operadora: filters.operadora?.trim() || '',
    periodoInicio: filters.periodoInicio?.trim() || '',
    periodoFim: filters.periodoFim?.trim() || '',
  };
}

describe('DashboardPreview Property Tests', () => {
  // Arbitrary generator for FilterState
  // Generate valid ISO date strings (YYYY-MM-DD format)
  const dateStringArbitrary = fc.tuple(
    fc.integer({ min: 2000, max: 2099 }),
    fc.integer({ min: 1, max: 12 }),
    fc.integer({ min: 1, max: 28 }) // Use 28 to avoid invalid dates
  ).map(([year, month, day]) => 
    `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  );

  const filterStateArbitrary = fc.record({
    estado: fc.oneof(fc.constant(''), fc.string({ minLength: 1, maxLength: 20 })),
    cnl: fc.oneof(fc.constant(''), fc.string({ minLength: 1, maxLength: 20 })),
    operadora: fc.oneof(fc.constant(''), fc.string({ minLength: 1, maxLength: 30 })),
    periodoInicio: fc.oneof(fc.constant(''), dateStringArbitrary),
    periodoFim: fc.oneof(fc.constant(''), dateStringArbitrary),
  });

  /**
   * **Validates: Requirements 1.3, 1.4, 7.4**
   * 
   * Feature: site-preview, Property 1: Filter State Round-Trip via URL
   * 
   * For any valid FilterState, when entering preview mode with those filters,
   * the generated URL should encode all filter values, and parsing that URL
   * should reconstruct the equivalent FilterState.
   */
  it('should preserve filter state through URL round-trip', () => {
    fc.assert(
      fc.property(filterStateArbitrary, (filters) => {
        // Normalize the input (our system treats whitespace-only as empty)
        const normalized = normalizeFilterState(filters);
        
        // Build URL with filters
        const url = buildPreviewUrl('real', normalized);
        const urlObj = new URL(url);
        
        // Parse filters back from URL
        const parsed = parseFiltersFromUrl(urlObj.searchParams);
        
        // Verify round-trip preserves all filter values
        expect(parsed).toEqual(normalized);
      }),
      { numRuns: 100 }
    );
  });

  /**
   * **Validates: Requirements 1.4**
   * 
   * Feature: site-preview, Property 5: URL Uniqueness for Different Filter States
   * 
   * For any two distinct FilterState objects, the generated preview URLs
   * should be different, ensuring each filter combination has a unique shareable link.
   */
  it('should generate unique URLs for different filter states', () => {
    fc.assert(
      fc.property(
        filterStateArbitrary,
        filterStateArbitrary,
        (filters1, filters2) => {
          // Skip if filters are identical
          fc.pre(JSON.stringify(filters1) !== JSON.stringify(filters2));
          
          const url1 = buildPreviewUrl('real', filters1);
          const url2 = buildPreviewUrl('real', filters2);
          
          // Different filter states should produce different URLs
          expect(url1).not.toBe(url2);
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * **Validates: Requirements 2.3, 4.3**
   * 
   * Feature: site-preview, Property 2: Navigation Preserves Preview State
   * 
   * For any preview session with a given FilterState, navigating between
   * DashboardReal and DashboardProject pages should maintain both the
   * preview mode and the filter values.
   */
  it('should preserve filters when switching between environments', () => {
    fc.assert(
      fc.property(filterStateArbitrary, (filters) => {
        // Normalize the input (our system treats whitespace-only as empty)
        const normalized = normalizeFilterState(filters);
        
        // Build URL for 'real' environment
        const realUrl = buildPreviewUrl('real', normalized);
        const realUrlObj = new URL(realUrl);
        const parsedFromReal = parseFiltersFromUrl(realUrlObj.searchParams);
        
        // Build URL for 'project' environment with same filters
        const projectUrl = buildPreviewUrl('project', normalized);
        const projectUrlObj = new URL(projectUrl);
        const parsedFromProject = parseFiltersFromUrl(projectUrlObj.searchParams);
        
        // Both environments should preserve the same filter state
        expect(parsedFromReal).toEqual(normalized);
        expect(parsedFromProject).toEqual(normalized);
        expect(parsedFromReal).toEqual(parsedFromProject);
      }),
      { numRuns: 100 }
    );
  });

  /**
   * **Validates: Requirements 7.2**
   * 
   * Feature: site-preview, Property 6: Clipboard Copy Captures Current State
   * 
   * For any FilterState active in preview mode, the URL that would be copied
   * should encode that exact FilterState, and parsing it should reconstruct
   * the same state.
   */
  it('should capture current filter state in copyable URL', () => {
    fc.assert(
      fc.property(filterStateArbitrary, (filters) => {
        // Simulate building URL for clipboard (same as buildPreviewUrl)
        const clipboardUrl = buildPreviewUrl('real', filters);
        
        // Parse the URL that would be copied
        const urlObj = new URL(clipboardUrl);
        const parsedFilters = parseFiltersFromUrl(urlObj.searchParams);
        
        // The copied URL should reconstruct the exact filter state
        expect(parsedFilters).toEqual(filters);
      }),
      { numRuns: 100 }
    );
  });

  /**
   * **Validates: Requirements 4.2**
   * 
   * Feature: site-preview, Property 7: Filter Changes Update Data
   * 
   * For any two different FilterState objects, the query parameters
   * generated should be different, ensuring that filter changes will
   * result in different data being displayed.
   */
  it('should generate different query params for different filters', () => {
    fc.assert(
      fc.property(
        filterStateArbitrary,
        filterStateArbitrary,
        (filters1, filters2) => {
          // Skip if filters are identical
          fc.pre(JSON.stringify(filters1) !== JSON.stringify(filters2));
          
          const params1 = filtersToQueryParams(filters1);
          const params2 = filtersToQueryParams(filters2);
          
          // Different filters should produce different query strings
          expect(params1.toString()).not.toBe(params2.toString());
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Error handling property: Invalid query parameters should not crash
   * 
   * For any arbitrary query parameters (including malformed ones),
   * parseFiltersFromUrl should return a valid FilterState without throwing.
   */
  it('should handle invalid query parameters gracefully', () => {
    fc.assert(
      fc.property(
        fc.dictionary(
          fc.string({ minLength: 1, maxLength: 20 }),
          fc.string({ maxLength: 100 })
        ),
        (arbitraryParams) => {
          const params = new URLSearchParams(arbitraryParams);
          
          // Should not throw
          const result = parseFiltersFromUrl(params);
          
          // Should return a valid FilterState structure
          expect(result).toHaveProperty('estado');
          expect(result).toHaveProperty('cnl');
          expect(result).toHaveProperty('operadora');
          expect(result).toHaveProperty('periodoInicio');
          expect(result).toHaveProperty('periodoFim');
          
          // All values should be strings
          expect(typeof result.estado).toBe('string');
          expect(typeof result.cnl).toBe('string');
          expect(typeof result.operadora).toBe('string');
          expect(typeof result.periodoInicio).toBe('string');
          expect(typeof result.periodoFim).toBe('string');
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Idempotency property: Multiple round-trips should not change the result
   * 
   * For any FilterState, converting to URL and back multiple times
   * should always produce the same result.
   */
  it('should be idempotent for multiple round-trips', () => {
    fc.assert(
      fc.property(filterStateArbitrary, (filters) => {
        // First round-trip
        const url1 = buildPreviewUrl('real', filters);
        const parsed1 = parseFiltersFromUrl(new URL(url1).searchParams);
        
        // Second round-trip using parsed result
        const url2 = buildPreviewUrl('real', parsed1);
        const parsed2 = parseFiltersFromUrl(new URL(url2).searchParams);
        
        // Third round-trip
        const url3 = buildPreviewUrl('real', parsed2);
        const parsed3 = parseFiltersFromUrl(new URL(url3).searchParams);
        
        // All parsed results should be identical
        expect(parsed1).toEqual(filters);
        expect(parsed2).toEqual(filters);
        expect(parsed3).toEqual(filters);
        
        // All URLs should be identical
        expect(url1).toBe(url2);
        expect(url2).toBe(url3);
      }),
      { numRuns: 100 }
    );
  });
});
