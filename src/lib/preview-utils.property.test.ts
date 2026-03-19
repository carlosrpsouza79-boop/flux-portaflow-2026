import { describe, it, expect, beforeEach } from 'vitest';
import fc from 'fast-check';
import {
  filtersToQueryParams,
  parseFiltersFromUrl,
  buildPreviewUrl,
} from './preview-utils';
import { FilterState } from './types';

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

// Arbitrary generator for valid ISO date strings (YYYY-MM-DD format)
const dateStringArbitrary = fc.tuple(
  fc.integer({ min: 2000, max: 2099 }),
  fc.integer({ min: 1, max: 12 }),
  fc.integer({ min: 1, max: 28 }) // Use 28 to avoid invalid dates
).map(([year, month, day]) => 
  `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
);

// Arbitrary generator for FilterState
// Date fields use valid date strings, other fields use arbitrary strings
const filterStateArbitrary = fc.record({
  estado: fc.option(fc.string(), { nil: '' }),
  cnl: fc.option(fc.string(), { nil: '' }),
  operadora: fc.option(fc.string(), { nil: '' }),
  periodoInicio: fc.option(dateStringArbitrary, { nil: '' }),
  periodoFim: fc.option(dateStringArbitrary, { nil: '' }),
});

describe('Preview URL Properties', () => {
  beforeEach(() => {
    // Mock window.location.origin for buildPreviewUrl
    Object.defineProperty(window, 'location', {
      value: { origin: 'http://localhost:3000' },
      writable: true,
      configurable: true,
    });
  });

  // Feature: site-preview, Property 1: Filter State Round-Trip via URL
  it('should preserve filter state through URL round-trip', () => {
    fc.assert(
      fc.property(filterStateArbitrary, (filters) => {
        // Normalize the input (our system treats whitespace-only as empty)
        const normalized = normalizeFilterState(filters);
        
        // Convert filters to query params
        const params = filtersToQueryParams(normalized);
        
        // Parse back from query params
        const parsed = parseFiltersFromUrl(params);
        
        // Should be equivalent to normalized input
        expect(parsed).toEqual(normalized);
      }),
      { numRuns: 100 }
    );
  });

  // Feature: site-preview, Property 5: URL Uniqueness for Different Filter States
  it('should generate different URLs for different filter states', () => {
    fc.assert(
      fc.property(
        filterStateArbitrary,
        filterStateArbitrary,
        (filters1, filters2) => {
          // Skip if filters are identical
          fc.pre(!areFiltersEqual(filters1, filters2));
          
          const url1 = buildPreviewUrl('real', filters1);
          const url2 = buildPreviewUrl('real', filters2);
          
          // Different filter states should produce different URLs
          expect(url1).not.toBe(url2);
        }
      ),
      { numRuns: 100 }
    );
  });

  // Feature: site-preview, Property 6: Clipboard Copy Captures Current State
  it('should capture current filter state in generated URL', () => {
    fc.assert(
      fc.property(
        filterStateArbitrary,
        fc.constantFrom('real' as const, 'project' as const),
        (filters, environment) => {
          // Normalize the input (our system treats whitespace-only as empty)
          const normalized = normalizeFilterState(filters);
          
          // Build URL (simulating what would be copied to clipboard)
          const url = buildPreviewUrl(environment, normalized);
          
          // Parse URL to extract filters
          const urlObj = new URL(url);
          const parsed = parseFiltersFromUrl(urlObj.searchParams);
          
          // Parsed filters should match normalized input
          expect(parsed).toEqual(normalized);
        }
      ),
      { numRuns: 100 }
    );
  });

  // Additional property: Query params conversion is idempotent
  it('should be idempotent when converting filters to params and back', () => {
    fc.assert(
      fc.property(filterStateArbitrary, (filters) => {
        // Normalize the input (our system treats whitespace-only as empty)
        const normalized = normalizeFilterState(filters);
        // First round-trip
        const params1 = filtersToQueryParams(normalized);
        const parsed1 = parseFiltersFromUrl(params1);
        
        // Second round-trip
        const params2 = filtersToQueryParams(parsed1);
        const parsed2 = parseFiltersFromUrl(params2);
        
        // Should be stable after first conversion
        expect(parsed2).toEqual(parsed1);
        expect(params2.toString()).toBe(params1.toString());
      }),
      { numRuns: 100 }
    );
  });

  // Additional property: Empty filters produce empty or minimal query string
  it('should produce empty query string for empty filters', () => {
    const emptyFilters: FilterState = {
      estado: '',
      cnl: '',
      operadora: '',
      periodoInicio: '',
      periodoFim: '',
    };

    const params = filtersToQueryParams(emptyFilters);
    expect(params.toString()).toBe('');
  });

  // Additional property: Non-empty filters always produce non-empty query string
  it('should produce non-empty query string when at least one filter is set', () => {
    fc.assert(
      fc.property(
        fc.record({
          estado: fc.string().filter(s => s.length > 0),
          cnl: fc.option(fc.string(), { nil: '' }),
          operadora: fc.option(fc.string(), { nil: '' }),
          periodoInicio: fc.option(fc.string(), { nil: '' }),
          periodoFim: fc.option(fc.string(), { nil: '' }),
        }),
        (filters) => {
          const params = filtersToQueryParams(filters);
          expect(params.toString().length).toBeGreaterThan(0);
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Helper function to check if two FilterState objects are equal
function areFiltersEqual(f1: FilterState, f2: FilterState): boolean {
  return (
    f1.estado === f2.estado &&
    f1.cnl === f2.cnl &&
    f1.operadora === f2.operadora &&
    f1.periodoInicio === f2.periodoInicio &&
    f1.periodoFim === f2.periodoFim
  );
}
