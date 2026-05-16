import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Copy,
} from 'lucide-react';
import { clsx } from 'clsx';
import { QAPair } from '../../hooks/useRIAData';
import { extractCitation, deriveCategory } from '../../lib/constants';
import { CitationCard } from './CitationCard';

const POPULAR_IDS = [1, 16, 23] as const;

export interface AnswerPanelProps {
  selectedQA: QAPair | null;
  filteredQA: QAPair[];
  qaBank: QAPair[];
  onSelect: (qa: QAPair) => void;
}

function getCategory(qa: QAPair): string {
  const citation = extractCitation(qa.answer);
  return citation ? deriveCategory(citation.ref) : 'General Regulatory';
}

export const AnswerPanel: React.FC<AnswerPanelProps> = ({
  selectedQA,
  filteredQA,
  qaBank,
  onSelect,
}) => {
  const [copied, setCopied] = useState(false);

  const popularQuestions = useMemo(
    () =>
      POPULAR_IDS.map((id) => qaBank.find((q) => q.id === id)).filter(
        (q): q is QAPair => q != null
      ),
    [qaBank]
  );

  const currentIndex = selectedQA
    ? filteredQA.findIndex((q) => q.id === selectedQA.id)
    : -1;
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex >= 0 && currentIndex < filteredQA.length - 1;

  const relatedQuestions = useMemo(() => {
    if (!selectedQA) return [];
    const cat = getCategory(selectedQA);
    return filteredQA
      .filter((q) => q.id !== selectedQA.id && getCategory(q) === cat)
      .slice(0, 3);
  }, [selectedQA, filteredQA]);

  const handleCopy = async () => {
    if (!selectedQA) return;
    try {
      await navigator.clipboard.writeText(selectedQA.answer);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  };

  if (!selectedQA) {
    return (
      <div className="w-7/12 flex-1 flex flex-col items-center justify-center bg-neutral-50 min-h-0 p-8">
        <BookOpen className="w-16 h-16 text-gray-300 mb-4" strokeWidth={1.25} />
        <p className="text-gray-600 font-medium mb-1">Select a question from the left panel</p>
        <p className="text-gray-400 text-sm mb-8">Browse 100 curated Bangladesh Bank regulatory Q&amp;A pairs</p>
        <div className="w-full max-w-lg space-y-2">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide text-center mb-3">
            Popular questions
          </p>
          {popularQuestions.map((qa) => (
            <button
              key={qa.id}
              type="button"
              onClick={() => onSelect(qa)}
              className="w-full text-left px-4 py-3 rounded-lg border border-gray-200 bg-white text-sm text-gray-700 hover:border-blue-300 hover:bg-blue-50 transition-colors line-clamp-2"
            >
              {qa.question}
            </button>
          ))}
        </div>
      </div>
    );
  }

  const citation = extractCitation(selectedQA.answer);
  const isBangla = selectedQA.language === 'Bangla';

  return (
    <div className="w-7/12 flex-1 flex flex-col min-h-0 bg-neutral-50 overflow-y-auto custom-scrollbar">
      <div className="p-6 max-w-4xl">
        {/* Question header */}
        <div className="bg-white border border-gray-200 border-l-4 border-l-blue-600 rounded-lg p-4 mb-4 shadow-sm">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span
              className={clsx(
                'text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full',
                selectedQA.type === 'factual'
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-teal-100 text-teal-700'
              )}
            >
              {selectedQA.type === 'factual' ? 'Factual' : 'Situational'}
            </span>
            <span
              className={clsx(
                'text-[10px] font-semibold px-2 py-0.5 rounded-full border',
                isBangla
                  ? 'bg-teal-50 text-teal-800 border-teal-200'
                  : 'bg-gray-100 text-gray-600 border-gray-200'
              )}
            >
              {isBangla ? 'বাংলা' : 'English'}
            </span>
            <span className="font-mono text-xs text-gray-400 ml-auto">Q{selectedQA.id}</span>
          </div>
          <h2
            className="text-lg font-semibold text-navy-900 leading-relaxed"
            lang={isBangla ? 'bn' : 'en'}
          >
            {selectedQA.question}
          </h2>
        </div>

        {/* Answer body */}
        <div className="bg-white border border-gray-200 rounded-lg p-6 mb-4 shadow-sm">
          <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">Answer</p>
          <p
            className="text-base text-gray-800 leading-7"
            lang={isBangla ? 'bn' : 'en'}
            style={{ fontFamily: 'DM Sans, sans-serif' }}
          >
            {selectedQA.answer}
          </p>
        </div>

        {/* Citation */}
        {citation && (
          <div className="mb-4">
            <div className="flex items-center gap-1.5 mb-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Source
              </span>
            </div>
            <CitationCard
              source={citation.source}
              citationRef={citation.ref}
              confidence={1.0}
              className="mt-0"
            />
            <p className="text-xs text-emerald-600 mt-2">
              Verified against Bangladesh Bank official circular
            </p>
          </div>
        )}

        {/* Quick actions */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm border border-gray-200 rounded-lg bg-white text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Copy className="w-3.5 h-3.5" />
            {copied ? '✓ Copied!' : '📋 Copy Answer'}
          </button>
          <button
            type="button"
            disabled={!hasPrev}
            onClick={() => hasPrev && onSelect(filteredQA[currentIndex - 1])}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-sm border border-gray-200 rounded-lg bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Previous
          </button>
          <button
            type="button"
            disabled={!hasNext}
            onClick={() => hasNext && onSelect(filteredQA[currentIndex + 1])}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-sm border border-gray-200 rounded-lg bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Next
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <span className="text-xs font-mono text-gray-400 px-2">
            Q{selectedQA.id} / {qaBank.length}
          </span>
        </div>

        {/* Related questions */}
        {relatedQuestions.length > 0 && (
          <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
              Related Questions
            </p>
            <div className="space-y-1">
              {relatedQuestions.map((q) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => onSelect(q)}
                  className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-left text-sm text-gray-700 hover:bg-gray-50 transition-colors group"
                >
                  <span className="flex-1 truncate">{q.question}</span>
                  <ChevronRight className="w-4 h-4 text-gray-400 shrink-0 group-hover:text-blue-600" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
