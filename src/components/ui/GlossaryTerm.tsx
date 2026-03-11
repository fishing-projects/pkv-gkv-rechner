import React from 'react';
import { useInsuranceStore } from '../../store';

interface GlossaryTermProps {
  termKey: string;
  children: React.ReactNode;
}

export const GlossaryTerm: React.FC<GlossaryTermProps> = ({ termKey, children }) => {
  const openGlossary = useInsuranceStore((s) => s.openGlossary);

  return (
    <button
      type="button"
      onClick={() => openGlossary(termKey)}
      className="text-blue-500 underline decoration-dotted hover:decoration-solid cursor-help font-[inherit] text-[inherit]"
      aria-label={`Begriff erklären: ${String(children)}`}
    >
      {children}
    </button>
  );
};
