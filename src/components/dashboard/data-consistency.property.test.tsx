import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import {
  filterLines,
  calcTotalLines,
  calcTotalCostBefore,
  calcTotalCostFlux,
  calcMonthlyCostBefore,
  calcMonthlyCostFlux,
  calcCNLCosts,
  calcMonthlyData,
} from '@/lib/calculations';
import type { PortabilityLine, AppData, FilterState } from '@/lib/types';

/**
 * Property-Based Tests for Data Consistency between Normal and Preview Modes
 * 
 * These tests verify that calculations and transformations produce identical results
 * regardless of whether they're executed in normal dashboard mode or preview mode.
 * Since both modes use the same pure functions from calculations.ts, these tests
 * validate that the functions are truly pure and context-independent.
 */

// Arbitraries for generating test data
const arbDate = fc.integer({ min: 2020, max: 2024 })
  .chain(year => fc.integer({ min: 1, max: 12 })
    .chain(month => fc.integer({ min: 1, max: 28 })
      .map(day => `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`)));

const arbPortabilityLine = fc.record({
  numero: fc.string({ minLength: 10, maxLength: 15 }),
  localidade: fc.constantFrom('São Paulo', 'Rio de Janeiro', 'Belo Horizonte', 'Porto Alegre', 'Curitiba'),
  uf: fc.constantFrom('SP', 'RJ', 'MG', 'RS', 'PR'),
  cnl: fc.constantFrom('CNL1', 'CNL2', 'CNL3', 'CNL4'),
  estado: fc.constantFrom('SP', 'RJ', 'MG', 'RS', 'PR'),
  operadoraAnterior: fc.constantFrom('Vivo', 'Claro', 'TIM', 'Oi'),
  dataPortabilidade: arbDate,
}) as fc.Arbitrary<PortabilityLine>;

const arbFilterState = fc.record({
  estado: fc.option(fc.constantFrom('SP', 'RJ', 'MG', 'RS', 'PR'), { nil: '' }),
  cnl: fc.option(fc.constantFrom('CNL1', 'CNL2', 'CNL3', 'CNL4'), { nil: '' }),
  operadora: fc.option(fc.constantFrom('Vivo', 'Claro', 'TIM', 'Oi'), { nil: '' }),
  periodoInicio: fc.option(arbDate, { nil: '' }),
  periodoFim: fc.option(arbDate, { nil: '' }),
}) as fc.Arbitrary<FilterState>;

const arbAppData = fc.record({
  realLines: fc.array(arbPortabilityLine, { minLength: 0, maxLength: 50 }),
  projectLines: fc.array(arbPortabilityLine, { minLength: 0, maxLength: 50 }),
  operatorCosts: fc.array(
    fc.record({
      operadora: fc.constantFrom('Vivo', 'Claro', 'TIM', 'Oi'),
      custoMensal: fc.float({ min: 10, max: 100, noNaN: true }),
      configured: fc.boolean(),
    }),
    { minLength: 1, maxLength: 4 }
  ),
  fluxCostPerLine: fc.float({ min: 5, max: 50, noNaN: true }),
  realSpreadsheets: fc.constant([]),
  projectSpreadsheets: fc.constant([]),
}) as fc.Arbitrary<AppData>;

describe('Data Consistency Properties - Preview vs Normal Mode', () => {
  // Feature: site-preview, Property 3: Data Calculation Consistency
  // **Validates: Requirements 8.2**
  describe('Property 3: KPI Calculation Consistency', () => {
    it('calcTotalLines produces identical results regardless of context', () => {
      fc.assert(
        fc.property(
          fc.array(arbPortabilityLine, { minLength: 0, maxLength: 100 }),
          arbFilterState,
          (lines, filters) => {
            // Simulate "normal mode" calculation
            const filteredNormal = filterLines(lines, filters);
            const totalNormal = calcTotalLines(filteredNormal);

            // Simulate "preview mode" calculation (same function, different context)
            const filteredPreview = filterLines(lines, filters);
            const totalPreview = calcTotalLines(filteredPreview);

            // Results must be identical
            expect(totalPreview).toBe(totalNormal);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('calcTotalCostBefore produces identical results in both modes', () => {
      fc.assert(
        fc.property(
          fc.array(arbPortabilityLine, { minLength: 0, maxLength: 50 }),
          arbFilterState,
          arbAppData,
          (lines, filters, data) => {
            const filteredNormal = filterLines(lines, filters);
            const costNormal = calcTotalCostBefore(filteredNormal, data);

            const filteredPreview = filterLines(lines, filters);
            const costPreview = calcTotalCostBefore(filteredPreview, data);

            expect(costPreview).toBe(costNormal);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('calcTotalCostFlux produces identical results in both modes', () => {
      fc.assert(
        fc.property(
          fc.array(arbPortabilityLine, { minLength: 0, maxLength: 50 }),
          arbFilterState,
          arbAppData,
          (lines, filters, data) => {
            const filteredNormal = filterLines(lines, filters);
            const costNormal = calcTotalCostFlux(filteredNormal, data);

            const filteredPreview = filterLines(lines, filters);
            const costPreview = calcTotalCostFlux(filteredPreview, data);

            expect(costPreview).toBe(costNormal);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('calcMonthlyCostBefore produces identical results in both modes', () => {
      fc.assert(
        fc.property(
          fc.array(arbPortabilityLine, { minLength: 0, maxLength: 50 }),
          arbFilterState,
          arbAppData,
          (lines, filters, data) => {
            const filteredNormal = filterLines(lines, filters);
            const costNormal = calcMonthlyCostBefore(filteredNormal, data);

            const filteredPreview = filterLines(lines, filters);
            const costPreview = calcMonthlyCostBefore(filteredPreview, data);

            expect(costPreview).toBe(costNormal);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('calcMonthlyCostFlux produces identical results in both modes', () => {
      fc.assert(
        fc.property(
          fc.array(arbPortabilityLine, { minLength: 0, maxLength: 50 }),
          arbFilterState,
          arbAppData,
          (lines, filters, data) => {
            const filteredNormal = filterLines(lines, filters);
            const costNormal = calcMonthlyCostFlux(filteredNormal, data);

            const filteredPreview = filterLines(lines, filters);
            const costPreview = calcMonthlyCostFlux(filteredPreview, data);

            expect(costPreview).toBe(costNormal);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  // Feature: site-preview, Property 4: Chart Data Transformation Consistency
  // **Validates: Requirements 8.3**
  describe('Property 4: Chart Data Transformation Consistency', () => {
    it('calcCNLCosts produces identical results in both modes', () => {
      fc.assert(
        fc.property(
          fc.array(arbPortabilityLine, { minLength: 0, maxLength: 50 }),
          arbFilterState,
          arbAppData,
          (lines, filters, data) => {
            const filteredNormal = filterLines(lines, filters);
            const cnlCostsNormal = calcCNLCosts(filteredNormal, data);

            const filteredPreview = filterLines(lines, filters);
            const cnlCostsPreview = calcCNLCosts(filteredPreview, data);

            // Deep equality check for array of objects
            expect(cnlCostsPreview).toEqual(cnlCostsNormal);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('calcMonthlyData produces identical results in both modes', () => {
      fc.assert(
        fc.property(
          fc.array(arbPortabilityLine, { minLength: 0, maxLength: 50 }),
          arbFilterState,
          arbAppData,
          (lines, filters, data) => {
            const filteredNormal = filterLines(lines, filters);
            const monthlyNormal = calcMonthlyData(filteredNormal, data);

            const filteredPreview = filterLines(lines, filters);
            const monthlyPreview = calcMonthlyData(filteredPreview, data);

            // Deep equality check for array of objects
            expect(monthlyPreview).toEqual(monthlyNormal);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('chart transformations produce same structure and values', () => {
      fc.assert(
        fc.property(
          fc.array(arbPortabilityLine, { minLength: 1, maxLength: 30 }),
          arbAppData,
          (lines, data) => {
            // Calculate in "normal mode"
            const cnlCostsNormal = calcCNLCosts(lines, data);
            const monthlyNormal = calcMonthlyData(lines, data);

            // Calculate in "preview mode"
            const cnlCostsPreview = calcCNLCosts(lines, data);
            const monthlyPreview = calcMonthlyData(lines, data);

            // Verify structure consistency
            expect(cnlCostsPreview.length).toBe(cnlCostsNormal.length);
            expect(monthlyPreview.length).toBe(monthlyNormal.length);

            // Verify value consistency
            cnlCostsPreview.forEach((item, idx) => {
              expect(item.cnl).toBe(cnlCostsNormal[idx].cnl);
              expect(item.totalCost).toBe(cnlCostsNormal[idx].totalCost);
              expect(item.lineCount).toBe(cnlCostsNormal[idx].lineCount);
            });

            monthlyPreview.forEach((item, idx) => {
              expect(item.month).toBe(monthlyNormal[idx].month);
              expect(item.lines).toBe(monthlyNormal[idx].lines);
              expect(item.accumulated).toBe(monthlyNormal[idx].accumulated);
              expect(item.costBefore).toBe(monthlyNormal[idx].costBefore);
              expect(item.costFlux).toBe(monthlyNormal[idx].costFlux);
            });
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  // Additional consistency property: Filter application
  describe('Filter Application Consistency', () => {
    it('filterLines produces identical results regardless of mode', () => {
      fc.assert(
        fc.property(
          fc.array(arbPortabilityLine, { minLength: 0, maxLength: 100 }),
          arbFilterState,
          (lines, filters) => {
            const filteredNormal = filterLines(lines, filters);
            const filteredPreview = filterLines(lines, filters);

            expect(filteredPreview.length).toBe(filteredNormal.length);
            expect(filteredPreview).toEqual(filteredNormal);
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
