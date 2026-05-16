import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, Send } from 'lucide-react';
import { CitationCard } from '../components/ria/CitationCard';

const FAQ_QA = [
  {
    id: 1,
    language: 'English' as const,
    chip: 'Single borrower exposure limit?',
    question:
      'What is the current single borrower exposure limit for funded and non-funded exposure combined?',
    answer: `As per BRPD-1 Circular Letter No. 18, dated 14 May 2026, the aggregate principal amount of funded and non-funded exposure to a single person or group shall not exceed 25% of the bank's capital at any point in time. This replaces the earlier 15% cap under BRPD Circular No. 01/2022, and remains in effect until 30 June 2028. The non-funded conversion factor has also been reduced to 0.25 (25%) until 30 June 2027.`,
    citation: {
      source: 'Bangladesh Bank — BRPD-1 Circular Letter No. 18, dated 14 May 2026',
      ref: 'BRPD-1 Circular Letter No. 18, dated 14 May 2026',
    },
  },
  {
    id: 2,
    language: 'English' as const,
    chip: 'What is the penal interest rate?',
    question: 'What is the maximum penal interest rate for overdue loans under the revised circular?',
    answer: `As per BRPD-1 Circular Letter No. 17, dated 13 May 2026 (amending BRPD Circular No. 10/2024, clause 3(g)): the maximum penal interest rate is now 0.5% per annum on the outstanding balance for running/demand loans, or on the overdue installment for term loans. This replaces the earlier maximum rate of 1.5%. The reduction was made to boost investment and enhance productivity in Bangladesh, as per Section 29(2)(cha) of the Bank Company Act, 1991.`,
    citation: {
      source: 'Bangladesh Bank — BRPD-1 Circular Letter No. 17, dated 13 May 2026',
      ref: 'BRPD-1 Circular Letter No. 17, dated 13 May 2026',
    },
  },
  {
    id: 3,
    language: 'English' as const,
    chip: 'Usance bill purchase rules?',
    question: 'What did FEPD-1 Circular Letter No. 07 change about usance bill payments?',
    answer: `As per FEPD-1 Circular Letter No. 07, dated 11 May 2026, Authorized Dealers (ADs) are now permitted to purchase accepted usance or deferred bills and make payment in foreign currency — not only against imports but also against local deliveries under back-to-back LCs, before maturity. When an AD purchases such a bill, the transaction constitutes an extension of credit to the respective party in Bangladesh, and must be booked as funded exposure within the single borrower limit.`,
    citation: {
      source: 'Bangladesh Bank — FEPD-1 Circular Letter No. 07, dated 11 May 2026',
      ref: 'FEPD-1 Circular Letter No. 07, dated 11 May 2026',
    },
  },
  {
    id: 4,
    language: 'Bangla' as const,
    chip: 'একক ঋণগ্রহীতার সীমা কত?',
    question: 'একক ঋণগ্রহীতার জন্য ফান্ডেড ও নন-ফান্ডেড মিলিয়ে সর্বোচ্চ এক্সপোজার সীমা কত?',
    answer: `বিআরপিডি-১ সার্কুলার লেটার নং-১৮, তারিখ ১৪ মে ২০২৬ অনুযায়ী, কোনো একক ব্যক্তি বা গ্রুপের কাছে ব্যাংকের ফান্ডেড ও নন-ফান্ডেড এক্সপোজারের সমষ্টিগত মূল পরিমাণ যেকোনো সময়ে ব্যাংকের মূলধনের ২৫%-এর বেশি হতে পারবে না। এই সীমা ৩০ জুন ২০২৮ পর্যন্ত কার্যকর থাকবে। নন-ফান্ডেড এক্সপোজারের জন্য কনভার্সন ফ্যাক্টর বর্তমানে ০.২৫ (২৫%), যা ৩০ জুন ২০২৭ পর্যন্ত প্রযোজ্য।`,
    citation: {
      source: 'বাংলাদেশ ব্যাংক — বিআরপিডি-১ সার্কুলার লেটার নং-১৮, ১৪ মে ২০২৬',
      ref: 'BRPD-1 Circular Letter No. 18, dated 14 May 2026',
    },
  },
  {
    id: 5,
    language: 'Bangla' as const,
    chip: 'সুদের জরিমানার হার কত?',
    question: 'বিলম্বিত ঋণে সর্বোচ্চ জরিমানা সুদের হার কত?',
    answer: `বিআরপিডি-১ সার্কুলার লেটার নং-১৭, তারিখ ১৩ মে ২০২৬ অনুযায়ী, চলতি/ডিমান্ড ঋণের ক্ষেত্রে সম্পূর্ণ বকেয়া স্থিতির উপর এবং মেয়াদি ঋণের ক্ষেত্রে বিলম্বিত কিস্তির উপর সর্বোচ্চ ০.৫% হারে জরিমানা সুদ আরোপ করা যাবে। পূর্বে এই হার সর্বোচ্চ ১.৫% ছিল। বিনিয়োগ বৃদ্ধি ও উৎপাদনশীলতা উন্নয়নের লক্ষ্যে এই হার হ্রাস করা হয়েছে।`,
    citation: {
      source: 'বাংলাদেশ ব্যাংক — বিআরপিডি-১ সার্কুলার লেটার নং-১৭, ১৩ মে ২০২৬',
      ref: 'BRPD-1 Circular Letter No. 17, dated 13 May 2026',
    },
  },
];

type FaqItem = (typeof FAQ_QA)[number];

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  citation?: { source: string; ref: string };
  language?: 'English' | 'Bangla';
  faqId?: number;
}

function formatTimestamp(): string {
  return new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

const WELCOME: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  text: 'Welcome to the BRAC Bank Regulatory Intelligence Assistant. I can answer questions about four Bangladesh Bank circulars from May 2026 — use the 5 FAQ chips below or type your own question.',
  language: 'English',
  timestamp: '',
};

const FALLBACK_ANSWER =
  "I'm sorry, I can only answer questions about the four Bangladesh Bank circulars from May 2026 in this demo. Please use the FAQ buttons below, or contact your Compliance team for other queries.";

const MATCH_STOP_WORDS = new Set([
  'what',
  'when',
  'where',
  'which',
  'that',
  'this',
  'with',
  'from',
  'have',
  'been',
  'will',
  'about',
  'does',
  'the',
  'your',
]);

function nextMessageId(role: string): string {
  return `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function findMatchedFaq(input: string): FaqItem | undefined {
  const lower = input.toLowerCase().trim();
  if (!lower) return undefined;

  const direct = FAQ_QA.find((faq) => {
    const chipNorm = faq.chip.toLowerCase().replace(/\?/g, '').trim();
    const qLower = faq.question.toLowerCase();
    return qLower.includes(lower) || lower.includes(chipNorm) || chipNorm.includes(lower);
  });
  if (direct) return direct;

  const tokens = lower.split(/\s+/).filter((w) => w.length >= 4 && !MATCH_STOP_WORDS.has(w));
  if (tokens.length === 0) return undefined;

  const ranked = FAQ_QA.map((faq) => {
    const haystack = `${faq.question} ${faq.chip}`.toLowerCase();
    const hits = tokens.filter((t) => haystack.includes(t)).length;
    return { faq, hits };
  })
    .filter((r) => r.hits > 0)
    .sort((a, b) => b.hits - a.hits);

  return ranked[0]?.faq;
}

function ChatBubble({ message }: { message: ChatMessage }) {
  if (message.role === 'user') {
    return (
      <div>
        <div className="flex justify-end">
          <div className="max-w-[70%] bg-navy-800 text-white rounded-2xl rounded-tr-sm px-4 py-3 text-sm leading-relaxed">
            {message.text}
          </div>
        </div>
        {message.timestamp && (
          <p className="text-right text-xs text-gray-400 mt-1 mr-1">{message.timestamp}</p>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-start gap-3">
        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0 mt-1">
          <BookOpen className="w-4 h-4 text-white" />
        </div>
        <div className="max-w-[75%] space-y-2">
          <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
            {message.language === 'Bangla' && (
              <span className="inline-block mb-2 text-xs bg-teal-100 text-teal-700 px-2 py-0.5 rounded-full font-medium">
                বাংলা
              </span>
            )}
            <p className="text-sm text-gray-800 leading-7">{message.text}</p>
          </div>
          {message.citation && (
            <CitationCard
              source={message.citation.source}
              citationRef={message.citation.ref}
              confidence={1.0}
            />
          )}
        </div>
      </div>
      {message.timestamp && (
        <p className="text-left text-xs text-gray-400 mt-1 ml-11">{message.timestamp}</p>
      )}
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex justify-start gap-3">
      <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0">
        <BookOpen className="w-4 h-4 text-white" />
      </div>
      <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
        <div className="flex items-center gap-1.5 h-5">
          <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0ms]" />
          <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:150ms]" />
          <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:300ms]" />
        </div>
      </div>
    </div>
  );
}

function FAQChips({
  faqs,
  onSelect,
  isTyping,
}: {
  faqs: typeof FAQ_QA;
  onSelect: (faq: FaqItem) => void;
  isTyping: boolean;
}) {
  return (
    <div className="mt-2">
      <p className="text-xs text-gray-400 mb-2 font-medium uppercase tracking-wide">
        Frequently Asked Questions
      </p>
      <div className="flex flex-wrap gap-2">
        {faqs.map((faq) => (
          <button
            key={faq.id}
            type="button"
            onClick={() => onSelect(faq)}
            disabled={isTyping}
            className="text-sm border border-blue-200 text-blue-700 bg-blue-50 rounded-full px-3 py-1.5 hover:bg-blue-100 hover:border-blue-400 transition-colors flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {faq.language === 'Bangla' && (
              <span className="w-1.5 h-1.5 rounded-full bg-teal-400 flex-shrink-0" />
            )}
            {faq.chip}
          </button>
        ))}
      </div>
    </div>
  );
}

const RIAPage: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
    return () => clearTimeout(timer);
  }, [messages, isTyping]);

  const handleFAQClick = (faq: FaqItem) => {
    if (isTyping) return;

    const userMsg: ChatMessage = {
      id: nextMessageId('user'),
      role: 'user',
      text: faq.question,
      timestamp: formatTimestamp(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    setTimeout(() => {
      const assistantMsg: ChatMessage = {
        id: nextMessageId('assistant'),
        role: 'assistant',
        text: faq.answer,
        timestamp: formatTimestamp(),
        citation: faq.citation,
        language: faq.language,
        faqId: faq.id,
      };
      setMessages((prev) => [...prev, assistantMsg]);
      setIsTyping(false);
    }, 600);
  };

  const handleSend = () => {
    const trimmed = inputText.trim();
    if (!trimmed || isTyping) return;

    const matched = findMatchedFaq(trimmed);

    const userMsg: ChatMessage = {
      id: nextMessageId('user'),
      role: 'user',
      text: trimmed,
      timestamp: formatTimestamp(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    const textarea = textareaRef.current;
    if (textarea) textarea.style.height = '42px';
    setIsTyping(true);

    setTimeout(() => {
      const assistantMsg: ChatMessage = matched
        ? {
            id: nextMessageId('assistant'),
            role: 'assistant',
            text: matched.answer,
            timestamp: formatTimestamp(),
            citation: matched.citation,
            language: matched.language,
            faqId: matched.id,
          }
        : {
            id: nextMessageId('assistant'),
            role: 'assistant',
            text: FALLBACK_ANSWER,
            timestamp: formatTimestamp(),
            language: 'English',
          };
      setMessages((prev) => [...prev, assistantMsg]);
      setIsTyping(false);
    }, 600);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-56px)]">
      <div className="px-6 py-4 border-b border-gray-200 bg-white flex-shrink-0">
        <h1 className="text-xl font-bold text-navy-900">Regulatory Intelligence Assistant</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Bangladesh Bank Circulars — May 2026 · 5 FAQ · Click a question or type below
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 bg-gray-50">
        {messages.map((msg) => (
          <ChatBubble key={msg.id} message={msg} />
        ))}

        {isTyping && <TypingIndicator />}

        <FAQChips faqs={FAQ_QA} onSelect={handleFAQClick} isTyping={isTyping} />

        <div ref={bottomRef} />
      </div>

      <div className="flex-shrink-0 border-t border-gray-200 bg-white px-6 py-3">
        <div className="flex items-center gap-3 max-w-4xl mx-auto">
          <textarea
            ref={textareaRef}
            rows={1}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            onInput={(e) => {
              const el = e.currentTarget;
              el.style.height = 'auto';
              el.style.height = `${Math.min(el.scrollHeight, 100)}px`;
            }}
            placeholder="Type a question or click an FAQ above..."
            className="flex-1 resize-none border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            style={{
              height: 'auto',
              minHeight: '42px',
              maxHeight: '100px',
              overflowY: 'auto',
            }}
            disabled={isTyping}
          />
          <button
            type="button"
            onClick={handleSend}
            disabled={isTyping || !inputText.trim()}
            className="bg-blue-600 text-white rounded-xl px-5 py-2.5 text-sm font-medium hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 flex-shrink-0"
          >
            <Send className="w-4 h-4" />
            Send
          </button>
        </div>
        <p className="text-xs text-gray-400 text-center mt-1.5">
          Demo mode · Answers based on Bangladesh Bank circulars, May 2026
        </p>
      </div>
    </div>
  );
};

export default RIAPage;
