import React, { useEffect, useState } from 'react';
import { useInsuranceStore } from '../../store';
import { calculateCoupleAll } from '../../engine/couple';
import { Card, Button, Alert } from '../ui';
import { ConstellationCards } from './ConstellationCards';
import { ConstellationDetail } from './ConstellationDetail';
import { ExportButton } from '../export';
import type { ConstellationType } from '../../types/couple';

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);

const CoupleResultsDashboard: React.FC = () => {
  const {
    coupleResult,
    setCoupleResult,
    getFormDataForCalculation,
    getPartnerFormDataForCalculation,
    setShowResults,
  } = useInsuranceStore();

  const [calculating, setCalculating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedConstellation, setSelectedConstellation] = useState<ConstellationType | null>(null);

  useEffect(() => {
    if (!coupleResult) {
      const run = async () => {
        setCalculating(true);
        setError(null);
        try {
          await new Promise((r) => setTimeout(r, 300));
          const personAData = getFormDataForCalculation();
          const personBData = getPartnerFormDataForCalculation();
          const result = calculateCoupleAll(personAData, personBData);
          setCoupleResult(result);
          setSelectedConstellation(result.optimalConstellation);
        } catch (err) {
          console.error('Couple calculation error:', err);
          setError(err instanceof Error ? err.message : 'Ein unerwarteter Fehler ist aufgetreten.');
        } finally {
          setCalculating(false);
        }
      };
      run();
    } else if (!selectedConstellation) {
      setSelectedConstellation(coupleResult.optimalConstellation);
    }
  }, [coupleResult, getFormDataForCalculation, getPartnerFormDataForCalculation, setCoupleResult, selectedConstellation]);

  const handleRecalculate = async () => {
    setCalculating(true);
    setError(null);
    try {
      await new Promise((r) => setTimeout(r, 300));
      const personAData = getFormDataForCalculation();
      const personBData = getPartnerFormDataForCalculation();
      const result = calculateCoupleAll(personAData, personBData);
      setCoupleResult(result);
      setSelectedConstellation(result.optimalConstellation);
    } catch (err) {
      console.error('Couple calculation error:', err);
      setError(err instanceof Error ? err.message : 'Ein unerwarteter Fehler ist aufgetreten.');
    } finally {
      setCalculating(false);
    }
  };

  const handleBackToForm = () => setShowResults(false);

  if (calculating) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <Card padding="lg">
            <div className="flex flex-col items-center justify-center py-12">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-[var(--color-gkv)]" />
              <p className="mt-4 text-lg font-medium text-gray-700">Paar-Berechnung läuft...</p>
              <p className="mt-2 text-sm text-gray-500">4 Konstellationen werden verglichen.</p>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <Alert variant="error" title="Fehler bei der Berechnung">
            <p>{error}</p>
            <div className="mt-4 flex gap-3">
              <Button variant="primary" onClick={handleRecalculate}>Erneut versuchen</Button>
              <Button variant="secondary" onClick={handleBackToForm}>Zurück zum Formular</Button>
            </div>
          </Alert>
        </div>
      </div>
    );
  }

  if (!coupleResult) return null;

  const { constellations, optimalConstellation, differenzBestVsWorst } = coupleResult;
  const selectedResult = selectedConstellation ? constellations[selectedConstellation] : null;

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
                Paar-Vergleich: Ergebnisse
              </h1>
              <p className="text-gray-600">
                Alle 4 Versicherungskonstellationen im Vergleich
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <ExportButton />
              <Button variant="secondary" onClick={handleBackToForm}>Zurück zum Formular</Button>
              <Button variant="primary" onClick={handleRecalculate}>Neu berechnen</Button>
            </div>
          </div>
        </div>

        {/* Empfehlung */}
        <div className="bg-green-50 border border-green-200 rounded-xl p-6 mb-6">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h2 className="text-lg font-bold text-green-900">
                Optimale Konstellation: {constellations[optimalConstellation].label}
              </h2>
              <p className="text-sm text-green-700 mt-1">
                Einsparung gegenueber der teuersten Konstellation: {formatCurrency(differenzBestVsWorst)}
              </p>
            </div>
          </div>
        </div>

        {/* Konstellationskarten */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Konstellationsvergleich</h2>
          <ConstellationCards
            constellations={constellations}
            optimalConstellation={optimalConstellation}
            onSelect={setSelectedConstellation}
            selected={selectedConstellation}
          />
        </div>

        {/* Detail-Ansicht */}
        {selectedResult && (
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Detail: {selectedResult.label}
            </h2>
            <ConstellationDetail result={selectedResult} />
          </div>
        )}

        {/* Disclaimer */}
        <div className="mt-8">
          <Alert variant="info">
            <p className="text-sm">
              Diese Berechnung dient ausschliesslich der Orientierung und ersetzt keine individuelle Beratung.
              Die tatsaechlichen Kosten koennen je nach Tarif, Anbieter und persoenlicher Situation abweichen.
            </p>
          </Alert>
        </div>
      </div>
    </div>
  );
};

export { CoupleResultsDashboard };
