import React from 'react';
import { Card, Badge } from '../ui';
import { formatCurrency } from '../../utils/format';
import { CHART_COLORS } from './chart-theme';

interface SummaryCardsProps {
  gkvTotal: number;
  pkvTotal: number;
  familienversicherungErsparnis?: number;
  agZuschussTotal?: number;
  averageGkvMonthly?: number;
  averagePkvMonthly?: number;
  gkvTotalAN?: number;
  gkvTotalAG?: number;
  pkvTotalAN?: number;
}

const SummaryCards: React.FC<SummaryCardsProps> = ({
  gkvTotal,
  pkvTotal,
  familienversicherungErsparnis = 0,
  agZuschussTotal = 0,
  averageGkvMonthly,
  averagePkvMonthly,
  gkvTotalAN,
  gkvTotalAG,
  pkvTotalAN,
}) => {
  const isgkvCheaper = gkvTotal < pkvTotal;
  const difference = Math.abs(gkvTotal - pkvTotal);
  const differencePercent = ((difference / Math.max(gkvTotal, pkvTotal)) * 100).toFixed(1);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* GKV Card */}
      <Card className="relative border-2 border-blue-200">
        <div className="absolute top-4 right-4">
          {isgkvCheaper && (
            <Badge variant="gkv">
              Günstiger
            </Badge>
          )}
        </div>

        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: CHART_COLORS.gkv.primary }} />
            <h3 className="text-lg font-bold text-gray-900">
              Gesetzliche Krankenversicherung
            </h3>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <p className="text-sm text-gray-600 mb-1">Gesamtkosten Eigenanteil</p>
            <p className="text-3xl font-bold" style={{ color: CHART_COLORS.gkv.dark }}>
              {formatCurrency(gkvTotalAN || gkvTotal)}
            </p>
            {gkvTotalAG && (
              <p className="text-sm text-gray-500 mt-1">
                + {formatCurrency(gkvTotalAG)} Arbeitgeber
              </p>
            )}
          </div>

          {averageGkvMonthly && (
            <div className="pt-3 border-t border-gray-200">
              <p className="text-sm text-gray-600 mb-1">Durchschnitt monatlich</p>
              <p className="text-xl font-semibold text-gray-900">
                {formatCurrency(averageGkvMonthly)}
              </p>
            </div>
          )}

          {familienversicherungErsparnis > 0 && (
            <div className="pt-3 border-t border-gray-200">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Familienversicherung Ersparnis</p>
                  <p className="text-lg font-semibold text-green-600">
                    {formatCurrency(familienversicherungErsparnis)}
                  </p>
                </div>
                <span className="text-2xl">👨‍👩‍👧‍👦</span>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Durch beitragsfreie Mitversicherung von Familienmitgliedern
              </p>
            </div>
          )}
        </div>

        {isgkvCheaper && (
          <div className="mt-4 pt-4 border-t-2 border-green-200 bg-green-50 -mx-6 px-6 -mb-6 pb-6 rounded-b-xl">
            <p className="text-sm font-medium text-green-800">
              Ersparnis gegenüber PKV: <span className="font-bold">{formatCurrency(difference)}</span>
            </p>
            <p className="text-xs text-green-700 mt-1">
              {differencePercent}% günstiger über den Betrachtungszeitraum
            </p>
          </div>
        )}
      </Card>

      {/* PKV Card */}
      <Card className="relative border-2 border-orange-200">
        <div className="absolute top-4 right-4">
          {!isgkvCheaper && (
            <Badge variant="pkv">
              Günstiger
            </Badge>
          )}
        </div>

        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: CHART_COLORS.pkv.primary }} />
            <h3 className="text-lg font-bold text-gray-900">
              Private Krankenversicherung
            </h3>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <p className="text-sm text-gray-600 mb-1">Gesamtkosten Eigenanteil</p>
            <p className="text-3xl font-bold" style={{ color: CHART_COLORS.pkv.dark }}>
              {formatCurrency(pkvTotalAN || pkvTotal)}
            </p>
            {agZuschussTotal > 0 && (
              <p className="text-sm text-gray-500 mt-1">
                + {formatCurrency(agZuschussTotal)} AG-Zuschuss
              </p>
            )}
          </div>

          {averagePkvMonthly && (
            <div className="pt-3 border-t border-gray-200">
              <p className="text-sm text-gray-600 mb-1">Durchschnitt monatlich</p>
              <p className="text-xl font-semibold text-gray-900">
                {formatCurrency(averagePkvMonthly)}
              </p>
            </div>
          )}

          {agZuschussTotal > 0 && (
            <div className="pt-3 border-t border-gray-200">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Arbeitgeberzuschuss gesamt</p>
                  <p className="text-lg font-semibold text-green-600">
                    {formatCurrency(agZuschussTotal)}
                  </p>
                </div>
                <span className="text-2xl">💼</span>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Bereits in den Gesamtkosten berücksichtigt
              </p>
            </div>
          )}
        </div>

        {!isgkvCheaper && (
          <div className="mt-4 pt-4 border-t-2 border-green-200 bg-green-50 -mx-6 px-6 -mb-6 pb-6 rounded-b-xl">
            <p className="text-sm font-medium text-green-800">
              Ersparnis gegenüber GKV: <span className="font-bold">{formatCurrency(difference)}</span>
            </p>
            <p className="text-xs text-green-700 mt-1">
              {differencePercent}% günstiger über den Betrachtungszeitraum
            </p>
          </div>
        )}
      </Card>
    </div>
  );
};

export { SummaryCards };
export type { SummaryCardsProps };
