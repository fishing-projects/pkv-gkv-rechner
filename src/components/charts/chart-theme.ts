/** Gemeinsame Farben und Styles für alle Recharts-Diagramme */

export const CHART_COLORS = {
  gkv: {
    primary: '#2563EB',
    light: '#93C5FD',
    dark: '#1E40AF',
    area: 'rgba(37, 99, 235, 0.15)',
    stroke: '#2563EB',
  },
  pkv: {
    primary: '#EA580C',
    light: '#FDBA74',
    dark: '#C2410C',
    area: 'rgba(234, 88, 12, 0.15)',
    stroke: '#EA580C',
  },
  positive: '#16A34A',
  warning: '#EAB308',
  danger: '#DC2626',
  neutral: '#6B7280',
  grid: '#E5E7EB',
  text: '#374151',
  lightText: '#9CA3AF',
};

export const CHART_DEFAULTS = {
  margin: { top: 20, right: 20, bottom: 20, left: 20 },
  animationDuration: 800,
  strokeWidth: 2.5,
  dotRadius: 4,
  activeDotRadius: 6,
  fontSize: 12,
  fontFamily: 'Inter, system-ui, sans-serif',
};

/** Formatiert Achsen-Labels als EUR */
export function formatAxisCurrency(value: number): string {
  if (value >= 1000000) return `${(value / 1000000).toFixed(1)} Mio. €`;
  if (value >= 1000) return `${(value / 1000).toFixed(0)} Tsd. €`;
  return `${value} €`;
}

/** Formatiert Achsen-Labels als Prozent */
export function formatAxisPercent(value: number): string {
  return `${(value * 100).toFixed(1)}%`;
}
