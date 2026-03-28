import React from 'react';
import type { TimelineEvent } from '../../../types/timeline-types';
import { getEventDefinition } from './event-definitions';

interface EventTokenProps {
  event: TimelineEvent;
  positionPercent: number;
  onRemove: (uid: string) => void;
  onClick: (event: TimelineEvent) => void;
  onDragStart: (uid: string, e: React.PointerEvent) => void;
  isDragging: boolean;
  /** Gespiegeltes Event — kein Drag, kein Remove */
  readOnly?: boolean;
}

export const EventToken: React.FC<EventTokenProps> = ({
  event,
  positionPercent,
  onRemove,
  onClick,
  onDragStart,
  isDragging,
  readOnly = false,
}) => {
  const def = getEventDefinition(event.type);
  if (!def) return null;

  return (
    <div
      className="absolute -translate-x-1/2 -translate-y-1/2 top-1/2 group"
      style={{
        left: `${positionPercent}%`,
        zIndex: isDragging ? 50 : 10,
        transition: isDragging ? 'none' : 'left 0.15s ease-out',
      }}
    >
      {/* Alter-Badge — permanent sichtbar */}
      <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap pointer-events-none">
        <span className="text-[10px] font-semibold text-gray-600 bg-white/90 px-1 rounded shadow-sm">
          {event.age}
        </span>
      </div>

      <button
        type="button"
        onClick={() => !readOnly && onClick(event)}
        onPointerDown={(e) => {
          if (readOnly) return;
          e.preventDefault();
          onDragStart(event.uid, e);
        }}
        className={`
          w-10 h-10 rounded-full bg-gradient-to-br ${def.gradient}
          flex items-center justify-center text-lg
          shadow-md hover:shadow-lg
          transition-all duration-200
          ring-2 ring-white
          ${isDragging ? 'scale-125 shadow-xl opacity-80 cursor-grabbing' : ''}
          ${readOnly ? 'cursor-default opacity-60' : 'cursor-grab hover:scale-110'}
          ${!isDragging ? 'animate-pop-in' : ''}
        `}
        title={`${def.label} (Alter ${event.age})`}
      >
        {def.icon}
      </button>

      {/* Tooltip (nur nicht-dragging, nicht-readonly) */}
      {!isDragging && !readOnly && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">
          <div className="bg-gray-900 text-white text-xs rounded-lg px-3 py-1.5 whitespace-nowrap shadow-lg">
            {def.label} — Alter {event.age}
          </div>
        </div>
      )}

      {/* Entfernen-Button (nur wenn nicht readonly und nicht dragging) */}
      {!readOnly && !isDragging && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove(event.uid);
          }}
          className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full text-[10px] leading-none opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center hover:bg-red-600"
          title="Entfernen"
        >
          ×
        </button>
      )}

      {/* Readonly-Badge für gespiegelte Events */}
      {readOnly && (
        <div className="absolute -top-1 -right-1 w-4 h-4 bg-gray-400 text-white rounded-full text-[8px] leading-none flex items-center justify-center">
          ↔
        </div>
      )}
    </div>
  );
};
