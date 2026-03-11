import React from 'react';
import { useInsuranceStore } from '../../store';
import { WizardProgress } from './WizardProgress';
import { WizardNavigation } from './WizardNavigation';
import { getStepsForModus } from './step-config';

// Lazy load steps for better performance
const Step1PersonalData = React.lazy(() => import('./steps/Step1PersonalData').then(m => ({ default: m.Step1PersonalData })));
const Step2CareerPlanning = React.lazy(() => import('./steps/Step2CareerPlanning').then(m => ({ default: m.Step2CareerPlanning })));
const Step3FamilyStatus = React.lazy(() => import('./steps/Step3FamilyStatus').then(m => ({ default: m.Step3FamilyStatus })));
const Step4FamilyPlanning = React.lazy(() => import('./steps/Step4FamilyPlanning').then(m => ({ default: m.Step4FamilyPlanning })));
const Step5Health = React.lazy(() => import('./steps/Step5Health').then(m => ({ default: m.Step5Health })));
const Step6Preferences = React.lazy(() => import('./steps/Step6Preferences').then(m => ({ default: m.Step6Preferences })));
const Step8Scenarios = React.lazy(() => import('./steps/Step8Scenarios').then(m => ({ default: m.Step8Scenarios })));
const PartnerPersonalStep = React.lazy(() => import('./steps/PartnerPersonalStep').then(m => ({ default: m.PartnerPersonalStep })));
const PartnerCareerStep = React.lazy(() => import('./steps/PartnerCareerStep').then(m => ({ default: m.PartnerCareerStep })));
const PartnerHealthStep = React.lazy(() => import('./steps/PartnerHealthStep').then(m => ({ default: m.PartnerHealthStep })));

// Mapping von Step-ID zu Komponente
const STEP_COMPONENT_MAP: Record<string, React.LazyExoticComponent<React.FC>> = {
  personal: Step1PersonalData,
  personal_a: Step1PersonalData,
  career: Step2CareerPlanning,
  career_a: Step2CareerPlanning,
  family: Step3FamilyStatus,
  familyPlanning: Step4FamilyPlanning,
  health: Step5Health,
  health_a: Step5Health,
  preferences: Step6Preferences,
  scenarios: Step8Scenarios,
  personal_b: PartnerPersonalStep,
  career_b: PartnerCareerStep,
  health_b: PartnerHealthStep,
};

export const WizardContainer: React.FC = () => {
  const {
    currentStep,
    completedSteps,
    goToStep,
    markStepComplete,
    rechnerModus,
  } = useInsuranceStore();

  const [isValid] = React.useState(true);

  const steps = getStepsForModus(rechnerModus);
  const totalSteps = steps.length;
  const lastStepIndex = totalSteps - 1;

  // Aktuellen Step ermitteln
  const currentStepConfig = steps[currentStep];
  const CurrentStepComponent = currentStepConfig
    ? STEP_COMPONENT_MAP[currentStepConfig.id]
    : null;

  const handleNext = () => {
    markStepComplete(currentStep);
    if (currentStep < lastStepIndex) {
      goToStep(currentStep + 1);
    } else {
      useInsuranceStore.setState({ showResults: true, isCalculating: true });
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      goToStep(currentStep - 1);
    }
  };

  const handleSave = () => {
    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-fade-in';
    notification.textContent = '\u2713 Ihre Eingaben wurden gespeichert';
    document.body.appendChild(notification);
    setTimeout(() => {
      notification.classList.add('opacity-0', 'transition-opacity');
      setTimeout(() => notification.remove(), 300);
    }, 2000);
  };

  const handleChangeModus = () => {
    useInsuranceStore.setState({
      currentStep: 0,
      completedSteps: [],
      showResults: false,
      modusGewaehlt: false,
      result: null,
      coupleResult: null,
    });
  };

  // WizardProgress braucht das steps-Array im WIZARD_STEPS-Format
  const wizardSteps = steps.map((s, i) => ({
    id: i,
    label: s.label,
    shortLabel: s.shortLabel,
    icon: s.icon,
  }));

  if (!CurrentStepComponent) {
    return null;
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Modus-Anzeige */}
      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm text-gray-500">
          Modus: <span className="font-medium text-gray-700">
            {rechnerModus === 'paar' ? 'Paar-Berechnung' : 'Einzelperson'}
          </span>
        </span>
        <button
          type="button"
          onClick={handleChangeModus}
          className="text-sm text-blue-600 hover:text-blue-800 underline"
        >
          Modus ändern
        </button>
      </div>

      <WizardProgress
        currentStep={currentStep}
        completedSteps={completedSteps}
        onStepClick={goToStep}
        steps={wizardSteps}
      />

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sm:p-8">
        <div className="mb-6">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
            <span>{currentStepConfig.icon}</span>
            <span>Schritt {currentStep + 1} von {totalSteps}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">
            {currentStepConfig.label}
          </h2>
        </div>

        <React.Suspense fallback={
          <div className="py-12 text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
            <p className="mt-4 text-gray-500">Laden...</p>
          </div>
        }>
          <CurrentStepComponent />
        </React.Suspense>

        <WizardNavigation
          currentStep={currentStep}
          totalSteps={totalSteps}
          onNext={handleNext}
          onPrev={handlePrev}
          onSave={handleSave}
          isLastStep={currentStep === lastStepIndex}
          isValid={isValid}
        />
      </div>

      <div className="mt-4 text-center text-sm text-gray-500">
        <p>Ihre Eingaben werden automatisch gespeichert</p>
      </div>
    </div>
  );
};
