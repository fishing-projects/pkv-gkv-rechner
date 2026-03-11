import React, { useState } from 'react';
import type { ScenarioParams } from '../../types';
import { Card } from '../ui';

interface AssumptionsPanelProps {
  scenario: ScenarioParams;
  formData: {
    alter?: number;
    geschlecht?: string;
    berufsstatus?: string;
    bruttoJahreseinkommen?: number;
    gehaltsentwicklung?: number;
    renteneintrittsalter?: number;
    bestehendeKinder?: number;
    weitereKinderGeplant?: boolean;
    geplanteKinder?: Array<{ jahr: number }>;
  };
}

const AssumptionsPanel: React.FC<AssumptionsPanelProps> = ({ scenario, formData }) => {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    gkv: true,
    pkv: true,
    scenario: true,
    family: true,
  });

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const formatPercent = (value: number): string => {
    return `${(value * 100).toFixed(2)}%`;
  };

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const Section: React.FC<{
    title: string;
    section: string;
    children: React.ReactNode;
  }> = ({ title, section, children }) => {
    const isExpanded = expandedSections[section];

    return (
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <button
          type="button"
          onClick={() => toggleSection(section)}
          className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors"
          aria-expanded={isExpanded}
        >
          <h3 className="text-base font-semibold text-gray-900">{title}</h3>
          <svg
            className={`h-5 w-5 text-gray-500 transition-transform ${
              isExpanded ? 'rotate-180' : ''
            }`}
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
              clipRule="evenodd"
            />
          </svg>
        </button>
        {isExpanded && <div className="px-4 py-4 bg-white">{children}</div>}
      </div>
    );
  };

  const AssumptionRow: React.FC<{
    label: string;
    value: string;
    explanation?: string;
  }> = ({ label, value, explanation }) => (
    <div className="py-2 first:pt-0 last:pb-0">
      <div className="flex justify-between items-start gap-4">
        <span className="text-sm font-medium text-gray-700">{label}</span>
        <span className="text-sm text-gray-900 font-semibold text-right">{value}</span>
      </div>
      {explanation && (
        <p className="text-xs text-gray-500 mt-1 leading-relaxed">{explanation}</p>
      )}
    </div>
  );

  const currentYear = new Date().getFullYear();
  const totalChildren = (formData.bestehendeKinder || 0) +
    (formData.weitereKinderGeplant ? (formData.geplanteKinder?.length || 0) : 0);

  return (
    <Card padding="md">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-2">Berechnungsgrundlagen</h2>
        <p className="text-sm text-gray-600">
          Alle Annahmen und Parameter, die dieser Berechnung zugrunde liegen.
        </p>
        <p className="text-xs text-gray-500 mt-2">
          Aktualisiert: {new Date().toLocaleDateString('de-DE', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          })}
        </p>
      </div>

      <div className="space-y-4">
        {/* GKV Parameters */}
        <Section title="GKV-Parameter" section="gkv">
          <div className="space-y-3 divide-y divide-gray-100">
            <AssumptionRow
              label="Allgemeiner Beitragssatz"
              value="14,6%"
              explanation="Gesetzlicher Beitragssatz für die Krankenversicherung, geteilt zwischen Arbeitnehmer und Arbeitgeber."
            />
            <AssumptionRow
              label="Durchschnittlicher Zusatzbeitrag"
              value="1,7% (2025)"
              explanation="Durchschnittlicher Zusatzbeitrag der gesetzlichen Krankenkassen, wird jährlich vom BMG festgelegt."
            />
            <AssumptionRow
              label="Pflegeversicherung"
              value="3,4% (Standard)"
              explanation="Kinderlose ab 23 Jahren zahlen 4,0%. Ab dem 2. Kind reduziert sich der Satz um je 0,25 Prozentpunkte."
            />
            <AssumptionRow
              label="Beitragsbemessungsgrenze"
              value={formatCurrency(62100) + ' (2025)'}
              explanation="Maximales Einkommen, das für die Berechnung der GKV-Beiträge herangezogen wird. Wird jährlich angepasst."
            />
            <AssumptionRow
              label="Jährliche Steigerung"
              value={formatPercent(scenario.gkvSteigerung)}
              explanation="Angenommene durchschnittliche jährliche Steigerung der GKV-Beiträge basierend auf historischen Daten."
            />
            <AssumptionRow
              label="Familienversicherung"
              value="Kostenlos"
              explanation="Ehepartner und Kinder ohne eigenes relevantes Einkommen (unter 535 EUR/Monat) können beitragsfrei mitversichert werden."
            />
          </div>
        </Section>

        {/* PKV Parameters */}
        <Section title="PKV-Parameter" section="pkv">
          <div className="space-y-3 divide-y divide-gray-100">
            <AssumptionRow
              label="Einstiegsprämie"
              value="Altersabhängig"
              explanation="Die PKV-Prämie richtet sich nach Alter, Gesundheitszustand und gewähltem Tarif beim Eintritt."
            />
            <AssumptionRow
              label="Jährliche Steigerung"
              value={formatPercent(scenario.pkvSteigerung)}
              explanation="Angenommene durchschnittliche jährliche Prämiensteigerung in der PKV. Historisch höher als in der GKV."
            />
            <AssumptionRow
              label="Altersrückstellungen"
              value="10% Zuschlag (21-60 Jahre)"
              explanation="Gesetzlicher Zuschlag zur Bildung von Rücklagen, um Beitragssteigerungen im Alter abzufedern."
            />
            <AssumptionRow
              label="Arbeitgeberzuschuss"
              value="Max. 50% (bis GKV-Höchstbeitrag)"
              explanation="Angestellte erhalten einen Zuschuss in Höhe des fiktiven Arbeitgeberanteils der GKV, maximal jedoch die Hälfte der PKV-Prämie."
            />
            <AssumptionRow
              label="Kinder-Beiträge"
              value="~150-250 EUR/Kind"
              explanation="Jedes Kind benötigt eine eigene PKV-Versicherung. Kinderlose zahlen erhöhten PV-Beitrag (Zuschlag 0,6%)."
            />
            <AssumptionRow
              label="Beitragsrückerstattung"
              value="Nicht berücksichtigt"
              explanation="Mögliche BRE bei Leistungsfreiheit wurde aus Gründen der Vorsicht nicht eingerechnet."
            />
          </div>
        </Section>

        {/* Scenario Assumptions */}
        <Section title="Szenario-Annahmen" section="scenario">
          <div className="space-y-3 divide-y divide-gray-100">
            <AssumptionRow
              label="Gehaltsentwicklung"
              value={formatPercent(formData.gehaltsentwicklung || scenario.gehaltsentwicklung)}
              explanation="Ihre angenommene jährliche Gehaltssteigerung über die gesamte Erwerbsbiografie."
            />
            <AssumptionRow
              label="Inflation"
              value={formatPercent(scenario.inflation)}
              explanation="Angenommene durchschnittliche Inflationsrate, die auf alle Werte angewendet wird."
            />
            <AssumptionRow
              label="Renteneintrittsalter"
              value={`${formData.renteneintrittsalter || 67} Jahre`}
              explanation="Ihr geplantes Renteneintrittsalter. In der Rente gelten andere Beitragssätze."
            />
            <AssumptionRow
              label="Aktuelles Alter"
              value={`${formData.alter} Jahre`}
              explanation="Ihr aktuelles Alter als Ausgangspunkt der Berechnung."
            />
            <AssumptionRow
              label="Berufsstatus"
              value={formData.berufsstatus || 'Nicht angegeben'}
              explanation="Ihr Berufsstatus beeinflusst Beitragsberechnung und Zuschüsse (z.B. Beamtenbeihilfe)."
            />
            <AssumptionRow
              label="Jahreseinkommen"
              value={formatCurrency(formData.bruttoJahreseinkommen || 0)}
              explanation="Ihr aktuelles Bruttojahreseinkommen als Berechnungsgrundlage."
            />
          </div>
        </Section>

        {/* Family Planning */}
        <Section title="Familienplanung" section="family">
          <div className="space-y-3 divide-y divide-gray-100">
            <AssumptionRow
              label="Anzahl Kinder gesamt"
              value={`${totalChildren} ${totalChildren === 1 ? 'Kind' : 'Kinder'}`}
              explanation="Bestehende und geplante Kinder. In der GKV kostenfrei mitversichert, in der PKV einzeln beitragspflichtig."
            />
            {formData.bestehendeKinder && formData.bestehendeKinder > 0 && (
              <AssumptionRow
                label="Bestehende Kinder"
                value={`${formData.bestehendeKinder}`}
                explanation="Bereits vorhandene Kinder, die aktuell versichert werden müssen."
              />
            )}
            {formData.weitereKinderGeplant && formData.geplanteKinder && formData.geplanteKinder.length > 0 && (
              <AssumptionRow
                label="Geplante Kinder"
                value={`${formData.geplanteKinder.length} (Jahre: ${formData.geplanteKinder.map(k => k.jahr).join(', ')})`}
                explanation="Zukünftig geplante Kinder mit geschätzten Geburtsjahren."
              />
            )}
            <AssumptionRow
              label="Elternzeit-Regelung GKV"
              value="Beitragsfrei"
              explanation="Während der Elternzeit sind GKV-Pflichtversicherte beitragsfrei bei Bezug von Elterngeld."
            />
            <AssumptionRow
              label="Elternzeit-Regelung PKV"
              value="Volle Beiträge"
              explanation="In der PKV laufen die vollen Beiträge während der Elternzeit weiter, ohne Arbeitgeberzuschuss."
            />
            <AssumptionRow
              label="Annahme Elternzeit"
              value="12 Monate pro Kind"
              explanation="Standardmäßig wird pro Kind eine 12-monatige Elternzeit angenommen (kann variieren)."
            />
          </div>
        </Section>
      </div>

      <div className="mt-6 pt-6 border-t border-gray-200">
        <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded">
          <div className="flex">
            <svg
              className="h-5 w-5 text-blue-400 shrink-0"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z"
                clipRule="evenodd"
              />
            </svg>
            <div className="ml-3">
              <p className="text-sm text-blue-800">
                <strong>Wichtiger Hinweis:</strong> Diese Berechnung basiert auf Durchschnittswerten und Annahmen.
                Individuelle Faktoren wie konkrete Tarife, Vorerkrankungen, spezifische Lebenspläne und
                gesetzliche Änderungen können die tatsächlichen Kosten erheblich beeinflussen. Für eine
                verbindliche Beratung wenden Sie sich bitte an einen unabhängigen Versicherungsberater.
              </p>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};

export { AssumptionsPanel };
export type { AssumptionsPanelProps };
