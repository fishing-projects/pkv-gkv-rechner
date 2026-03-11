import React, { useState, useEffect } from 'react';
import { Modal } from './Modal';
import { GLOSSARY } from '../../i18n/glossary';
import { useInsuranceStore } from '../../store';

export const GlossaryModal: React.FC = () => {
  const { glossaryOpen, glossaryActiveTerm, closeGlossary, openGlossary } = useInsuranceStore((s) => ({
    glossaryOpen: s.glossaryOpen,
    glossaryActiveTerm: s.glossaryActiveTerm,
    closeGlossary: s.closeGlossary,
    openGlossary: s.openGlossary,
  }));

  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!glossaryOpen) setSearchQuery('');
  }, [glossaryOpen]);

  const allEntries = Object.entries(GLOSSARY);
  const filtered = searchQuery.trim()
    ? allEntries.filter(
        ([, entry]) =>
          entry.term.toLowerCase().includes(searchQuery.toLowerCase()) ||
          entry.short.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : allEntries;

  const activeTerm = glossaryActiveTerm ? GLOSSARY[glossaryActiveTerm] : null;

  return (
    <Modal
      isOpen={glossaryOpen}
      onClose={closeGlossary}
      title="Fachbegriff-Glossar"
      size="lg"
    >
      <div className="flex flex-col gap-4">
        <input
          type="search"
          placeholder="Begriff suchen..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          autoFocus={!glossaryActiveTerm}
        />

        {activeTerm && !searchQuery && (
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h3 className="font-semibold text-gray-900 mb-1">{activeTerm.term}</h3>
            <p className="text-sm text-gray-700 leading-relaxed">{activeTerm.long}</p>
          </div>
        )}

        <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
          {filtered.map(([key, entry]) => (
            <button
              key={key}
              type="button"
              onClick={() => openGlossary(key)}
              className={`w-full text-left px-3 py-3 hover:bg-gray-50 transition-colors ${glossaryActiveTerm === key && !searchQuery ? 'hidden' : ''}`}
            >
              <p className="text-sm font-medium text-gray-800">{entry.term}</p>
              <p className="text-xs text-gray-500 mt-0.5">{entry.short}</p>
            </button>
          ))}
          {filtered.length === 0 && (
            <p className="py-4 text-center text-sm text-gray-400">Kein Begriff gefunden.</p>
          )}
        </div>
      </div>
    </Modal>
  );
};
