import { useCallback } from 'react';
import jsPDF from 'jspdf';
import type { CalculationResult, AllFormData } from '../types';
import { formatCurrency } from '../utils/format';
import { de } from '../i18n/de';

export function usePDFExport() {
  const exportToPDF = useCallback(async (
    result: CalculationResult,
    _formData: AllFormData
  ): Promise<void> => {
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 15;
    let yPos = margin;

    // Page 1: Header & Summary
    pdf.setFontSize(24);
    pdf.setTextColor(37, 99, 235); // GKV blue
    pdf.text('PKV vs. GKV Vergleich', margin, yPos);
    yPos += 10;

    pdf.setFontSize(10);
    pdf.setTextColor(100, 100, 100);
    pdf.text(`Erstellt am: ${new Date().toLocaleDateString('de-DE')}`, margin, yPos);
    yPos += 15;

    // Recommendation
    pdf.setFontSize(16);
    pdf.setTextColor(0, 0, 0);
    const recText = result.recommendation.recommendation === 'gkv'
      ? de.results.recommendation.gkv
      : result.recommendation.recommendation === 'pkv'
      ? de.results.recommendation.pkv
      : de.results.recommendation.neutral;
    pdf.text('Empfehlung:', margin, yPos);
    yPos += 8;
    pdf.setFontSize(14);
    pdf.setTextColor(
      result.recommendation.recommendation === 'gkv' ? 22 : 234,
      result.recommendation.recommendation === 'gkv' ? 163 : 88,
      result.recommendation.recommendation === 'gkv' ? 74 : 12
    );
    pdf.text(recText, margin, yPos);
    yPos += 12;

    // Summary
    pdf.setFontSize(12);
    pdf.setTextColor(0, 0, 0);
    const realistisch = result.scenarios.realistisch;
    pdf.text(`GKV Gesamtkosten: ${formatCurrency(realistisch.totalGKV)}`, margin, yPos);
    yPos += 8;
    pdf.text(`PKV Gesamtkosten: ${formatCurrency(realistisch.totalPKV)}`, margin, yPos);
    yPos += 8;
    const diff = realistisch.totalGKV - realistisch.totalPKV;
    pdf.text(
      `Differenz: ${formatCurrency(Math.abs(diff))} (${diff > 0 ? 'PKV günstiger' : 'GKV günstiger'})`,
      margin,
      yPos
    );
    yPos += 12;

    // Top reasons
    pdf.setFontSize(11);
    pdf.text('Hauptgründe:', margin, yPos);
    yPos += 6;
    pdf.setFontSize(10);
    result.recommendation.topGruende.slice(0, 3).forEach((grund, idx) => {
      const lines = pdf.splitTextToSize(`${idx + 1}. ${grund}`, pageWidth - 2 * margin);
      pdf.text(lines, margin + 5, yPos);
      yPos += lines.length * 5;
    });

    // Add new page for charts
    pdf.addPage();
    yPos = margin;

    pdf.setFontSize(16);
    pdf.text('Kostenentwicklung', margin, yPos);
    yPos += 10;

    // Info about charts
    pdf.setFontSize(10);
    pdf.setTextColor(100, 100, 100);
    pdf.text(
      'Detaillierte Charts und Analysen finden Sie in der Web-Anwendung.',
      margin,
      yPos
    );
    yPos += 15;

    // Key insights
    if (result.recommendation.insights.length > 0) {
      pdf.setFontSize(12);
      pdf.setTextColor(0, 0, 0);
      pdf.text('Wichtige Erkenntnisse:', margin, yPos);
      yPos += 8;
      pdf.setFontSize(10);

      result.recommendation.insights.slice(0, 5).forEach((insight) => {
        if (yPos > pageHeight - 30) {
          pdf.addPage();
          yPos = margin;
        }

        const lines = pdf.splitTextToSize(`• ${insight.title}: ${insight.description}`, pageWidth - 2 * margin);
        pdf.text(lines, margin + 3, yPos);
        yPos += lines.length * 5 + 3;
      });
    }

    // Disclaimer
    pdf.addPage();
    yPos = margin;
    pdf.setFontSize(14);
    pdf.text('Wichtiger Hinweis', margin, yPos);
    yPos += 10;
    pdf.setFontSize(9);
    const disclaimerLines = pdf.splitTextToSize(de.app.disclaimer, pageWidth - 2 * margin);
    pdf.text(disclaimerLines, margin, yPos);

    // Save PDF
    pdf.save(`PKV-GKV-Vergleich_${new Date().toISOString().split('T')[0]}.pdf`);
  }, []);

  return { exportToPDF };
}
