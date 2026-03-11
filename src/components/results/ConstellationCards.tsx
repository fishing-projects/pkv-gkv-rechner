import React from 'react';
import type { ConstellationType, HouseholdConstellationResult } from '../../types/couple';
import { Card, Badge } from '../ui';

interface ConstellationCardsProps {
  constellations: Record<ConstellationType, HouseholdConstellationResult>;
  optimalConstellation: ConstellationType;
  onSelect: (constellation: ConstellationType) => void;
  selected: ConstellationType | null;
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);

export const ConstellationCards: React.FC<ConstellationCardsProps> = ({
  constellations,
  optimalConstellation,
  onSelect,
  selected,
}) => {
  const entries = Object.values(constellations).sort(
    (a, b) => a.gesamtKostenHaushalt - b.gesamtKostenHaushalt,
  );

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {entries.map((entry) => {
        const isOptimal = entry.constellation === optimalConstellation;
        const isSelected = entry.constellation === selected;

        return (
          <button
            key={entry.constellation}
            type="button"
            onClick={() => onSelect(entry.constellation)}
            className={`text-left rounded-xl border-2 p-5 transition-all hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              isSelected
                ? 'border-blue-500 bg-blue-50'
                : isOptimal
                ? 'border-green-400 bg-green-50'
                : 'border-gray-200 bg-white'
            }`}
          >
            <div className="flex items-start justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-900 leading-tight">
                {entry.label}
              </h3>
              {isOptimal && (
                <Badge variant="success">Optimal</Badge>
              )}
            </div>

            <p className="text-2xl font-bold text-gray-900 mb-1">
              {formatCurrency(entry.gesamtKostenHaushalt)}
            </p>
            <p className="text-xs text-gray-500">Gesamtkosten Haushalt</p>

            {entry.kinderKostenGesamt > 0 && (
              <p className="text-xs text-gray-500 mt-2">
                davon Kinderkosten: {formatCurrency(entry.kinderKostenGesamt)}
              </p>
            )}
          </button>
        );
      })}
    </div>
  );
};
