import React from 'react';
import { Search } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface EWSFiltersState {
  search: string;
  zone: string;
  sector: string;
  rm: string;
}

interface EWSFiltersProps {
  filters: EWSFiltersState;
  onChange: (filters: EWSFiltersState) => void;
  scoresAsOf?: string | null;
}

const SECTORS = [
  'RMG',
  'Trading',
  'Construction',
  'Food & Beverage',
  'Textiles',
  'Pharmaceuticals',
  'Real Estate',
  'Services',
];

const RMS = [
  'Karim A.',
  'Rahman F.',
  'Islam S.',
  'Hossain M.',
  'Begum R.',
  'Ahmed T.',
  'Chowdhury N.',
  'Khan Z.',
];

export const EWSFilters: React.FC<EWSFiltersProps> = ({ filters, onChange, scoresAsOf }) => {
  const handleZoneChange = (zone: string) => {
    onChange({ ...filters, zone });
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({ ...filters, search: e.target.value });
  };

  const handleSectorChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChange({ ...filters, sector: e.target.value });
  };

  const handleRMChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChange({ ...filters, rm: e.target.value });
  };

  const scoresLine =
    scoresAsOf &&
    (() => {
      const d = new Date(scoresAsOf);
      return Number.isNaN(d.getTime())
        ? `Scores as of: ${scoresAsOf}`
        : `Scores as of: ${d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}`;
    })();

  return (
    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 bg-white p-5 rounded-xl border border-gray-200 shadow-sm mb-6">
      <div className="flex flex-col md:flex-row flex-1 items-center gap-4 w-full min-w-0">
      {/* Search */}
      <div className="relative flex-1 w-full min-w-[200px]">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className="h-4 w-4 text-gray-400" />
        </div>
        <input
          type="text"
          placeholder="Search borrower name or ID..."
          value={filters.search}
          onChange={handleSearchChange}
          className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-[#1E6FBF] focus:border-[#1E6FBF] outline-none"
        />
      </div>

      {/* Zone Selector */}
      <div className="flex bg-gray-100 p-1 rounded-lg border border-gray-200 w-full md:w-auto overflow-x-auto">
        {(['All', 'GREEN', 'AMBER', 'RED'] as const).map((z) => (
          <button
            key={z}
            onClick={() => handleZoneChange(z === 'All' ? '' : z)}
            className={twMerge(
              clsx(
                'px-4 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap',
                (filters.zone === z || (z === 'All' && !filters.zone))
                  ? 'bg-white shadow-sm text-gray-900'
                  : 'text-gray-500 hover:text-gray-700'
              )
            )}
          >
            <div className="flex items-center space-x-2">
              {z !== 'All' && (
                <div
                  className={clsx(
                    'w-2 h-2 rounded-full',
                    z === 'GREEN' && 'bg-[#10B981]',
                    z === 'AMBER' && 'bg-[#F59E0B]',
                    z === 'RED' && 'bg-[#EF4444]'
                  )}
                />
              )}
              <span>{z}</span>
            </div>
          </button>
        ))}
      </div>

      {/* Sector Dropdown */}
      <div className="w-full md:w-48">
        <select
          value={filters.sector}
          onChange={handleSectorChange}
          className="block w-full pl-3 pr-8 py-2 border border-gray-300 rounded-lg text-sm focus:ring-[#1E6FBF] focus:border-[#1E6FBF] outline-none bg-white"
        >
          <option value="">All Sectors</option>
          {SECTORS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {/* RM Dropdown */}
      <div className="w-full md:w-48">
        <select
          value={filters.rm}
          onChange={handleRMChange}
          className="block w-full pl-3 pr-8 py-2 border border-gray-300 rounded-lg text-sm focus:ring-[#1E6FBF] focus:border-[#1E6FBF] outline-none bg-white"
        >
          <option value="">All RMs</option>
          {RMS.map((rm) => (
            <option key={rm} value={rm}>
              {rm}
            </option>
          ))}
        </select>
      </div>
      </div>
      {scoresLine && (
        <p className="text-xs text-gray-400 whitespace-nowrap shrink-0 lg:text-right w-full lg:w-auto">
          {scoresLine}
        </p>
      )}
    </div>
  );
};
