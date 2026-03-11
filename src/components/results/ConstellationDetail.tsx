import React from 'react';
import type { HouseholdConstellationResult } from '../../types/couple';
import { Card } from '../ui';
import { CostProjectionChart, SummaryCards } from '../charts';

interface ConstellationDetailProps {
  result: HouseholdConstellationResult;
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);

export const ConstellationDetail: React.FC<ConstellationDetailProps> = ({ result }) => {
  const { personA, personB, label, gesamtKostenHaushalt, kinderKostenGesamt } = result;

  return (
    <div className="space-y-6">
      <Card title={label} padding="md">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-1">Gesamtkosten Haushalt</p>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(gesamtKostenHaushalt)}</p>
          </div>
          <div className="bg-blue-50 rounded-lg p-4">
            <p className="text-sm text-blue-700 mb-1">Person A</p>
            <p className="text-xl font-bold text-blue-900">
              {formatCurrency(personA.totalGKV < personA.totalPKV ? personA.totalGKV : personA.totalPKV)}
            </p>
          </div>
          <div className="bg-orange-50 rounded-lg p-4">
            <p className="text-sm text-orange-700 mb-1">Person B</p>
            <p className="text-xl font-bold text-orange-900">
              {formatCurrency(personB.totalGKV < personB.totalPKV ? personB.totalGKV : personB.totalPKV)}
            </p>
          </div>
        </div>

        {kinderKostenGesamt > 0 && (
          <div className="bg-yellow-50 rounded-lg p-4 mb-6 border border-yellow-200">
            <p className="text-sm text-yellow-800">
              Kinderkosten in dieser Konstellation: <strong>{formatCurrency(kinderKostenGesamt)}</strong>
            </p>
          </div>
        )}
      </Card>

      {/* Person A Projektion */}
      <Card title="Person A – Kostenentwicklung" padding="md">
        <SummaryCards
          gkvTotal={personA.totalGKV}
          pkvTotal={personA.totalPKV}
          familienversicherungErsparnis={0}
          agZuschussTotal={personA.projections.reduce((sum, p) => sum + p.pkv.agZuschuss, 0)}
          averageGkvMonthly={personA.totalGKV / personA.projections.length / 12}
          averagePkvMonthly={personA.totalPKV / personA.projections.length / 12}
          gkvTotalAN={personA.projections.reduce((sum, p) => sum + p.gkv.gesamtAN, 0)}
          gkvTotalAG={personA.projections.reduce((sum, p) => sum + p.gkv.gesamtAG, 0)}
          pkvTotalAN={personA.projections.reduce((sum, p) => sum + p.pkv.eigenanteil, 0)}
        />
        <div className="mt-4">
          <CostProjectionChart projections={personA.projections} />
        </div>
      </Card>

      {/* Person B Projektion */}
      <Card title="Person B – Kostenentwicklung" padding="md">
        <SummaryCards
          gkvTotal={personB.totalGKV}
          pkvTotal={personB.totalPKV}
          familienversicherungErsparnis={0}
          agZuschussTotal={personB.projections.reduce((sum, p) => sum + p.pkv.agZuschuss, 0)}
          averageGkvMonthly={personB.totalGKV / personB.projections.length / 12}
          averagePkvMonthly={personB.totalPKV / personB.projections.length / 12}
          gkvTotalAN={personB.projections.reduce((sum, p) => sum + p.gkv.gesamtAN, 0)}
          gkvTotalAG={personB.projections.reduce((sum, p) => sum + p.gkv.gesamtAG, 0)}
          pkvTotalAN={personB.projections.reduce((sum, p) => sum + p.pkv.eigenanteil, 0)}
        />
        <div className="mt-4">
          <CostProjectionChart projections={personB.projections} />
        </div>
      </Card>
    </div>
  );
};
