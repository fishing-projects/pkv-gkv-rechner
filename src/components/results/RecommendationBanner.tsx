import React from 'react';
import type { RecommendationResult } from '../../types';
import { de } from '../../i18n/de';

interface RecommendationBannerProps {
  recommendation: RecommendationResult;
}

const RecommendationBanner: React.FC<RecommendationBannerProps> = ({ recommendation }) => {
  const { recommendation: type, score, topGruende } = recommendation;

  // Color coding based on recommendation type
  const config = {
    gkv: {
      bg: 'bg-green-50',
      border: 'border-green-200',
      text: 'text-green-900',
      icon: 'text-green-600',
      title: de.results.recommendation.gkv,
      subtitle: de.results.recommendation.gkvReason,
      barColor: 'bg-green-500',
      iconSvg: (
        <svg className="h-8 w-8" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
          <path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clipRule="evenodd" />
        </svg>
      ),
    },
    pkv: {
      bg: 'bg-orange-50',
      border: 'border-orange-200',
      text: 'text-orange-900',
      icon: 'text-orange-600',
      title: de.results.recommendation.pkv,
      subtitle: de.results.recommendation.pkvReason,
      barColor: 'bg-orange-500',
      iconSvg: (
        <svg className="h-8 w-8" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
          <path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zM12 8.25a.75.75 0 01.75.75v3.75a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75zm0 8.25a.75.75 0 100-1.5.75.75 0 000 1.5z" clipRule="evenodd" />
        </svg>
      ),
    },
    neutral: {
      bg: 'bg-yellow-50',
      border: 'border-yellow-200',
      text: 'text-yellow-900',
      icon: 'text-yellow-600',
      title: de.results.recommendation.neutral,
      subtitle: de.results.recommendation.neutralReason,
      barColor: 'bg-yellow-500',
      iconSvg: (
        <svg className="h-8 w-8" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
          <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zM12.75 6a.75.75 0 00-1.5 0v6c0 .414.336.75.75.75h4.5a.75.75 0 000-1.5h-3.75V6z" clipRule="evenodd" />
        </svg>
      ),
    },
  };

  const current = config[type];

  // Normalize score to 0-100 for display (score is -100 to +100)
  const normalizedScore = ((score + 100) / 200) * 100;

  return (
    <div
      className={`
        rounded-xl border-2 p-6 sm:p-8
        ${current.bg} ${current.border}
      `.trim()}
      role="region"
      aria-label="Empfehlung"
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-6">
        <div className={`shrink-0 ${current.icon}`} aria-hidden="true">
          {current.iconSvg}
        </div>
        <div className="flex-1 min-w-0">
          <h2 className={`text-2xl sm:text-3xl font-bold ${current.text} mb-1`}>
            {current.title}
          </h2>
          <p className={`text-base ${current.text} opacity-90`}>
            {current.subtitle}
          </p>
        </div>
      </div>

      {/* Score bar */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className={`text-sm font-medium ${current.text}`}>
            Empfehlungsstärke
          </span>
          <span className={`text-sm font-semibold ${current.text}`}>
            {Math.abs(score)}%
          </span>
        </div>
        <div className="h-3 bg-white/50 rounded-full overflow-hidden">
          <div
            className={`h-full ${current.barColor} transition-all duration-500 rounded-full`}
            style={{ width: `${normalizedScore}%` }}
            role="progressbar"
            aria-valuenow={normalizedScore}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Empfehlungsstärke"
          />
        </div>
        <div className="flex justify-between text-xs mt-1">
          <span className={`${current.text} opacity-70`}>GKV bevorzugt</span>
          <span className={`${current.text} opacity-70`}>PKV bevorzugt</span>
        </div>
      </div>

      {/* Top reasons */}
      <div>
        <h3 className={`text-sm font-semibold ${current.text} mb-3`}>
          Hauptgründe:
        </h3>
        <ul className="space-y-2">
          {topGruende.slice(0, 3).map((grund, index) => (
            <li key={index} className="flex items-start gap-2">
              <svg
                className={`h-5 w-5 shrink-0 mt-0.5 ${current.icon}`}
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
              </svg>
              <span className={`text-sm ${current.text}`}>{grund}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export { RecommendationBanner };
export type { RecommendationBannerProps };
