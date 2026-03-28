import type { TimelineEventDefinition } from '../../../types/timeline-types';

export const EVENT_DEFINITIONS: TimelineEventDefinition[] = [
  {
    type: 'sabbatical',
    icon: '🏖️',
    label: 'Sabbatical',
    description: 'Berufliche Auszeit',
    maxInstances: 2,
    hasDetails: true,
    gradient: 'from-amber-400 to-orange-500',
    shared: false,
  },
  {
    type: 'gruendung',
    icon: '🚀',
    label: 'Selbstständigkeit',
    description: 'Wechsel in die Selbstständigkeit',
    maxInstances: 1,
    hasDetails: false,
    gradient: 'from-purple-400 to-violet-600',
    shared: false,
  },
  {
    type: 'kind',
    icon: '👶',
    label: 'Kind',
    description: 'Nachwuchs geplant',
    maxInstances: 4,
    hasDetails: true,
    gradient: 'from-pink-400 to-rose-500',
    shared: true,
  },
  {
    type: 'teilzeit',
    icon: '⏰',
    label: 'Teilzeit',
    description: 'Reduzierte Arbeitszeit',
    maxInstances: 3,
    hasDetails: true,
    gradient: 'from-cyan-400 to-blue-500',
    shared: false,
  },
  {
    type: 'heirat',
    icon: '💍',
    label: 'Heirat',
    description: 'Eheschließung',
    maxInstances: 1,
    hasDetails: false,
    gradient: 'from-rose-300 to-pink-500',
    shared: true,
  },
  {
    type: 'immobilie',
    icon: '🏠',
    label: 'Immobilie',
    description: 'Immobilienkauf',
    maxInstances: 2,
    hasDetails: false,
    gradient: 'from-emerald-400 to-green-600',
    shared: true,
  },
];

export function getEventDefinition(type: string): TimelineEventDefinition | undefined {
  return EVENT_DEFINITIONS.find((d) => d.type === type);
}

/** Nur individuelle Events (nicht shared) */
export function getIndividualDefinitions(): TimelineEventDefinition[] {
  return EVENT_DEFINITIONS.filter((d) => !d.shared);
}

/** Nur gemeinsame Events (shared) */
export function getSharedDefinitions(): TimelineEventDefinition[] {
  return EVENT_DEFINITIONS.filter((d) => d.shared);
}
