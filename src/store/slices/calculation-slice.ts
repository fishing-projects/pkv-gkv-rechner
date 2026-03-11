import type { StateCreator } from 'zustand';
import type { CalculationResult } from '../../types/calculation';
import type { CoupleCalculationResult } from '../../types/couple';

export interface CalculationSlice {
  result: CalculationResult | null;
  coupleResult: CoupleCalculationResult | null;
  lastCalculatedAt: number | null;

  setResult: (result: CalculationResult) => void;
  setCoupleResult: (result: CoupleCalculationResult) => void;
  clearResult: () => void;
  clearCoupleResult: () => void;
}

const initialCalculationState = {
  result: null as CalculationResult | null,
  coupleResult: null as CoupleCalculationResult | null,
  lastCalculatedAt: null as number | null,
};

export const createCalculationSlice: StateCreator<CalculationSlice, [], [], CalculationSlice> = (set) => ({
  ...initialCalculationState,

  setResult: (result: CalculationResult) => {
    set({
      result,
      lastCalculatedAt: Date.now(),
    });
  },

  setCoupleResult: (result: CoupleCalculationResult) => {
    set({
      coupleResult: result,
      lastCalculatedAt: Date.now(),
    });
  },

  clearResult: () => {
    set({ result: null, lastCalculatedAt: null });
  },

  clearCoupleResult: () => {
    set({ coupleResult: null });
  },
});
