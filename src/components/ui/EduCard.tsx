import React, { useState } from 'react';

interface EduCardProps {
  title: string;
  shortInfo: React.ReactNode;
  deepDive: React.ReactNode;
  defaultOpen?: boolean;
  className?: string;
}

// Inline SVG: ChevronDown icon
const ChevronDownIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

// Inline SVG: BookOpen icon
const BookOpenIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
  </svg>
);

export const EduCard: React.FC<EduCardProps> = ({
  title,
  shortInfo,
  deepDive,
  defaultOpen = false,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [showDeepDive, setShowDeepDive] = useState(false);

  return (
    <div className={`rounded-xl border border-gray-200 bg-gray-50 overflow-hidden mb-3 ${className}`.trim()}>
      <button
        type="button"
        onClick={() => {
          setIsOpen(!isOpen);
          if (isOpen) setShowDeepDive(false);
        }}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-gray-100 transition-colors"
        aria-expanded={isOpen}
        aria-label={`${title} — ${isOpen ? 'Weniger Details' : 'Mehr Details'}`}
      >
        <span className="flex items-center gap-2 text-sm font-medium text-gray-700">
          <BookOpenIcon className="text-blue-500 shrink-0" />
          {title}
        </span>
        <ChevronDownIcon
          className={`text-gray-400 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div className="px-4 pb-4 pt-1">
          <div className="text-sm text-gray-600 leading-relaxed mb-3">
            {shortInfo}
          </div>
          <button
            type="button"
            onClick={() => setShowDeepDive(!showDeepDive)}
            className="text-xs text-blue-500 hover:underline font-medium"
          >
            {showDeepDive ? '▲ Weniger anzeigen' : "▼ So funktioniert's genau"}
          </button>
          {showDeepDive && (
            <div className="mt-3 text-sm text-gray-600 leading-relaxed border-t border-gray-200 pt-3">
              {deepDive}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export type { EduCardProps };
