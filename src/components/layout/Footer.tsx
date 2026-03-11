import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white border-t border-gray-200 mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
          <p className="text-sm text-amber-800">
            <strong>Wichtiger Hinweis:</strong> Dieser Rechner dient ausschließlich zur
            Information und ersetzt keine individuelle Beratung durch einen qualifizierten
            Versicherungsmakler oder Ihre Verbraucherzentrale. Alle Berechnungen basieren
            auf Durchschnittswerten und Annahmen. Für verbindliche Auskünfte wenden Sie
            sich an Ihre Krankenkasse oder einen unabhängigen Berater.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-gray-400">
          <span>Stand der Daten: Januar 2025</span>
          <span>Keine Gewähr für die Richtigkeit der Berechnungen</span>
        </div>
      </div>
    </footer>
  );
};
