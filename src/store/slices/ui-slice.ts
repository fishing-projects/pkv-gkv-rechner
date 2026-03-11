import type { StateCreator } from 'zustand';

export interface UISlice {
  activeResultsTab: number;
  hoveredYear: number | null;
  isMobileNavOpen: boolean;

  setActiveResultsTab: (tab: number) => void;
  setHoveredYear: (year: number | null) => void;
  toggleMobileNav: () => void;
}

const initialUIState = {
  activeResultsTab: 0,
  hoveredYear: null as number | null,
  isMobileNavOpen: false,
};

export const createUISlice: StateCreator<UISlice, [], [], UISlice> = (set) => ({
  ...initialUIState,

  setActiveResultsTab: (tab: number) => {
    set({ activeResultsTab: tab });
  },

  setHoveredYear: (year: number | null) => {
    set({ hoveredYear: year });
  },

  toggleMobileNav: () => {
    set((state) => ({ isMobileNavOpen: !state.isMobileNavOpen }));
  },
});
