import React from 'react';
import type { InsightItem } from '../../types';
import { Card } from '../ui';
import { de } from '../../i18n/de';

interface KeyInsightsProps {
  insights: InsightItem[];
}

const KeyInsights: React.FC<KeyInsightsProps> = ({ insights }) => {
  if (insights.length === 0) {
    return null;
  }

  const iconConfig = {
    info: {
      bg: 'bg-blue-50',
      text: 'text-blue-900',
      icon: 'text-blue-600',
      border: 'border-blue-200',
      svg: (
        <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z" clipRule="evenodd" />
        </svg>
      ),
    },
    warning: {
      bg: 'bg-yellow-50',
      text: 'text-yellow-900',
      icon: 'text-yellow-600',
      border: 'border-yellow-200',
      svg: (
        <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
        </svg>
      ),
    },
    positive: {
      bg: 'bg-green-50',
      text: 'text-green-900',
      icon: 'text-green-600',
      border: 'border-green-200',
      svg: (
        <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
        </svg>
      ),
    },
    negative: {
      bg: 'bg-red-50',
      text: 'text-red-900',
      icon: 'text-red-600',
      border: 'border-red-200',
      svg: (
        <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" />
        </svg>
      ),
    },
  };

  return (
    <Card title={de.results.insights.title} padding="md">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {insights.map((insight, index) => {
          const config = iconConfig[insight.type];
          const isCritical = insight.type === 'warning' &&
            (insight.title.toLowerCase().includes('elternzeit') ||
             insight.title.toLowerCase().includes('kritisch'));

          return (
            <div
              key={index}
              className={`
                rounded-lg border-l-4 p-4
                ${config.bg} ${config.border}
                ${isCritical ? 'ring-2 ring-yellow-400 shadow-md' : ''}
              `.trim()}
              role="article"
              aria-label={`${insight.type} Einsicht`}
            >
              <div className="flex items-start gap-3">
                <span className={`shrink-0 mt-0.5 ${config.icon}`} aria-hidden="true">
                  {config.svg}
                </span>
                <div className="flex-1 min-w-0">
                  <h4 className={`text-sm font-semibold mb-1 ${config.text}`}>
                    {insight.title}
                    {isCritical && (
                      <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-yellow-600 text-white">
                        Wichtig
                      </span>
                    )}
                  </h4>
                  <p className={`text-sm ${config.text} opacity-90`}>
                    {insight.description}
                  </p>
                  {insight.value && (
                    <p className={`text-sm font-semibold mt-2 ${config.text}`}>
                      {insight.value}
                    </p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};

export { KeyInsights };
export type { KeyInsightsProps };
