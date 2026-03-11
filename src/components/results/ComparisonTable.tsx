import React, { useState, useMemo } from 'react';
import type { YearlyProjection } from '../../types';
import { Card, Button } from '../ui';
import { de } from '../../i18n/de';

interface ComparisonTableProps {
  projections: YearlyProjection[];
}

type SortColumn = 'year' | 'age' | 'gkvMonthly' | 'pkvMonthly' | 'difference' | 'cumulative';
type SortDirection = 'asc' | 'desc';

const ComparisonTable: React.FC<ComparisonTableProps> = ({ projections }) => {
  const [showAll, setShowAll] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [sortColumn, setSortColumn] = useState<SortColumn>('year');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  const rowsPerPage = 10;

  // Determine which rows to show
  const displayProjections = useMemo(() => {
    if (showAll) {
      return projections;
    }
    // Show every 5th year by default
    return projections.filter((_, index) => index % 5 === 0 || index === projections.length - 1);
  }, [projections, showAll]);

  // Sorting
  const sortedProjections = useMemo(() => {
    const sorted = [...displayProjections].sort((a, b) => {
      let aVal: number;
      let bVal: number;

      switch (sortColumn) {
        case 'year':
          aVal = a.year;
          bVal = b.year;
          break;
        case 'age':
          aVal = a.age;
          bVal = b.age;
          break;
        case 'gkvMonthly':
          aVal = a.gkv.gesamtAN / 12;
          bVal = b.gkv.gesamtAN / 12;
          break;
        case 'pkvMonthly':
          aVal = a.pkv.eigenanteil / 12;
          bVal = b.pkv.eigenanteil / 12;
          break;
        case 'difference':
          aVal = a.differenz;
          bVal = b.differenz;
          break;
        case 'cumulative':
          aVal = a.kumulierteDifferenz;
          bVal = b.kumulierteDifferenz;
          break;
        default:
          aVal = a.year;
          bVal = b.year;
      }

      return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
    });

    return sorted;
  }, [displayProjections, sortColumn, sortDirection]);

  // Pagination
  const totalPages = Math.ceil(sortedProjections.length / rowsPerPage);
  const paginatedProjections = sortedProjections.slice(
    currentPage * rowsPerPage,
    (currentPage + 1) * rowsPerPage
  );

  const handleSort = (column: SortColumn) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const exportToCSV = () => {
    const headers = [
      de.results.table.year,
      de.results.table.age,
      de.results.table.phase,
      'GKV AN',
      'GKV AG',
      'PKV AN',
      'PKV AG-Zuschuss',
      de.results.table.difference,
      de.results.table.cumulative,
    ];

    const rows = displayProjections.map((p) => [
      p.year,
      p.age,
      p.phaseLabel,
      (p.gkv.gesamtAN / 12).toFixed(2),
      (p.gkv.gesamtAG / 12).toFixed(2),
      (p.pkv.eigenanteil / 12).toFixed(2),
      (p.pkv.agZuschuss / 12).toFixed(2),
      (p.differenz / 12).toFixed(2),
      p.kumulierteDifferenz.toFixed(2),
    ]);

    const csv = [
      headers.join(';'),
      ...rows.map((row) => row.join(';')),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `pkv-gkv-vergleich-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const SortIcon: React.FC<{ column: SortColumn }> = ({ column }) => {
    if (sortColumn !== column) {
      return (
        <svg className="h-4 w-4 opacity-30" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M10 3a.75.75 0 01.55.24l3.25 3.5a.75.75 0 11-1.1 1.02L10 4.852 7.3 7.76a.75.75 0 01-1.1-1.02l3.25-3.5A.75.75 0 0110 3zm-3.76 9.2a.75.75 0 011.06.04l2.7 2.908 2.7-2.908a.75.75 0 111.1 1.02l-3.25 3.5a.75.75 0 01-1.1 0l-3.25-3.5a.75.75 0 01.04-1.06z" clipRule="evenodd" />
        </svg>
      );
    }

    return sortDirection === 'asc' ? (
      <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 17a.75.75 0 01-.75-.75V5.612L5.29 9.77a.75.75 0 01-1.08-1.04l5.25-5.5a.75.75 0 011.08 0l5.25 5.5a.75.75 0 11-1.08 1.04l-3.96-4.158V16.25A.75.75 0 0110 17z" clipRule="evenodd" />
      </svg>
    ) : (
      <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 3a.75.75 0 01.75.75v10.638l3.96-4.158a.75.75 0 111.08 1.04l-5.25 5.5a.75.75 0 01-1.08 0l-5.25-5.5a.75.75 0 111.08-1.04l3.96 4.158V3.75A.75.75 0 0110 3z" clipRule="evenodd" />
      </svg>
    );
  };

  // Track phase changes for highlighting
  let previousPhase: string | null = null;

  return (
    <Card padding="md">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          Jahr-für-Jahr Vergleich
        </h3>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowAll(!showAll)}
          >
            {showAll ? de.results.table.showLess : de.results.table.showAll}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={exportToCSV}
          >
            {de.results.table.exportCSV}
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto -mx-4 sm:mx-0">
        <div className="inline-block min-w-full align-middle">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th
                  scope="col"
                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('year')}
                >
                  <div className="flex items-center gap-1">
                    {de.results.table.year}
                    <SortIcon column="year" />
                  </div>
                </th>
                <th
                  scope="col"
                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('age')}
                >
                  <div className="flex items-center gap-1">
                    {de.results.table.age}
                    <SortIcon column="age" />
                  </div>
                </th>
                <th
                  scope="col"
                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  {de.results.table.phase}
                </th>
                <th
                  scope="col"
                  className="px-3 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('gkvMonthly')}
                >
                  <div className="flex flex-col items-end gap-0">
                    <div className="flex items-center gap-1">
                      GKV Eigenanteil
                      <SortIcon column="gkvMonthly" />
                    </div>
                    <span className="text-[10px] font-normal text-gray-400 normal-case">AN / AG</span>
                  </div>
                </th>
                <th
                  scope="col"
                  className="px-3 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('pkvMonthly')}
                >
                  <div className="flex flex-col items-end gap-0">
                    <div className="flex items-center gap-1">
                      PKV Eigenanteil
                      <SortIcon column="pkvMonthly" />
                    </div>
                    <span className="text-[10px] font-normal text-gray-400 normal-case">AN / AG-Zuschuss</span>
                  </div>
                </th>
                <th
                  scope="col"
                  className="px-3 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('difference')}
                >
                  <div className="flex items-center justify-end gap-1">
                    {de.results.table.difference}
                    <SortIcon column="difference" />
                  </div>
                </th>
                <th
                  scope="col"
                  className="px-3 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('cumulative')}
                >
                  <div className="flex items-center justify-end gap-1">
                    {de.results.table.cumulative}
                    <SortIcon column="cumulative" />
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedProjections.map((projection) => {
                const phaseChanged = projection.phaseLabel !== previousPhase;
                previousPhase = projection.phaseLabel;

                const gkvAN = projection.gkv.gesamtAN / 12;
                const gkvAG = projection.gkv.gesamtAG / 12;
                const pkvAN = projection.pkv.eigenanteil / 12;
                const pkvAG = projection.pkv.agZuschuss / 12;
                const diffMonthly = projection.differenz / 12;
                const noBRE = projection.pkv.bre === 0;

                return (
                  <tr
                    key={projection.year}
                    className={phaseChanged ? 'bg-blue-50/30' : ''}
                  >
                    <td className="px-3 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {projection.year}
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                      {projection.age}
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                      {projection.phaseLabel}
                    </td>
                    <td className="px-3 py-4 text-sm text-right">
                      <div className="flex flex-col items-end">
                        <span className="font-mono font-semibold text-gray-900">{formatCurrency(gkvAN)}</span>
                        <span className="text-xs text-gray-500 font-mono">{formatCurrency(gkvAG)} AG</span>
                      </div>
                    </td>
                    <td className="px-3 py-4 text-sm text-right">
                      <div className="flex flex-col items-end">
                        <div className="flex items-center gap-1">
                          <span className="font-mono font-semibold text-gray-900">{formatCurrency(pkvAN)}</span>
                          {noBRE && (
                            <span
                              className="text-orange-500 text-xs"
                              title="Keine Beitragsrückerstattung in diesem Jahr"
                            >
                              ⚠️
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-gray-500 font-mono">{formatCurrency(pkvAG)} AG</span>
                        {noBRE && (
                          <span className="text-[10px] text-orange-600 italic">Keine BRE</span>
                        )}
                      </div>
                    </td>
                    <td
                      className={`px-3 py-4 whitespace-nowrap text-sm text-right font-mono font-medium ${
                        diffMonthly > 0 ? 'text-green-600' : diffMonthly < 0 ? 'text-orange-600' : 'text-gray-900'
                      }`}
                    >
                      {formatCurrency(diffMonthly)}
                    </td>
                    <td
                      className={`px-3 py-4 whitespace-nowrap text-sm text-right font-mono font-medium ${
                        projection.kumulierteDifferenz > 0
                          ? 'text-green-600'
                          : projection.kumulierteDifferenz < 0
                          ? 'text-orange-600'
                          : 'text-gray-900'
                      }`}
                    >
                      {formatCurrency(projection.kumulierteDifferenz)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
          <p className="text-sm text-gray-700">
            Zeige {currentPage * rowsPerPage + 1} bis{' '}
            {Math.min((currentPage + 1) * rowsPerPage, sortedProjections.length)} von{' '}
            {sortedProjections.length} Einträgen
          </p>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
              disabled={currentPage === 0}
            >
              Zurück
            </Button>
            <span className="inline-flex items-center px-3 text-sm text-gray-700">
              Seite {currentPage + 1} von {totalPages}
            </span>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setCurrentPage(Math.min(totalPages - 1, currentPage + 1))}
              disabled={currentPage === totalPages - 1}
            >
              Weiter
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
};

export { ComparisonTable };
export type { ComparisonTableProps };
