import React from 'react';
import type { TimelineEventType } from '../../../types/timeline-types';
import { EVENT_DEFINITIONS, getEventDefinition } from './event-definitions';

interface EventPaletteProps {
  selectedType: TimelineEventType | null;
  onSelect: (type: TimelineEventType | null) => void;
  getInstanceCount: (type: TimelineEventType) => number;
  canPlace: (type: TimelineEventType) => boolean;
  /** Im Paar-Modus: Nur bestimmte Event-Typen anzeigen */
  filterTypes?: TimelineEventType[];
  /** Event-Typen ausschließen (z.B. Heirat wenn bereits verheiratet) */
  excludeTypes?: TimelineEventType[];
}

export const EventPalette: React.FC<EventPaletteProps> = ({
  selectedType,
  onSelect,
  getInstanceCount,
  canPlace,
  filterTypes,
  excludeTypes,
}) => {
  let definitions = filterTypes
    ? EVENT_DEFINITIONS.filter((d) => filterTypes.includes(d.type))
    : EVENT_DEFINITIONS;

  if (excludeTypes?.length) {
    definitions = definitions.filter((d) => !excludeTypes.includes(d.type));
  }

  return (
    <div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
        {definitions.map((def) => {
          const count = getInstanceCount(def.type);
          const isSelected = selectedType === def.type;
          const isDisabled = !canPlace(def.type);

          return (
            <button
              key={def.type}
              type="button"
              onClick={() => {
                if (isDisabled) return;
                onSelect(isSelected ? null : def.type);
              }}
              disabled={isDisabled}
              className={`
                relative flex flex-col items-center gap-1.5 p-3 rounded-xl
                border-2 transition-all duration-200
                ${isSelected
                  ? 'border-blue-500 bg-blue-50 shadow-md scale-[1.03]'
                  : isDisabled
                    ? 'border-gray-200 bg-gray-50 opacity-50 cursor-not-allowed'
                    : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm cursor-pointer'
                }
              `}
            >
              <span className="text-2xl">{def.icon}</span>
              <span className="text-xs font-medium text-gray-700">{def.label}</span>

              {/* Counter-Badge */}
              {count > 0 && (
                <span className={`
                  absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full text-[10px] font-bold
                  flex items-center justify-center
                  bg-gradient-to-br ${def.gradient} text-white shadow-sm
                `}>
                  {count}
                </span>
              )}

              {/* Max-Hinweis */}
              {isDisabled && (
                <span className="text-[10px] text-gray-400">max. {def.maxInstances}</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Hilfstext */}
      {!selectedType && (
        <p className="text-xs text-gray-400 mt-2 text-center">
          Wähle ein Ereignis, dann klicke auf den Zeitstrahl
        </p>
      )}
      {selectedType && (
        <p className="text-xs text-blue-500 mt-2 text-center font-medium">
          {getEventDefinition(selectedType)?.icon} {getEventDefinition(selectedType)?.label} ausgewählt — klicke auf den Zeitstrahl zum Platzieren
        </p>
      )}
    </div>
  );
};
