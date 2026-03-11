import React, { useState } from 'react';
import { Button } from '../ui';
import { usePDFExport } from '../../hooks/usePDFExport';
import { useInsuranceStore } from '../../store';

export const ExportButton: React.FC = () => {
  const { result, getFormDataForCalculation } = useInsuranceStore();
  const { exportToPDF } = usePDFExport();
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    if (!result) return;

    setIsExporting(true);
    try {
      const formData = getFormDataForCalculation();
      await exportToPDF(result, formData);
    } catch (error) {
      console.error('PDF export failed:', error);
      alert('PDF-Export fehlgeschlagen. Bitte versuchen Sie es erneut.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Button
      variant="secondary"
      onClick={handleExport}
      disabled={!result || isExporting}
      className="flex items-center gap-2"
    >
      {isExporting ? (
        <>
          <div className="animate-spin rounded-full h-4 w-4 border-2 border-current border-t-transparent" />
          <span>Exportiere...</span>
        </>
      ) : (
        <>
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <span>Als PDF exportieren</span>
        </>
      )}
    </Button>
  );
};
