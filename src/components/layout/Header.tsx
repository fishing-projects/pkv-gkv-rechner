import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-600 text-white font-bold text-lg">
              KV
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900 leading-tight">
                PKV vs. GKV
              </h1>
              <p className="text-xs text-gray-500 hidden sm:block">
                Vergleichsrechner 2025
              </p>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-4">
            <span className="text-sm text-gray-500">
              Unabhängig · Kostenlos · Transparent
            </span>
          </nav>
        </div>
      </div>
    </header>
  );
};
