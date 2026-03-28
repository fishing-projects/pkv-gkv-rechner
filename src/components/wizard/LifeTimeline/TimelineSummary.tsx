import React from 'react';
import type { TimelineEvent } from '../../../types/timeline-types';
import { getEventDefinition } from './event-definitions';
import type { SabbaticalDetails, KindDetails, TeilzeitDetails } from '../../../types/timeline-types';

interface TimelineSummaryProps {
  events: TimelineEvent[];
  onRemove: (uid: string) => void;
  /** Im Paar-Modus: Zusätzliche Events von Person B anzeigen */
  eventsB?: TimelineEvent[];
  onRemoveB?: (uid: string) => void;
  /** Paar-Modus aktiv? */
  isPaarModus?: boolean;
}

function getEventSummary(event: TimelineEvent): string {
  switch (event.type) {
    case 'sabbatical': {
      const d = event.details as SabbaticalDetails | undefined;
      return d ? `${d.dauerMonate} Monate` : 'Keine Details';
    }
    case 'kind': {
      const d = event.details as KindDetails | undefined;
      if (!d) return 'Keine Details';
      const parts = [`${d.elternzeitMonate} Mon. Elternzeit`];
      if (d.elternzeitPartnerMonate > 0) parts.push(`${d.elternzeitPartnerMonate} Mon. Partner`);
      if (d.teilzeitWaehrendElternzeit) parts.push(`${d.teilzeitProzent}% Teilzeit`);
      return parts.join(', ');
    }
    case 'teilzeit': {
      const d = event.details as TeilzeitDetails | undefined;
      if (!d) return 'Keine Details';
      return `bis Alter ${d.bisAlter}, ${d.bruttoJahresgehalt.toLocaleString('de-DE')} €/Jahr`;
    }
    default:
      return '';
  }
}

function EventList({
  events,
  onRemove,
  readOnly = false,
}: {
  events: TimelineEvent[];
  onRemove: (uid: string) => void;
  readOnly?: boolean;
}) {
  if (events.length === 0) return null;

  return (
    <div className="divide-y divide-gray-100">
      {events.map((event) => {
        const def = getEventDefinition(event.type);
        if (!def) return null;
        const summary = getEventSummary(event);

        return (
          <div key={event.uid} className="flex items-center gap-3 py-2.5 group">
            <span
              className={`w-8 h-8 rounded-full bg-gradient-to-br ${def.gradient} flex items-center justify-center text-sm shadow-sm ${readOnly ? 'opacity-60' : ''}`}
            >
              {def.icon}
            </span>
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline gap-2">
                <span className="text-sm font-medium text-gray-900">{def.label}</span>
                <span className="text-xs text-gray-500">Alter {event.age}</span>
              </div>
              {summary && (
                <p className="text-xs text-gray-500 truncate">{summary}</p>
              )}
            </div>
            {!readOnly && (
              <button
                type="button"
                onClick={() => onRemove(event.uid)}
                className="text-xs text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                Entfernen
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

export const TimelineSummary: React.FC<TimelineSummaryProps> = ({
  events,
  onRemove,
  eventsB,
  onRemoveB,
  isPaarModus = false,
}) => {
  const allEmpty = events.length === 0 && (!eventsB || eventsB.length === 0);

  if (allEmpty) {
    return (
      <div className="text-center py-6 text-gray-400 text-sm">
        Noch keine Lebensereignisse geplant. Wähle oben ein Event und klicke auf den Zeitstrahl.
      </div>
    );
  }

  if (!isPaarModus) {
    return (
      <div className="space-y-2">
        <h4 className="text-sm font-semibold text-gray-700">Geplante Ereignisse</h4>
        <EventList events={events} onRemove={onRemove} />
      </div>
    );
  }

  // Paar-Modus: Gruppiert nach Gemeinsam / Person A / Person B
  const sharedEvents = events.filter((e) => {
    const def = getEventDefinition(e.type);
    return def?.shared;
  });
  const personalEventsA = events.filter((e) => {
    const def = getEventDefinition(e.type);
    return !def?.shared;
  });
  const personalEventsB = eventsB ?? [];

  return (
    <div className="space-y-4">
      {sharedEvents.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-1">Gemeinsam</h4>
          <EventList events={sharedEvents} onRemove={onRemove} />
        </div>
      )}
      {personalEventsA.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-1">Person A</h4>
          <EventList events={personalEventsA} onRemove={onRemove} />
        </div>
      )}
      {personalEventsB.length > 0 && onRemoveB && (
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-1">Person B</h4>
          <EventList events={personalEventsB} onRemove={onRemoveB} />
        </div>
      )}
    </div>
  );
};
