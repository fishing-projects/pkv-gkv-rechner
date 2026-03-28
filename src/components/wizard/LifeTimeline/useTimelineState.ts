import { useState, useCallback, useEffect, useRef } from 'react';
import type { TimelineEvent, TimelineEventType, TimelineEventDetails } from '../../../types/timeline-types';
import { EVENT_DEFINITIONS, getEventDefinition } from './event-definitions';
import { useInsuranceStore } from '../../../store';
import {
  reverseTransformToTimeline,
  transformTimelineToFormData,
  reverseTransformPartnerToTimeline,
  transformTimelineToPartnerFormData,
} from '../../../engine/timeline-transform';

type PersonMode = 'einzel' | 'A' | 'B';

export function useTimelineState(person: PersonMode = 'einzel') {
  const store = useInsuranceStore();
  const { updateFormData } = store;

  const currentAge = person === 'B' ? store.partnerAlter : store.alter;
  const retirementAge = person === 'B' ? store.partnerRenteneintrittsalter : store.renteneintrittsalter;

  // Einmalige Initialisierung aus Store-Daten (Zurück-Navigation)
  const initializedRef = useRef(false);
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [selectedType, setSelectedType] = useState<TimelineEventType | null>(null);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    let restored: TimelineEvent[];

    if (person === 'B') {
      restored = reverseTransformPartnerToTimeline(
        {
          partnerSabbaticalGeplant: store.partnerSabbaticalGeplant,
          partnerSabbaticalJahr: store.partnerSabbaticalJahr,
          partnerSabbaticalDauerMonate: store.partnerSabbaticalDauerMonate,
          partnerGeplanteTeilzeiten: store.partnerGeplanteTeilzeiten,
        },
        currentAge,
      );
    } else {
      restored = reverseTransformToTimeline(
        {
          sabbaticalGeplant: store.sabbaticalGeplant,
          sabbaticalJahr: store.sabbaticalJahr,
          sabbaticalDauerMonate: store.sabbaticalDauerMonate,
          selbststaendigkeitGeplant: store.selbststaendigkeitGeplant,
          selbststaendigkeitJahr: store.selbststaendigkeitJahr,
          geplanteTeilzeiten: store.geplanteTeilzeiten,
          weitereKinderGeplant: store.weitereKinderGeplant,
          geplanteKinder: store.geplanteKinder,
          heiratGeplant: false,
          heiratJahr: null,
        },
        currentAge,
      );
    }

    if (restored.length > 0) {
      setEvents(restored);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Bei Event-Änderungen: Transform → Store
  useEffect(() => {
    if (person === 'B') {
      const transformed = transformTimelineToPartnerFormData(events, currentAge);
      updateFormData(transformed);
    } else {
      const transformed = transformTimelineToFormData(events, currentAge);
      updateFormData(transformed);
    }
  }, [events, currentAge, updateFormData, person]);

  const getInstanceCount = useCallback(
    (type: TimelineEventType) => events.filter((e) => e.type === type).length,
    [events],
  );

  const canPlace = useCallback(
    (type: TimelineEventType) => {
      const def = EVENT_DEFINITIONS.find((d) => d.type === type);
      if (!def) return false;
      return getInstanceCount(type) < def.maxInstances;
    },
    [getInstanceCount],
  );

  const placeEvent = useCallback(
    (age: number): TimelineEvent | null => {
      if (!selectedType || !canPlace(selectedType)) return null;

      const newEvent: TimelineEvent = {
        uid: `${selectedType}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: selectedType,
        age,
      };

      setEvents((prev) => [...prev, newEvent].sort((a, b) => a.age - b.age));

      // Deselektieren wenn maxInstances erreicht
      const def = EVENT_DEFINITIONS.find((d) => d.type === selectedType);
      if (def && getInstanceCount(selectedType) + 1 >= def.maxInstances) {
        setSelectedType(null);
      }

      return newEvent;
    },
    [selectedType, canPlace, getInstanceCount],
  );

  const removeEvent = useCallback((uid: string) => {
    setEvents((prev) => prev.filter((e) => e.uid !== uid));
  }, []);

  const updateEventDetails = useCallback((uid: string, details: TimelineEventDetails) => {
    setEvents((prev) =>
      prev.map((e) => (e.uid === uid ? { ...e, details } : e)),
    );
  }, []);

  const moveEvent = useCallback((uid: string, newAge: number) => {
    setEvents((prev) =>
      prev
        .map((e) => (e.uid === uid ? { ...e, age: newAge } : e))
        .sort((a, b) => a.age - b.age),
    );
  }, []);

  const clearAll = useCallback(() => {
    setEvents([]);
    setSelectedType(null);
  }, []);

  /**
   * Gibt die gemeinsamen Events (Kind/Heirat/Immobilie) als readonly-Kopien zurück,
   * für die Anzeige auf dem Partner-Track.
   */
  const getSharedEvents = useCallback((): TimelineEvent[] => {
    return events
      .filter((e) => {
        const def = getEventDefinition(e.type);
        return def?.shared === true;
      })
      .map((e) => ({ ...e, readonly: true }));
  }, [events]);

  return {
    events,
    selectedType,
    setSelectedType,
    placeEvent,
    removeEvent,
    updateEventDetails,
    moveEvent,
    clearAll,
    canPlace,
    getInstanceCount,
    getSharedEvents,
    currentAge,
    retirementAge,
  };
}
