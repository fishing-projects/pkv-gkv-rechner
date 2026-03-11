import React from 'react';
import type { RechnerModus } from '../../types/personal';

interface ModeSelectionProps {
  onSelect: (modus: RechnerModus) => void;
}

export const ModeSelection: React.FC<ModeSelectionProps> = ({ onSelect }) => {
  return (
    <div className="max-w-3xl mx-auto py-12 px-4">
      <div className="text-center mb-10">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
          PKV vs. GKV Vergleichsrechner
        </h1>
        <p className="text-lg text-gray-600">
          Fuer wen moechten Sie den Vergleich berechnen?
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Einzel-Modus */}
        <button
          type="button"
          onClick={() => onSelect('einzel')}
          className="group bg-white rounded-xl shadow-sm border-2 border-gray-200 p-8 text-left hover:border-blue-500 hover:shadow-md transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          <div className="flex items-center justify-center w-16 h-16 bg-blue-50 rounded-full mb-6 group-hover:bg-blue-100 transition-colors">
            <svg className="w-8 h-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Nur fuer mich</h2>
          <p className="text-sm text-gray-600">
            Einzelperson-Berechnung. Vergleicht GKV vs. PKV fuer Ihre individuelle Situation.
          </p>
        </button>

        {/* Paar-Modus */}
        <button
          type="button"
          onClick={() => onSelect('paar')}
          className="group bg-white rounded-xl shadow-sm border-2 border-gray-200 p-8 text-left hover:border-blue-500 hover:shadow-md transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          <div className="flex items-center justify-center w-16 h-16 bg-blue-50 rounded-full mb-6 group-hover:bg-blue-100 transition-colors">
            <svg className="w-8 h-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Fuer uns als Paar</h2>
          <p className="text-sm text-gray-600">
            Berechnet alle 4 Konstellationen (beide GKV, beide PKV, gemischt) und findet die optimale Loesung fuer Ihren Haushalt.
          </p>
        </button>
      </div>
    </div>
  );
};
