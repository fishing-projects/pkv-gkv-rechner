import type { StateCreator } from 'zustand';

export interface WizardSlice {
  currentStep: number;
  completedSteps: number[];
  isCalculating: boolean;
  showResults: boolean;

  goToStep: (step: number) => void;
  markStepComplete: (step: number) => void;
  resetWizard: () => void;
  setCalculating: (v: boolean) => void;
  setShowResults: (v: boolean) => void;
}

const initialWizardState = {
  currentStep: 0,
  completedSteps: [] as number[],
  isCalculating: false,
  showResults: false,
};

export const createWizardSlice: StateCreator<WizardSlice, [], [], WizardSlice> = (set, get) => ({
  ...initialWizardState,

  goToStep: (step: number) => {
    // Dynamisches Maximum - wird von WizardContainer gesteuert
    const { completedSteps } = get();
    const maxAllowed = completedSteps.length > 0
      ? Math.max(...completedSteps) + 1
      : 0;
    if (step <= maxAllowed) {
      set({ currentStep: step });
    }
  },

  markStepComplete: (step: number) => {
    set((state) => ({
      completedSteps: state.completedSteps.includes(step)
        ? state.completedSteps
        : [...state.completedSteps, step].sort((a, b) => a - b),
    }));
  },

  resetWizard: () => {
    set(initialWizardState);
  },

  setCalculating: (v: boolean) => {
    set({ isCalculating: v });
  },

  setShowResults: (v: boolean) => {
    set({ showResults: v });
  },
});
