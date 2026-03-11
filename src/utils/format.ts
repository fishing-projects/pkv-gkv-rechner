/** Formatiert einen Betrag als EUR-Währung */
export function formatCurrency(value: number, decimals = 0): string {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/** Formatiert einen Prozentsatz */
export function formatPercent(value: number, decimals = 1): string {
  return new Intl.NumberFormat('de-DE', {
    style: 'percent',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/** Formatiert eine Zahl mit Tausendertrennzeichen */
export function formatNumber(value: number, decimals = 0): string {
  return new Intl.NumberFormat('de-DE', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/** Parst einen EUR-formatierten String zurück in eine Zahl */
export function parseCurrency(value: string): number {
  const cleaned = value.replace(/[^\d,.-]/g, '').replace(',', '.');
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : parsed;
}

/** Berechnet das Alter aus dem Geburtsjahr */
export function calculateAge(birthYear: number, referenceYear = new Date().getFullYear()): number {
  return referenceYear - birthYear;
}
