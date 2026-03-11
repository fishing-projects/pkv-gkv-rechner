import { AppShell } from './components/layout';
import { WizardContainer } from './components/wizard/WizardContainer';
import { ModeSelection } from './components/wizard/ModeSelection';
import { ResultsDashboard } from './components/results/ResultsDashboard';
import { GlossaryModal } from './components/ui/GlossaryModal';
import { useInsuranceStore } from './store';
import type { RechnerModus } from './types/personal';

function App() {
  const showResults = useInsuranceStore((s) => s.showResults);
  const modusGewaehlt = useInsuranceStore((s) => s.modusGewaehlt);
  const setRechnerModus = useInsuranceStore((s) => s.setRechnerModus);

  const handleModeSelect = (modus: RechnerModus) => {
    setRechnerModus(modus);
    if (modus === 'paar') {
      useInsuranceStore.setState({
        familienstand: 'verheiratet',
        partnerErwerbstaetig: true,
      });
    }
    // Wizard zuruecksetzen bei Moduswahl
    useInsuranceStore.setState({
      currentStep: 0,
      completedSteps: [],
      showResults: false,
      result: null,
      coupleResult: null,
    });
  };

  return (
    <AppShell>
      {showResults ? (
        <ResultsDashboard />
      ) : !modusGewaehlt ? (
        <ModeSelection onSelect={handleModeSelect} />
      ) : (
        <WizardContainer />
      )}
      <GlossaryModal />
    </AppShell>
  );
}

export default App;
