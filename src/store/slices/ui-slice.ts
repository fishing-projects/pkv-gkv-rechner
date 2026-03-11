import type { StateCreator } from 'zustand';

export interface UISlice {
  activeResultsTab: number;
  hoveredYear: number | null;
  isMobileNavOpen: boolean;
  glossaryOpen: boolean;
  glossaryActiveTerm: string | null;

  setActiveResultsTab: (tab: number) => void;
  setHoveredYear: (year: number | null) => void;
  toggleMobileNav: () => void;
  openGlossary: (term?: string) => void;
  closeGlossary: () => void;
}

const initialUIState = {
  activeResultsTab: 0,
  hoveredYear: null as number | null,
  isMobileNavOpen: false,
  glossaryOpen: false,
  glossaryActiveTerm: null as string | null,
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

  openGlossary: (term?: string) => {
    set({ glossaryOpen: true, glossaryActiveTerm: term ?? null });
  },

  closeGlossary: () => {
    set({ glossaryOpen: false, glossaryActiveTerm: null });
  },
});
