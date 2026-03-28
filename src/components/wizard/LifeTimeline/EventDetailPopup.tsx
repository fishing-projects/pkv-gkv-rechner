import React, { useState, useEffect } from 'react';
import type { TimelineEvent, TimelineEventDetails, SabbaticalDetails, KindDetails, TeilzeitDetails } from '../../../types/timeline-types';
import { getEventDefinition } from './event-definitions';

interface EventDetailPopupProps {
  event: TimelineEvent | null;
  onSave: (uid: string, details: TimelineEventDetails) => void;
  onClose: () => void;
}

export const EventDetailPopup: React.FC<EventDetailPopupProps> = ({
  event,
  onSave,
  onClose,
}) => {
  if (!event) return null;

  const def = getEventDefinition(event.type);
  if (!def || !def.hasDetails) return null;

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-white rounded-2xl shadow-xl border border-gray-200 p-6 w-full max-w-md mx-4 animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 mb-4">
          <span className="text-2xl">{def.icon}</span>
          <div>
            <h3 className="font-semibold text-gray-900">{def.label} — Details</h3>
            <p className="text-sm text-gray-500">Alter {event.age}</p>
          </div>
        </div>

        {event.type === 'sabbatical' && (
          <SabbaticalForm event={event} onSave={onSave} onClose={onClose} />
        )}
        {event.type === 'kind' && (
          <KindForm event={event} onSave={onSave} onClose={onClose} />
        )}
        {event.type === 'teilzeit' && (
          <TeilzeitForm event={event} onSave={onSave} onClose={onClose} />
        )}
      </div>
    </div>
  );
};

// --- Sabbatical-Formular ---
const SabbaticalForm: React.FC<{
  event: TimelineEvent;
  onSave: (uid: string, details: TimelineEventDetails) => void;
  onClose: () => void;
}> = ({ event, onSave, onClose }) => {
  const existing = event.details as SabbaticalDetails | undefined;
  const [dauer, setDauer] = useState(existing?.dauerMonate ?? 6);

  return (
    <div className="space-y-4">
      <label className="block">
        <span className="text-sm font-medium text-gray-700">Dauer (Monate)</span>
        <input
          type="range"
          min={1}
          max={24}
          value={dauer}
          onChange={(e) => setDauer(Number(e.target.value))}
          className="w-full mt-1"
        />
        <span className="text-sm text-gray-600">{dauer} Monate</span>
      </label>
      <FormButtons
        onSave={() => onSave(event.uid, { dauerMonate: dauer })}
        onClose={onClose}
      />
    </div>
  );
};

// --- Kind-Formular ---
const KindForm: React.FC<{
  event: TimelineEvent;
  onSave: (uid: string, details: TimelineEventDetails) => void;
  onClose: () => void;
}> = ({ event, onSave, onClose }) => {
  const existing = event.details as KindDetails | undefined;
  const [elternzeit, setElternzeit] = useState(existing?.elternzeitMonate ?? 12);
  const [partnerElternzeit, setPartnerElternzeit] = useState(existing?.elternzeitPartnerMonate ?? 2);
  const [teilzeit, setTeilzeit] = useState(existing?.teilzeitWaehrendElternzeit ?? false);
  const [teilzeitProzent, setTeilzeitProzent] = useState(existing?.teilzeitProzent ?? 50);

  return (
    <div className="space-y-4">
      <label className="block">
        <span className="text-sm font-medium text-gray-700">Elternzeit (Monate)</span>
        <input
          type="range"
          min={0}
          max={36}
          value={elternzeit}
          onChange={(e) => setElternzeit(Number(e.target.value))}
          className="w-full mt-1"
        />
        <span className="text-sm text-gray-600">{elternzeit} Monate</span>
      </label>

      <label className="block">
        <span className="text-sm font-medium text-gray-700">Partner-Elternzeit (Monate)</span>
        <input
          type="range"
          min={0}
          max={14}
          value={partnerElternzeit}
          onChange={(e) => setPartnerElternzeit(Number(e.target.value))}
          className="w-full mt-1"
        />
        <span className="text-sm text-gray-600">{partnerElternzeit} Monate</span>
      </label>

      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={teilzeit}
          onChange={(e) => setTeilzeit(e.target.checked)}
          className="rounded border-gray-300"
        />
        <span className="text-sm text-gray-700">Teilzeit während Elternzeit</span>
      </label>

      {teilzeit && (
        <label className="block pl-6">
          <span className="text-sm font-medium text-gray-700">Teilzeit-Anteil (%)</span>
          <input
            type="range"
            min={10}
            max={90}
            step={10}
            value={teilzeitProzent}
            onChange={(e) => setTeilzeitProzent(Number(e.target.value))}
            className="w-full mt-1"
          />
          <span className="text-sm text-gray-600">{teilzeitProzent}%</span>
        </label>
      )}

      <FormButtons
        onSave={() =>
          onSave(event.uid, {
            elternzeitMonate: elternzeit,
            elternzeitPartnerMonate: partnerElternzeit,
            teilzeitWaehrendElternzeit: teilzeit,
            teilzeitProzent,
          })
        }
        onClose={onClose}
      />
    </div>
  );
};

// --- Teilzeit-Formular ---
const TeilzeitForm: React.FC<{
  event: TimelineEvent;
  onSave: (uid: string, details: TimelineEventDetails) => void;
  onClose: () => void;
}> = ({ event, onSave, onClose }) => {
  const existing = event.details as TeilzeitDetails | undefined;
  const [bisAlter, setBisAlter] = useState(existing?.bisAlter ?? event.age + 2);
  const [gehalt, setGehalt] = useState(existing?.bruttoJahresgehalt ?? 30000);

  // bisAlter muss >= event.age sein
  useEffect(() => {
    if (bisAlter < event.age) setBisAlter(event.age + 1);
  }, [event.age, bisAlter]);

  return (
    <div className="space-y-4">
      <label className="block">
        <span className="text-sm font-medium text-gray-700">Bis Alter</span>
        <input
          type="number"
          min={event.age + 1}
          max={67}
          value={bisAlter}
          onChange={(e) => setBisAlter(Number(e.target.value))}
          className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
        />
      </label>

      <label className="block">
        <span className="text-sm font-medium text-gray-700">Brutto-Jahresgehalt (€)</span>
        <input
          type="number"
          min={0}
          max={500000}
          step={1000}
          value={gehalt}
          onChange={(e) => setGehalt(Number(e.target.value))}
          className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
        />
      </label>

      <FormButtons
        onSave={() =>
          onSave(event.uid, { bisAlter, bruttoJahresgehalt: gehalt })
        }
        onClose={onClose}
      />
    </div>
  );
};

// --- Buttons ---
const FormButtons: React.FC<{ onSave: () => void; onClose: () => void }> = ({
  onSave,
  onClose,
}) => (
  <div className="flex gap-3 pt-2">
    <button
      type="button"
      onClick={onSave}
      className="flex-1 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
    >
      Übernehmen
    </button>
    <button
      type="button"
      onClick={onClose}
      className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors"
    >
      Abbrechen
    </button>
  </div>
);
