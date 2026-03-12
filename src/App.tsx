import React from 'react';
import { AppShell } from './components/layout';
import { WizardContainer } from './components/wizard/WizardContainer';
import { ModeSelection } from './components/wizard/ModeSelection';
import { ResultsDashboard } from './components/results/ResultsDashboard';
import { GlossaryModal } from './components/ui/GlossaryModal';
import { useInsuranceStore } from './store';
import type { RechnerModus } from './types/personal';

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { error: Error | null }
> {
  state = { error: null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 32, fontFamily: 'monospace', background: '#fee2e2', minHeight: '100vh' }}>
          <h1 style={{ color: '#dc2626', marginBottom: 16 }}>⚠️ Laufzeitfehler</h1>
          <pre style={{ whiteSpace: 'pre-wrap', color: '#7f1d1d', fontSize: 13 }}>
            {(this.state.error as Error).message}
            {'\n\n'}
            {(this.state.error as Error).stack}
          </pre>
          <button
            style={{ marginTop: 16, padding: '8px 16px', background: '#dc2626', color: 'white', border: 'none', borderRadius: 6, cursor: 'pointer' }}
            onClick={() => { localStorage.clear(); window.location.reload(); }}
          >
            Cache leeren &amp; neu laden
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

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
    <ErrorBoundary>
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
    </ErrorBoundary>
  );
}

export default App;
