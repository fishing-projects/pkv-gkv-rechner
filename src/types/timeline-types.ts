/** Timeline-Typen für die Lebensleiste */

export type TimelineEventType =
  | 'sabbatical'
  | 'gruendung'
  | 'kind'
  | 'teilzeit'
  | 'heirat'
  | 'immobilie';

/** Details je nach Event-Typ */
export interface SabbaticalDetails {
  dauerMonate: number;
}

export interface GruendungDetails {
  /** Keine zusätzlichen Details nötig — Jahr reicht */
}

export interface KindDetails {
  elternzeitMonate: number;
  elternzeitPartnerMonate: number;
  teilzeitWaehrendElternzeit: boolean;
  teilzeitProzent: number;
}

export interface TeilzeitDetails {
  bisAlter: number;
  bruttoJahresgehalt: number;
}

export interface HeiratDetails {
  /** Keine zusätzlichen Details nötig */
}

export interface ImmobilieDetails {
  /** Keine zusätzlichen Details nötig — informativ */
}

export type TimelineEventDetails =
  | SabbaticalDetails
  | GruendungDetails
  | KindDetails
  | TeilzeitDetails
  | HeiratDetails
  | ImmobilieDetails;

export interface TimelineEventDefinition {
  type: TimelineEventType;
  icon: string;
  label: string;
  description: string;
  maxInstances: number;
  hasDetails: boolean;
  gradient: string;
  /** true = gemeinsames Event (Kind/Heirat/Immobilie), false = individuell */
  shared: boolean;
}

export interface TimelineEvent {
  uid: string;
  type: TimelineEventType;
  age: number;
  details?: TimelineEventDetails;
  /** Im Paar-Modus: Welcher Person gehört das Event? */
  person?: 'A' | 'B';
  /** Gespiegeltes Event (read-only auf dem anderen Track) */
  readonly?: boolean;
}
