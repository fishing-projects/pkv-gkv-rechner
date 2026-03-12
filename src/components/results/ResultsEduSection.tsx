import React from 'react';
import type { EduFactor } from '../../types/edu';

interface ResultsEduSectionProps {
  factors: EduFactor[];
  onBackToWizard?: () => void;
}

export const ResultsEduSection: React.FC<ResultsEduSectionProps> = ({ factors, onBackToWizard }) => {
  if (factors.length === 0) return null;

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 mb-6">
      <h3 className="text-base font-semibold text-gray-900 mb-3 flex items-center gap-2">
        <span>💡</span> Das steckt hinter deinem Ergebnis
      </h3>
      <div className="space-y-3">
        {factors.map((factor, i) => (
          <div
            key={i}
            className="bg-white rounded-lg border border-blue-100 p-3"
          >
            <p className="text-sm font-medium text-gray-800">{factor.title}</p>
            <p className="text-xs text-gray-500 mt-0.5 mb-2">{factor.explanation}</p>
            {onBackToWizard && (
              <button
                type="button"
                onClick={onBackToWizard}
                className="text-xs text-[var(--color-gkv,#3b82f6)] hover:underline flex items-center gap-1"
              >
                Mehr erfahren
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="w-3 h-3"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
