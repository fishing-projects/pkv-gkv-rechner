import React, { useState } from 'react';
import { useInsuranceStore } from '../../../store';
import { StepIntro } from '../../ui';
import { EventPalette } from '../LifeTimeline/EventPalette';
import { TimelineTrack } from '../LifeTimeline/TimelineTrack';
import { TimelineSummary } from '../LifeTimeline/TimelineSummary';
import { EventDetailPopup } from '../LifeTimeline/EventDetailPopup';
import { useTimelineState } from '../LifeTimeline/useTimelineState';
import { getEventDefinition } from '../LifeTimeline/event-definitions';
import type { TimelineEvent, TimelineEventType } from '../../../types/timeline-types';

export const StepLifeTimeline: React.FC = () => {
  const { rechnerModus, familienstand } = useInsuranceStore();
  const isPaar = rechnerModus === 'paar';

  // Wenn bereits verheiratet/verpartnert, Heirat-Event nicht anbieten
  const istBereitsVerheiratet = familienstand === 'verheiratet' || familienstand === 'lebenspartnerschaft';
  const excludeTypes: TimelineEventType[] = istBereitsVerheiratet ? ['heirat'] : [];

  // Person A (oder Einzel)
  const stateA = useTimelineState(isPaar ? 'A' : 'einzel');

  // Person B (nur im Paar-Modus)
  const stateB = useTimelineState(isPaar ? 'B' : 'einzel');

  // Event für Detail-Popup
  const [editingEvent, setEditingEvent] = useState<TimelineEvent | null>(null);
  const [editingPerson, setEditingPerson] = useState<'A' | 'B'>('A');

  const handlePlaceEvent = (age: number, person: 'A' | 'B' = 'A') => {
    const state = person === 'B' ? stateB : stateA;
    const placed = state.placeEvent(age);
    if (placed) {
      const def = getEventDefinition(placed.type);
      if (def?.hasDetails) {
        setEditingEvent(placed);
        setEditingPerson(person);
      }
    }
  };

  const handleClickEvent = (event: TimelineEvent, person: 'A' | 'B' = 'A') => {
    if (event.readonly) return;
    const def = getEventDefinition(event.type);
    if (def?.hasDetails) {
      setEditingEvent(event);
      setEditingPerson(person);
    }
  };

  const handleSaveDetails = (uid: string, details: import('../../../types/timeline-types').TimelineEventDetails) => {
    const state = editingPerson === 'B' ? stateB : stateA;
    state.updateEventDetails(uid, details);
    setEditingEvent(null);
  };

  // Wenn bereits verheiratet: bestehende Heirat-Events entfernen
  React.useEffect(() => {
    if (!istBereitsVerheiratet) return;
    for (const e of stateA.events) {
      if (e.type === 'heirat') stateA.removeEvent(e.uid);
    }
    if (isPaar) {
      for (const e of stateB.events) {
        if (e.type === 'heirat') stateB.removeEvent(e.uid);
      }
    }
  }, [istBereitsVerheiratet]); // eslint-disable-line react-hooks/exhaustive-deps

  // Im Paar-Modus: Gemeinsame Events von Person A werden auf Person B gespiegelt
  const sharedEventsForB = isPaar ? stateA.getSharedEvents() : [];

  // Individuelle Event-Typen für Person B (keine shared, kein Gründung)
  const individualTypes: TimelineEventType[] = ['sabbatical', 'teilzeit'];

  return (
    <div className="space-y-6">
      <StepIntro
        icon="🎯"
        text={isPaar
          ? 'Platziere wichtige Lebensereignisse für beide Personen auf dem Zeitstrahl. Gemeinsame Ereignisse (Kind, Heirat, Immobilie) werden auf Person A gesetzt und automatisch bei Person B gespiegelt. Alle Events sind optional — du kannst diesen Schritt auch überspringen.'
          : 'Platziere wichtige Lebensereignisse auf deinem Zeitstrahl. Das Modell berücksichtigt diese bei der Beitragsprojektion — z.B. Elternzeit, Sabbatical oder Selbstständigkeit. Alle Events sind optional.'
        }
      />

      {/* === EINZEL-MODUS === */}
      {!isPaar && (
        <>
          {/* Event-Palette */}
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-2">
              1. Ereignis auswählen
            </h3>
            <EventPalette
              selectedType={stateA.selectedType}
              onSelect={stateA.setSelectedType}
              getInstanceCount={stateA.getInstanceCount}
              canPlace={stateA.canPlace}
              excludeTypes={excludeTypes}
            />
          </div>

          {/* Zeitstrahl */}
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-2">
              2. Auf dem Zeitstrahl platzieren
            </h3>
            <TimelineTrack
              currentAge={stateA.currentAge}
              retirementAge={stateA.retirementAge}
              events={stateA.events}
              selectedType={stateA.selectedType}
              onPlaceEvent={(age) => handlePlaceEvent(age, 'A')}
              onRemoveEvent={stateA.removeEvent}
              onClickEvent={(e) => handleClickEvent(e, 'A')}
              onMoveEvent={stateA.moveEvent}
            />
          </div>

          {/* Zusammenfassung */}
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-gray-700">
                Deine Lebensplanung
              </h3>
              {stateA.events.length > 0 && (
                <button
                  type="button"
                  onClick={stateA.clearAll}
                  className="text-xs text-red-500 hover:text-red-700"
                >
                  Alle entfernen
                </button>
              )}
            </div>
            <TimelineSummary events={stateA.events} onRemove={stateA.removeEvent} />
          </div>
        </>
      )}

      {/* === PAAR-MODUS === */}
      {isPaar && (
        <>
          {/* Gemeinsame Events-Palette */}
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-2">
              1. Gemeinsame Ereignisse (für beide)
            </h3>
            <EventPalette
              selectedType={stateA.selectedType}
              onSelect={stateA.setSelectedType}
              getInstanceCount={stateA.getInstanceCount}
              canPlace={stateA.canPlace}
              excludeTypes={excludeTypes}
            />
          </div>

          {/* Track Person A */}
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-2">
              Person A
            </h3>
            <TimelineTrack
              currentAge={stateA.currentAge}
              retirementAge={stateA.retirementAge}
              events={stateA.events}
              selectedType={stateA.selectedType}
              onPlaceEvent={(age) => handlePlaceEvent(age, 'A')}
              onRemoveEvent={stateA.removeEvent}
              onClickEvent={(e) => handleClickEvent(e, 'A')}
              onMoveEvent={stateA.moveEvent}
              label={`Person A (Alter ${stateA.currentAge})`}
            />
          </div>

          {/* Track Person B */}
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-2">
              Person B — Individuelle Ereignisse
            </h3>
            <EventPalette
              selectedType={stateB.selectedType}
              onSelect={stateB.setSelectedType}
              getInstanceCount={stateB.getInstanceCount}
              canPlace={stateB.canPlace}
              filterTypes={individualTypes}
            />
            <div className="mt-3">
              <TimelineTrack
                currentAge={stateB.currentAge}
                retirementAge={stateB.retirementAge}
                events={stateB.events}
                selectedType={stateB.selectedType}
                onPlaceEvent={(age) => handlePlaceEvent(age, 'B')}
                onRemoveEvent={stateB.removeEvent}
                onClickEvent={(e) => handleClickEvent(e, 'B')}
                onMoveEvent={stateB.moveEvent}
                label={`Person B (Alter ${stateB.currentAge})`}
                mirroredEvents={sharedEventsForB}
              />
            </div>
          </div>

          {/* Gemeinsame Zusammenfassung */}
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-gray-700">
                Lebensplanung
              </h3>
              {(stateA.events.length > 0 || stateB.events.length > 0) && (
                <button
                  type="button"
                  onClick={() => { stateA.clearAll(); stateB.clearAll(); }}
                  className="text-xs text-red-500 hover:text-red-700"
                >
                  Alle entfernen
                </button>
              )}
            </div>
            <TimelineSummary
              events={stateA.events}
              onRemove={stateA.removeEvent}
              eventsB={stateB.events}
              onRemoveB={stateB.removeEvent}
              isPaarModus
            />
          </div>
        </>
      )}

      {/* Info-Box */}
      <div className="text-xs text-gray-500 bg-blue-50 rounded-lg p-3 border border-blue-100">
        <strong>Tipp:</strong> Du kannst diesen Schritt auch überspringen — alle Ereignisse sind optional.
        Klicke auf ein platziertes Event, um Details anzupassen. Ziehe Events, um das Alter zu ändern.
      </div>

      {/* Detail-Popup */}
      <EventDetailPopup
        event={editingEvent}
        onSave={handleSaveDetails}
        onClose={() => setEditingEvent(null)}
      />
    </div>
  );
};
