import React from 'react';
import { Clock, Search } from 'lucide-react';
import { clsx } from 'clsx';
import { QAPair } from '../../hooks/useRIAData';
import { extractCitation } from '../../lib/constants';
import { EmptyState } from '../shared/EmptyState';
import { LoadingSkeleton } from '../shared/LoadingSkeleton';

export interface QuestionBrowserProps {
  questions: QAPair[];
  allQA: QAPair[];
  recentIds: number[];
  selectedId: number | null;
  onSelect: (qa: QAPair) => void;
  isLoading: boolean;
  langFilter: 'All' | 'English' | 'Bangla';
  setLangFilter: (v: 'All' | 'English' | 'Bangla') => void;
  typeFilter: 'All' | 'factual' | 'situational';
  setTypeFilter: (v: 'All' | 'factual' | 'situational') => void;
  categoryFilter: string;
  setCategoryFilter: (v: string) => void;
  searchTerm: string;
  setSearchTerm: (v: string) => void;
  categories: string[];
  totalCount: number;
}

function citationRef(qa: QAPair): string | null {
  const c = extractCitation(qa.answer);
  if (c) return c.ref;
  const m = qa.question.match(
    /(?:BRPD|FEPD|FE Circular)[^.?\n]*/i
  );
  return m ? m[0].trim() : null;
}

const LANG_OPTIONS: Array<{ value: 'All' | 'English' | 'Bangla'; label: string }> = [
  { value: 'All', label: 'All' },
  { value: 'English', label: 'English' },
  { value: 'Bangla', label: 'বাংলা' },
];

const TYPE_OPTIONS: Array<{ value: 'All' | 'factual' | 'situational'; label: string }> = [
  { value: 'All', label: 'All' },
  { value: 'factual', label: 'Factual' },
  { value: 'situational', label: 'Situational' },
];

export const QuestionBrowser: React.FC<QuestionBrowserProps> = ({
  questions,
  allQA,
  recentIds,
  selectedId,
  onSelect,
  isLoading,
  langFilter,
  setLangFilter,
  typeFilter,
  setTypeFilter,
  categoryFilter,
  setCategoryFilter,
  searchTerm,
  setSearchTerm,
  categories,
  totalCount,
}) => {
  const showRecent =
    recentIds.length >= 3 &&
    !searchTerm &&
    langFilter === 'All' &&
    typeFilter === 'All' &&
    categoryFilter === 'All';

  const recentQA = recentIds
    .map((id) => allQA.find((q) => q.id === id))
    .filter((q): q is QAPair => q != null);

  return (
    <div className="w-5/12 shrink-0 flex flex-col h-full bg-white border-r border-gray-200 min-h-0">
      <div className="shrink-0 p-4 space-y-3 border-b border-gray-100 bg-white z-10">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          <input
            type="search"
            placeholder="Search questions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex rounded-lg border border-gray-200 overflow-hidden">
          {LANG_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setLangFilter(opt.value)}
              className={clsx(
                'flex-1 py-1.5 text-xs font-medium transition-colors',
                langFilter === opt.value
                  ? 'bg-navy-800 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex rounded-lg border border-gray-200 overflow-hidden">
          {TYPE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setTypeFilter(opt.value)}
              className={clsx(
                'flex-1 py-1.5 text-xs font-medium transition-colors',
                typeFilter === opt.value
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <p className="text-xs text-gray-400 text-right">
          {questions.length} of {totalCount} questions
        </p>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar">
        {isLoading ? (
          <div className="p-4 space-y-4">
            <LoadingSkeleton rows={8} height="h-14" />
          </div>
        ) : (
          <>
            {showRecent && (
              <div className="border-b border-gray-200 pb-2 mb-2">
                <p className="text-xs text-gray-400 uppercase tracking-wide px-3 py-1">
                  Recently Viewed
                </p>
                {recentQA.map((qa) => (
                  <button
                    key={`recent-${qa.id}`}
                    type="button"
                    onClick={() => onSelect(qa)}
                    className={clsx(
                      'w-full text-left px-3 py-2 text-xs flex items-center gap-2 hover:bg-blue-50',
                      selectedId === qa.id ? 'text-blue-900 font-medium bg-blue-50' : 'text-gray-600'
                    )}
                  >
                    <Clock className="w-3 h-3 text-gray-300 flex-shrink-0" />
                    <span className="line-clamp-1">{qa.question}</span>
                  </button>
                ))}
              </div>
            )}
            {questions.length === 0 ? (
              <EmptyState
                icon="search"
                title="No questions match"
                description="Try adjusting your filters or search term"
              />
            ) : (
              questions.map((qa) => {
            const ref = citationRef(qa);
            const selected = selectedId === qa.id;
            return (
              <button
                key={qa.id}
                type="button"
                onClick={() => onSelect(qa)}
                className={clsx(
                  'w-full text-left p-3 border-b border-gray-100 hover:bg-blue-50 transition-colors group',
                  selected
                    ? 'bg-blue-50 border-l-4 border-l-blue-600'
                    : 'border-l-4 border-l-transparent'
                )}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span
                    className={clsx(
                      'text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full',
                      qa.type === 'factual'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-teal-100 text-teal-700'
                    )}
                  >
                    {qa.type === 'factual' ? 'Factual' : 'Situational'}
                  </span>
                  <span className="flex items-center gap-1.5 text-[10px] text-gray-500 shrink-0">
                    <span
                      className={clsx(
                        'w-2 h-2 rounded-full',
                        qa.language === 'Bangla' ? 'bg-teal-500' : 'bg-gray-400'
                      )}
                    />
                    {qa.language === 'Bangla' ? 'বাংলা' : 'EN'}
                  </span>
                </div>
                <p
                  className={clsx(
                    'text-sm line-clamp-2 leading-snug',
                    selected ? 'text-blue-900 font-medium' : 'text-gray-700'
                  )}
                >
                  {qa.question}
                </p>
                {ref && (
                  <p className="text-[11px] text-gray-400 mt-1.5 truncate font-mono">{ref}</p>
                )}
              </button>
            );
              })
            )}
          </>
        )}
      </div>
    </div>
  );
};
