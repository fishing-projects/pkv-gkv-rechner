import React from 'react';

interface StepIntroProps {
  icon?: string;
  text: string;
  className?: string;
}

export const StepIntro: React.FC<StepIntroProps> = ({ icon, text, className = '' }) => {
  return (
    <div
      className={`flex gap-3 p-4 rounded-xl bg-blue-50 border border-blue-200 mb-6 ${className}`.trim()}
    >
      {icon && (
        <span className="text-lg sm:text-2xl shrink-0 mt-0.5" aria-hidden="true">
          {icon}
        </span>
      )}
      <p className="text-sm text-gray-700 leading-relaxed">{text}</p>
    </div>
  );
};

export type { StepIntroProps };
