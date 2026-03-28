import React, { useCallback, useRef, useState } from 'react';
import type { TimelineEvent, TimelineEventType } from '../../../types/timeline-types';
import { EventToken } from './EventToken';

interface TimelineTrackProps {
  currentAge: number;
  retirementAge: number;
  events: TimelineEvent[];
  selectedType: TimelineEventType | null;
  onPlaceEvent: (age: number) => void;
  onRemoveEvent: (uid: string) => void;
  onClickEvent: (event: TimelineEvent) => void;
  onMoveEvent?: (uid: string, newAge: number) => void;
  /** Label für den Track (z.B. "Person A (Alter 30)") */
  label?: string;
  /** Events die als readonly angezeigt werden (gespiegelt aus anderem Track) */
  mirroredEvents?: TimelineEvent[];
}

export const TimelineTrack: React.FC<TimelineTrackProps> = ({
  currentAge,
  retirementAge,
  events,
  selectedType,
  onPlaceEvent,
  onRemoveEvent,
  onClickEvent,
  onMoveEvent,
  label,
  mirroredEvents = [],
}) => {
  const totalYears = retirementAge - currentAge;
  const trackRef = useRef<HTMLDivElement>(null);

  // Hover-State
  const [hoverAge, setHoverAge] = useState<number | null>(null);
  const [hoverPercent, setHoverPercent] = useState(0);

  // Drag-State
  const [dragUid, setDragUid] = useState<string | null>(null);
  const [dragAge, setDragAge] = useState<number | null>(null);
  const [dragPercent, setDragPercent] = useState(0);

  // Marker: jedes Jahr ein dünner Strich, jedes 5. Jahr dicker + Label
  const yearMarkers: number[] = [];
  for (let age = currentAge; age <= retirementAge; age++) {
    yearMarkers.push(age);
  }

  const labelMarkers: number[] = [];
  const firstLabel = Math.ceil(currentAge / 5) * 5;
  for (let age = firstLabel; age <= retirementAge; age += 5) {
    labelMarkers.push(age);
  }
  // Start und Ende immer anzeigen
  if (!labelMarkers.includes(currentAge)) labelMarkers.unshift(currentAge);
  if (!labelMarkers.includes(retirementAge)) labelMarkers.push(retirementAge);

  const ageToPercent = useCallback(
    (age: number) => ((age - currentAge) / totalYears) * 100,
    [currentAge, totalYears],
  );

  const percentToAge = useCallback(
    (percent: number) => {
      const raw = currentAge + (percent / 100) * totalYears;
      return Math.round(Math.max(currentAge, Math.min(retirementAge, raw)));
    },
    [currentAge, totalYears, retirementAge],
  );

  const getPercentFromEvent = useCallback(
    (e: React.MouseEvent | React.PointerEvent) => {
      if (!trackRef.current) return 0;
      const rect = trackRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      return Math.max(0, Math.min(100, (x / rect.width) * 100));
    },
    [],
  );

  // Hover-Handling
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (dragUid) return; // Während Drag keinen Hover anzeigen
    if (!selectedType) {
      setHoverAge(null);
      return;
    }
    const percent = getPercentFromEvent(e);
    const age = percentToAge(percent);
    setHoverAge(age);
    setHoverPercent(percent);
  };

  const handleMouseLeave = () => {
    if (!dragUid) setHoverAge(null);
  };

  // Track-Klick zum Platzieren
  const handleTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!selectedType || dragUid) return;
    const percent = getPercentFromEvent(e);
    const age = percentToAge(percent);
    if (age >= currentAge && age <= retirementAge) {
      onPlaceEvent(age);
    }
  };

  // Drag & Drop
  const handleDragStart = useCallback(
    (uid: string, e: React.PointerEvent) => {
      if (!onMoveEvent) return;
      setDragUid(uid);
      const ev = events.find((ev) => ev.uid === uid);
      if (ev) {
        setDragAge(ev.age);
        setDragPercent(ageToPercent(ev.age));
      }
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    },
    [events, ageToPercent, onMoveEvent],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragUid) return;
      const percent = getPercentFromEvent(e);
      const age = percentToAge(percent);
      setDragAge(age);
      setDragPercent(percent);
    },
    [dragUid, getPercentFromEvent, percentToAge],
  );

  const handlePointerUp = useCallback(() => {
    if (!dragUid || dragAge === null || !onMoveEvent) return;
    onMoveEvent(dragUid, dragAge);
    setDragUid(null);
    setDragAge(null);
  }, [dragUid, dragAge, onMoveEvent]);

  // Events mit Drag-Override
  const getEventPosition = (event: TimelineEvent) => {
    if (dragUid === event.uid && dragAge !== null) {
      return (dragPercent / 100) * 100; // Nutze smooth percent statt snapped
    }
    return ageToPercent(event.age);
  };

  const getEventAge = (event: TimelineEvent) => {
    if (dragUid === event.uid && dragAge !== null) {
      return dragAge;
    }
    return event.age;
  };

  return (
    <div className="w-full">
      {/* Optionaler Label */}
      {label && (
        <div className="text-xs font-semibold text-gray-600 mb-1.5">{label}</div>
      )}

      {/* Klickbare Track-Area */}
      <div
        ref={trackRef}
        className={`
          relative w-full h-20 rounded-xl
          bg-gradient-to-r from-blue-50 via-white to-gray-50
          border-2 ${selectedType ? 'border-blue-400 border-dashed cursor-crosshair' : 'border-gray-200'}
          transition-colors duration-200
          overflow-visible select-none
        `}
        onClick={handleTrackClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        {/* Mittellinie */}
        <div className="absolute top-1/2 left-2 right-2 h-0.5 bg-gray-300 -translate-y-1/2" />

        {/* Jahr-Marker (dünn für jedes Jahr, dick für jedes 5. Jahr) */}
        {yearMarkers.map((age) => {
          const isMajor = age % 5 === 0 || age === currentAge || age === retirementAge;
          return (
            <div
              key={age}
              className="absolute top-1/2 -translate-x-1/2"
              style={{ left: `${ageToPercent(age)}%` }}
            >
              <div
                className={`-translate-y-1/2 ${
                  isMajor ? 'w-px h-4 bg-gray-400' : 'w-px h-2 bg-gray-200'
                }`}
              />
            </div>
          );
        })}

        {/* Hover-Preview: Hilfslinie + Alter-Badge */}
        {hoverAge !== null && selectedType && !dragUid && (
          <>
            <div
              className="absolute top-0 bottom-0 w-px bg-blue-400 opacity-60 pointer-events-none"
              style={{ left: `${hoverPercent}%` }}
            />
            <div
              className="absolute -top-7 -translate-x-1/2 pointer-events-none z-30"
              style={{ left: `${hoverPercent}%` }}
            >
              <span className="bg-blue-600 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow">
                Alter {hoverAge}
              </span>
            </div>
          </>
        )}

        {/* Drag-Preview: Alter-Badge über dem gezogenen Token */}
        {dragUid && dragAge !== null && (
          <div
            className="absolute -top-7 -translate-x-1/2 pointer-events-none z-30"
            style={{ left: `${dragPercent}%` }}
          >
            <span className="bg-orange-600 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow animate-pulse">
              Alter {dragAge}
            </span>
          </div>
        )}

        {/* Gespiegelte Events (read-only) */}
        {mirroredEvents.map((event) => (
          <EventToken
            key={`mirror-${event.uid}`}
            event={{ ...event, age: getEventAge(event) }}
            positionPercent={ageToPercent(event.age)}
            onRemove={() => {}}
            onClick={() => {}}
            onDragStart={() => {}}
            isDragging={false}
            readOnly
          />
        ))}

        {/* Eigene Events */}
        {events.map((event) => (
          <EventToken
            key={event.uid}
            event={{ ...event, age: getEventAge(event) }}
            positionPercent={getEventPosition(event)}
            onRemove={onRemoveEvent}
            onClick={onClickEvent}
            onDragStart={handleDragStart}
            isDragging={dragUid === event.uid}
            readOnly={event.readonly}
          />
        ))}

        {/* Hinweis wenn leer */}
        {events.length === 0 && mirroredEvents.length === 0 && selectedType && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="text-sm text-blue-500 font-medium animate-pulse">
              Klicke auf den Zeitstrahl, um das Event zu platzieren
            </span>
          </div>
        )}
      </div>

      {/* Alter-Labels */}
      <div className="relative w-full h-6 mt-1">
        {labelMarkers.map((age) => (
          <span
            key={age}
            className="absolute text-xs text-gray-500 -translate-x-1/2 font-medium"
            style={{ left: `${ageToPercent(age)}%` }}
          >
            {age}
          </span>
        ))}
      </div>
    </div>
  );
};
