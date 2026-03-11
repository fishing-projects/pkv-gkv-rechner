import React from 'react';

interface WizardNavigationProps {
  currentStep: number;
  totalSteps: number;
  onNext: () => void;
  onPrev: () => void;
  onSave: () => void;
  isLastStep: boolean;
  isValid: boolean;
}

export const WizardNavigation: React.FC<WizardNavigationProps> = ({
  currentStep,
  totalSteps,
  onNext,
  onPrev,
  onSave,
  isLastStep,
  isValid,
}) => {
  return (
    <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200">
      <div className="flex items-center gap-3">
        {currentStep > 0 && (
          <button
            type="button"
            onClick={onPrev}
            className="px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
          >
            Zurück
          </button>
        )}
        <button
          type="button"
          onClick={onSave}
          className="px-4 py-2.5 text-sm font-medium text-gray-500 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
        >
          Zwischenspeichern
        </button>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-400 hidden sm:block">
          {currentStep + 1}/{totalSteps}
        </span>
        <button
          type="button"
          onClick={onNext}
          disabled={!isValid}
          className={`px-6 py-2.5 text-sm font-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors ${
            isLastStep
              ? 'bg-green-600 text-white hover:bg-green-700 focus:ring-green-500 disabled:bg-green-300'
              : 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500 disabled:bg-blue-300'
          } disabled:cursor-not-allowed`}
        >
          {isLastStep ? 'Jetzt berechnen' : 'Weiter'}
        </button>
      </div>
    </div>
  );
};
