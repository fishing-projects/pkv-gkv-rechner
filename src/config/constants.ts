/** App-weite Konstanten */

export const APP_NAME = 'PKV vs. GKV Vergleichsrechner';
export const APP_VERSION = '1.0.0';
export const CURRENT_YEAR = 2025;

/** Projektionszeitraum */
export const PROJECTION_END_AGE = 90;
export const MIN_ALTER = 18;
export const MAX_ALTER = 65;

/** Wizard-Schritte */
export const WIZARD_STEPS = [
  { id: 0, label: 'Persönliche Daten', shortLabel: 'Person', icon: 'user' },
  { id: 1, label: 'Karriereplanung', shortLabel: 'Karriere', icon: 'briefcase' },
  { id: 2, label: 'Familienstand', shortLabel: 'Familie', icon: 'heart' },
  { id: 3, label: 'Familienplanung', shortLabel: 'Planung', icon: 'baby' },
  { id: 4, label: 'Gesundheit', shortLabel: 'Gesundheit', icon: 'activity' },
  { id: 5, label: 'Leistungswünsche', shortLabel: 'Leistungen', icon: 'star' },
  { id: 6, label: 'Finanzen', shortLabel: 'Finanzen', icon: 'wallet' },
  { id: 7, label: 'Szenarien', shortLabel: 'Szenarien', icon: 'layers' },
] as const;

/** Farbschema */
export const COLORS = {
  gkv: {
    primary: '#2563EB',
    light: '#93C5FD',
    dark: '#1E40AF',
    area: 'rgba(37, 99, 235, 0.15)',
    bg: '#EFF6FF',
  },
  pkv: {
    primary: '#EA580C',
    light: '#FDBA74',
    dark: '#C2410C',
    area: 'rgba(234, 88, 12, 0.15)',
    bg: '#FFF7ED',
  },
  positive: '#16A34A',
  warning: '#EAB308',
  danger: '#DC2626',
  neutral: '#6B7280',
  phases: {
    employment: '#3B82F6',
    selfEmployment: '#8B5CF6',
    civilServant: '#0EA5E9',
    elternzeit: '#A855F7',
    sabbatical: '#F59E0B',
    unemployment: '#EF4444',
    retirement: '#6B7280',
  },
} as const;

/** Szenario-Presets */
export const SCENARIO_DEFAULTS = {
  optimistisch: {
    gkvSteigerung: 0.02,
    pkvSteigerung: 0.02, // Gleich wie GKV (im Erwerbsalter, im Rentenalter 1%)
    gehaltsentwicklung: 0.035,
    inflation: 0.015,
  },
  realistisch: {
    gkvSteigerung: 0.03,
    pkvSteigerung: 0.03, // Gleich wie GKV (im Erwerbsalter, im Rentenalter 1%)
    gehaltsentwicklung: 0.025,
    inflation: 0.02,
  },
  konservativ: {
    gkvSteigerung: 0.035,
    pkvSteigerung: 0.035, // Gleich wie GKV (im Erwerbsalter, im Rentenalter 1%)
    gehaltsentwicklung: 0.015,
    inflation: 0.025,
  },
  worstCase: {
    gkvSteigerung: 0.04,
    pkvSteigerung: 0.04, // Gleich wie GKV (im Erwerbsalter, im Rentenalter 1%)
    gehaltsentwicklung: 0.01,
    inflation: 0.035,
  },
} as const;
