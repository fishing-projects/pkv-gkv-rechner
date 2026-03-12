import React, { useEffect, useState } from 'react';
import { useInsuranceStore } from '../../store';
import { calculateAll } from '../../engine';
import { CoupleResultsDashboard } from './CoupleResultsDashboard';
import { Card, Tabs, TabPanel, Button, Alert } from '../ui';
import {
  CostProjectionChart,
  CumulativeCostChart,
  BreakEvenDisplay,
  SummaryCards,
} from '../charts';
import { RecommendationBanner } from './RecommendationBanner';
import { KeyInsights } from './KeyInsights';
import { ComparisonTable } from './ComparisonTable';
import { AssumptionsPanel } from './AssumptionsPanel';
import { ExportButton } from '../export';
import { de } from '../../i18n/de';
import { ResultsEduSection } from './ResultsEduSection';
import { getTopEduFactors } from '../../engine/eduFactors';

const ResultsDashboard: React.FC = () => {
  const rechnerModus = useInsuranceStore((s) => s.rechnerModus);

  // Paar-Modus: eigenes Dashboard
  if (rechnerModus === 'paar') {
    return <CoupleResultsDashboard />;
  }

  return <EinzelResultsDashboard />;
};

const EinzelResultsDashboard: React.FC = () => {
  const {
    result,
    setResult,
    getFormDataForCalculation,
    setShowResults,
    geplanteKinder,
    bestehendeKinder,
    partnerVersicherung,
    sabbaticalGeplant,
    sabbaticalDauerMonate,
    vorerkrankungenKategorien,
    alter,
    rechnerModus,
  } = useInsuranceStore();

  const [calculating, setCalculating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('overview');

  // Calculate on mount if no result exists
  useEffect(() => {
    if (!result) {
      const runCalculation = async () => {
        setCalculating(true);
        setError(null);

        try {
          // Small delay for UX - show loading state
          await new Promise((resolve) => setTimeout(resolve, 300));

          const formData = getFormDataForCalculation();
          const calculationResult = calculateAll(formData);
          setResult(calculationResult);
        } catch (err) {
          console.error('Calculation error:', err);
          setError(
            err instanceof Error
              ? err.message
              : 'Ein unerwarteter Fehler ist aufgetreten.'
          );
        } finally {
          setCalculating(false);
        }
      };

      runCalculation();
    }
  }, [result, getFormDataForCalculation, setResult]);

  const handleRecalculate = async () => {
    setCalculating(true);
    setError(null);

    try {
      await new Promise((resolve) => setTimeout(resolve, 300));

      const formData = getFormDataForCalculation();
      const calculationResult = calculateAll(formData);
      setResult(calculationResult);
    } catch (err) {
      console.error('Calculation error:', err);
      setError(
        err instanceof Error
          ? err.message
          : 'Ein unerwarteter Fehler ist aufgetreten.'
      );
    } finally {
      setCalculating(false);
    }
  };

  const handleBackToForm = () => {
    // Navigate back to wizard by hiding results
    setShowResults(false);
  };

  // Loading state
  if (calculating) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <Card padding="lg">
            <div className="flex flex-col items-center justify-center py-12">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-[var(--color-gkv)]" />
              <p className="mt-4 text-lg font-medium text-gray-700">
                Berechnung läuft...
              </p>
              <p className="mt-2 text-sm text-gray-500">
                Ihre individuelle Vergleichsanalyse wird erstellt.
              </p>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <Alert variant="error" title="Fehler bei der Berechnung">
            <p>{error}</p>
            <div className="mt-4 flex gap-3">
              <Button variant="primary" onClick={handleRecalculate}>
                Erneut versuchen
              </Button>
              <Button variant="secondary" onClick={handleBackToForm}>
                Zurück zum Formular
              </Button>
            </div>
          </Alert>
        </div>
      </div>
    );
  }

  // No result yet (shouldn't happen, but handle it)
  if (!result) {
    return null;
  }

  // Extract data from result
  const { recommendation, scenarios, familienversicherungGesamtErsparnis } = result;
  const realistisch = scenarios.realistisch;
  const formData = getFormDataForCalculation();

  // EduFactors — Top-3 Faktoren hinter dem Ergebnis
  const erstesProjektionJahr = realistisch.projections[0];
  const aktuellerPKVBeitragMonat = erstesProjektionJahr
    ? Math.round((erstesProjektionJahr.pkv as any).eigenanteil / 12)
    : 500;
  const eduFactors = getTopEduFactors({
    geplanteKinderAnzahl: geplanteKinder?.length ?? 0,
    bestehendeKinder: bestehendeKinder?.length ?? 0,
    partnerVersicherung: partnerVersicherung ?? 'gkv',
    sabbaticalGeplant: sabbaticalGeplant ?? false,
    sabbaticalDauerMonate: sabbaticalDauerMonate ?? 0,
    elternzeitMonate: geplanteKinder?.reduce((sum: number, k: any) => sum + (k.elternzeitMonate ?? 0), 0) ?? 0,
    aktuellerPKVBeitrag: aktuellerPKVBeitragMonat,
    erfuelltKVdR: (result as any).rente?.erfuelltKVdR ?? true,
    kapitalertraegeJahr: (result as any).rente?.kapitalertraegeJahr ?? 0,
    vorerkrankungenKategorien: vorerkrankungenKategorien ?? [],
    risikozuschlagProzent: (result as any).pkv?.risikozuschlagProzent ?? 0,
    alter,
    rechnerModus: rechnerModus as 'einzel' | 'paar',
  });

  // Tabs configuration
  const tabs = [
    {
      id: 'overview',
      label: de.results.tabs.overview,
      icon: (
        <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
          <path d="M10 9a3 3 0 100-6 3 3 0 000 6zM6 8a2 2 0 11-4 0 2 2 0 014 0zM1.49 15.326a.78.78 0 01-.358-.442 3 3 0 014.308-3.516 6.484 6.484 0 00-1.905 3.959c-.023.222-.014.442.025.654a4.97 4.97 0 01-2.07-.655zM16.44 15.98a4.97 4.97 0 002.07-.654.78.78 0 00.357-.442 3 3 0 00-4.308-3.517 6.484 6.484 0 011.907 3.96 2.32 2.32 0 01-.026.654zM18 8a2 2 0 11-4 0 2 2 0 014 0zM5.304 16.19a.844.844 0 01-.277-.71 5 5 0 019.947 0 .843.843 0 01-.277.71A6.975 6.975 0 0110 18a6.974 6.974 0 01-4.696-1.81z" />
        </svg>
      ),
    },
    {
      id: 'details',
      label: de.results.tabs.details,
      icon: (
        <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M6 2a2 2 0 00-2 2v12a2 2 0 002 2h8a2 2 0 002-2V7.414A2 2 0 0015.414 6L12 2.586A2 2 0 0010.586 2H6zm5 6a1 1 0 10-2 0v3.586l-1.293-1.293a1 1 0 10-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 11.586V8z" clipRule="evenodd" />
        </svg>
      ),
    },
    {
      id: 'assumptions',
      label: de.results.tabs.assumptions,
      icon: (
        <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z" clipRule="evenodd" />
        </svg>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
                {de.results.title}
              </h1>
              <p className="text-gray-600">{de.results.subtitle}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <ExportButton />
              <Button variant="secondary" onClick={handleBackToForm}>
                Zurück zum Formular
              </Button>
              <Button variant="primary" onClick={handleRecalculate}>
                Neu berechnen
              </Button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab}>
          {/* Tab 1: Overview */}
          <TabPanel tabId="overview" className="mt-6 space-y-6">
            <RecommendationBanner recommendation={recommendation} />

            <ResultsEduSection factors={eduFactors} onBackToWizard={handleBackToForm} />

            <SummaryCards
              gkvTotal={realistisch.totalGKV}
              pkvTotal={realistisch.totalPKV}
              familienversicherungErsparnis={familienversicherungGesamtErsparnis}
              agZuschussTotal={realistisch.projections.reduce((sum, p) => sum + p.pkv.agZuschuss, 0)}
              averageGkvMonthly={realistisch.totalGKV / realistisch.projections.length / 12}
              averagePkvMonthly={realistisch.totalPKV / realistisch.projections.length / 12}
              gkvTotalAN={realistisch.projections.reduce((sum, p) => sum + p.gkv.gesamtAN, 0)}
              gkvTotalAG={realistisch.projections.reduce((sum, p) => sum + p.gkv.gesamtAG, 0)}
              pkvTotalAN={realistisch.projections.reduce((sum, p) => sum + p.pkv.eigenanteil, 0)}
            />

            <CostProjectionChart
              projections={realistisch.projections}
            />

            {realistisch.breakEvenYear && realistisch.breakEvenAge && (
              <BreakEvenDisplay
                breakEvenAge={realistisch.breakEvenAge}
                breakEvenYear={realistisch.breakEvenYear}
                currentAge={formData.personal.alter}
                retirementAge={formData.career.renteneintrittsalter}
              />
            )}

            <KeyInsights insights={recommendation.insights} />
          </TabPanel>

          {/* Tab 2: Details */}
          <TabPanel tabId="details" className="mt-6 space-y-6">
            <ComparisonTable projections={realistisch.projections} />

            <CumulativeCostChart
              projections={realistisch.projections}
            />

            {/* Additional details card */}
            <Card title="Zusätzliche Details" padding="md">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                  <p className="text-sm text-blue-700 font-medium mb-1">
                    Familienversicherung Ersparnis
                  </p>
                  <p className="text-2xl font-bold text-blue-900">
                    {new Intl.NumberFormat('de-DE', {
                      style: 'currency',
                      currency: 'EUR',
                      minimumFractionDigits: 0,
                    }).format(familienversicherungGesamtErsparnis)}
                  </p>
                  <p className="text-xs text-blue-600 mt-1">
                    Über gesamten Zeitraum
                  </p>
                </div>

                <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                  <p className="text-sm text-green-700 font-medium mb-1">
                    GKV Gesamtkosten
                  </p>
                  <p className="text-2xl font-bold text-green-900">
                    {new Intl.NumberFormat('de-DE', {
                      style: 'currency',
                      currency: 'EUR',
                      minimumFractionDigits: 0,
                    }).format(realistisch.totalGKV)}
                  </p>
                  <p className="text-xs text-green-600 mt-1">
                    {realistisch.projections.length} Jahre
                  </p>
                </div>

                <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
                  <p className="text-sm text-orange-700 font-medium mb-1">
                    PKV Gesamtkosten
                  </p>
                  <p className="text-2xl font-bold text-orange-900">
                    {new Intl.NumberFormat('de-DE', {
                      style: 'currency',
                      currency: 'EUR',
                      minimumFractionDigits: 0,
                    }).format(realistisch.totalPKV)}
                  </p>
                  <p className="text-xs text-orange-600 mt-1">
                    {realistisch.projections.length} Jahre
                  </p>
                </div>
              </div>
            </Card>
          </TabPanel>

          {/* Tab 3: Assumptions */}
          <TabPanel tabId="assumptions" className="mt-6">
            <AssumptionsPanel
              scenario={scenarios.realistisch.projections[0] ? {
                gkvSteigerung: 0.035,
                pkvSteigerung: 0.045,
                gehaltsentwicklung: formData.career.gehaltsentwicklung / 100,
                inflation: 0.02,
              } : {
                gkvSteigerung: 0.035,
                pkvSteigerung: 0.045,
                gehaltsentwicklung: 0.025,
                inflation: 0.02,
              }}
              formData={{
                alter: formData.personal.alter,
                geschlecht: formData.personal.geschlecht,
                berufsstatus: formData.personal.berufsstatus,
                bruttoJahreseinkommen: formData.personal.bruttoJahreseinkommen,
                gehaltsentwicklung: formData.career.gehaltsentwicklung,
                renteneintrittsalter: formData.career.renteneintrittsalter,
                bestehendeKinder: formData.family.bestehendeKinder.length,
                weitereKinderGeplant: formData.familyPlanning.weitereKinderGeplant,
                geplanteKinder: formData.familyPlanning.geplanteKinder.map(k => ({
                  jahr: k.geplantesJahr,
                })),
              }}
            />
          </TabPanel>
        </Tabs>

        {/* Footer disclaimer */}
        <div className="mt-8">
          <Alert variant="info">
            <p className="text-sm">{de.app.disclaimer}</p>
          </Alert>
        </div>
      </div>
    </div>
  );
};

export { ResultsDashboard };
