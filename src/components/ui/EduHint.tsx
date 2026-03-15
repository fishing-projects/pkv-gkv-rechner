import React, { useState } from 'react';

interface EduHintProps {
  text: string;
  detail?: string;
  show?: boolean;
}

const EduHint: React.FC<EduHintProps> = ({ text, detail, show = true }) => {
  const [expanded, setExpanded] = useState(false);

  if (!show) return null;

  return (
    <div className="bg-amber-50 border-l-2 border-amber-400 px-3 py-2 text-sm text-amber-900 rounded-r my-1">
      <span>{text}</span>
      {detail && (
        <>
          {' '}
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="text-amber-700 underline hover:text-amber-900 focus:outline-none text-sm"
          >
            {expanded ? 'Weniger ↑' : 'Mehr erfahren →'}
          </button>
          {expanded && (
            <p className="mt-1 text-amber-800 text-xs leading-relaxed">{detail}</p>
          )}
        </>
      )}
    </div>
  );
};

export { EduHint };
export type { EduHintProps };
