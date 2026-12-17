import React from 'react';
import { RotateCcw } from 'lucide-react';
import { WorkspaceMode } from '../data/angles';

interface TopBarProps {
  mode: WorkspaceMode;
  onSelectMode: (mode: WorkspaceMode) => void;
  onReset: () => void;
}

const NAV_ITEMS: Array<{ id: WorkspaceMode; label: string }> = [
  { id: 'esplora', label: 'Angoli' },
  { id: 'forme', label: 'Forme e Aree' },
  { id: 'guida', label: 'Tipi di angoli' },
  { id: 'sfida', label: 'Sfida' },
  { id: 'quiz', label: 'Quiz' },
];

export const TopBar: React.FC<TopBarProps> = ({ mode, onSelectMode, onReset }) => {
  return (
    <header className="w-full bg-white border-b border-slate-200">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onSelectMode('esplora')}
          className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-md"
        >
          AngoloLab
        </button>

        <nav
          aria-label="Sezioni principali"
          className="hidden md:flex items-center gap-6 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const active =
              mode === item.id || (item.id === 'esplora' && mode === 'goniometro');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectMode(item.id)}
                className={`py-1.5 whitespace-nowrap shrink-0 border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-t-sm ${
                  active
                    ? 'border-sky-600 text-slate-900 font-semibold'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Ripristina</span>
          </button>
        </div>
      </div>

      {/* Mobile navigation strip */}
      <nav
        aria-label="Menu mobile"
        className="flex md:hidden items-center justify-between gap-2 px-4 pb-3 overflow-x-auto"
      >
        {NAV_ITEMS.map((item) => {
          const active =
            mode === item.id || (item.id === 'esplora' && mode === 'goniometro');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectMode(item.id)}
              className={`px-3 py-2 min-h-[40px] text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
