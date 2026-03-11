// src/types/edu.ts

export type AlertSeverity = 'warning' | 'caution' | 'info' | 'success';

export interface EduTrigger {
  id: string;
  severity: AlertSeverity;
  text: string;
}

export interface EduFactor {
  title: string;
  explanation: string;
  annualImpactEur: number;
  stepId: string;
  eduCardIndex?: number;
}

export interface GlossaryEntry {
  term: string;
  short: string;
  long: string;
  learnMore?: string;
}
