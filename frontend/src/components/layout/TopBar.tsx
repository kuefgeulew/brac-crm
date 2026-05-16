import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, Search, Menu } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useAlertStore } from '../../store/alertStore';
import type { Alert } from '../../types/ews';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { AlertBadge } from '../shared/AlertBadge';
import { useAlerts, useBorrowerQuickSearch } from '../../hooks/useEWSData';
import { TrafficLight } from '../shared/TrafficLight';

const BorrowerSearch: React.FC = () => {
  const navigate = useNavigate();
  const [term, setTerm] = useState('');
  const [debounced, setDebounced] = useState('');
  const [focused, setFocused] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(term.trim()), 300);
    return () => window.clearTimeout(t);
  }, [term]);

  const activeSearch = debounced.length >= 2;
  const { data: results = [], isFetching } = useBorrowerQuickSearch(activeSearch ? debounced : '');

  useEffect(() => {
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFocused(false);
    };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, []);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setFocused(false);
      }
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const showDropdown = focused && activeSearch;

  return (
    <div className="relative max-w-full" ref={wrapRef}>
      <div
        className={clsx(
          'flex items-center border border-gray-200 rounded-lg bg-gray-50 transition-all duration-200',
          focused ? 'w-[320px] ring-2 ring-[#1E6FBF]/20 border-blue-200' : 'w-[240px]'
        )}
      >
        <Search className="w-4 h-4 text-gray-400 ml-2.5 shrink-0" />
        <input
          type="search"
          placeholder="Search borrowers..."
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          onFocus={() => setFocused(true)}
          className="flex-1 min-w-0 bg-transparent border-0 text-sm py-2 pl-2 pr-2 text-gray-900 placeholder:text-gray-400 focus:ring-0 focus:outline-none"
          autoComplete="off"
        />
        {isFetching && <span className="w-3 h-3 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin mr-2 shrink-0" />}
      </div>

      {showDropdown && (
        <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-[60] max-h-80 overflow-y-auto">
          {results.length === 0 && !isFetching ? (
            <p className="text-xs text-gray-500 px-3 py-4 text-center">No borrowers found</p>
          ) : results.length === 0 && isFetching ? (
            <p className="text-xs text-gray-500 px-3 py-4 text-center">Searching…</p>
          ) : (
            results.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => {
                  navigate(`/ews/borrowers/${b.id}`);
                  setFocused(false);
                  setTerm('');
                  setDebounced('');
                }}
                className="w-full flex items-center gap-2 px-3 py-2.5 text-left hover:bg-gray-50 border-b border-gray-50 last:border-0"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-mono text-xs text-gray-800">{b.id}</p>
                  <p className="text-sm font-medium text-gray-900 truncate">{b.name}</p>
                </div>
                <div className="flex flex-col items-end gap-0.5 shrink-0">
                  <TrafficLight zone={b.risk_zone} size="sm" />
                  <span className="text-[10px] font-mono text-gray-500">
                    {b.stress_score != null ? Number(b.stress_score).toFixed(1) : '—'}
                  </span>
                </div>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export const TopBar: React.FC<{ onMobileMenuClick?: () => void }> = ({ onMobileMenuClick }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { role, userName, setRole } = useAuthStore();
  const clientReadIds = useAlertStore((s) => s.clientReadIds);
  const { data: alerts = [] } = useAlerts();

  const [bellOpen, setBellOpen] = useState(false);
  const bellRef = useRef<HTMLDivElement>(null);

  const unreadCount = useMemo(() => {
    return alerts.filter((a: Alert) => !a.is_read && !clientReadIds[a.id]).length;
  }, [alerts, clientReadIds]);

  const previewAlerts = useMemo(() => {
    return [...alerts]
      .filter((a: Alert) => !a.is_read && !clientReadIds[a.id])
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 5);
  }, [alerts, clientReadIds]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) {
        setBellOpen(false);
      }
    };
    if (bellOpen) document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [bellOpen]);

  const getPageTitle = (pathname: string) => {
    if (pathname === '/' || pathname === '/dashboard') return 'Executive Dashboard';
    if (pathname.startsWith('/ews/borrowers/')) return 'Borrower Risk Detail';
    if (pathname === '/ews') return 'Early Warning System';
    if (pathname.startsWith('/clo/limits/')) return 'Limit Review Detail';
    if (pathname === '/clo') return 'Credit Limit Optimizer';
    if (pathname === '/ria') return 'Regulatory Intelligence Assistant';
    return 'Executive Dashboard';
  };

  const pageTitle = getPageTitle(location.pathname);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  return (
    <header className="h-[56px] bg-white border-b border-gray-200 flex items-center justify-between px-4 md:px-6 flex-shrink-0 gap-4">
      <div className="flex items-center gap-4 md:gap-6 min-w-0 flex-1">
        <button 
          onClick={onMobileMenuClick}
          className="md:hidden p-1.5 -ml-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-semibold text-gray-900 shrink-0 hidden sm:block">{pageTitle}</h2>
        <div className="min-w-0 max-w-[320px] flex-1 sm:flex-none">
          <BorrowerSearch />
        </div>
      </div>

      <div className="flex items-center space-x-6">
        <div className="relative" ref={bellRef}>
          <button
            type="button"
            aria-expanded={bellOpen}
            aria-haspopup="true"
            onClick={() => setBellOpen((v) => !v)}
            className={clsx(
              'relative p-1.5 rounded-lg text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-colors',
              unreadCount > 0 && 'text-gray-700'
            )}
          >
            <Bell className={clsx('h-5 w-5', unreadCount > 0 && 'animate-pulse-subtle')} />
            <AlertBadge count={unreadCount} />
          </button>

          {bellOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white border border-gray-200 rounded-xl shadow-lg z-50 overflow-hidden">
              <div className="px-3 py-2 border-b border-gray-100 bg-gray-50">
                <p className="text-xs font-semibold text-gray-700">Unread alerts</p>
              </div>
              <div className="max-h-[320px] overflow-y-auto">
                {previewAlerts.length === 0 ? (
                  <p className="text-xs text-gray-500 px-3 py-6 text-center">No unread alerts</p>
                ) : (
                  previewAlerts.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => {
                        setBellOpen(false);
                        navigate('/ews');
                      }}
                      className="w-full text-left px-3 py-2.5 border-b border-gray-50 hover:bg-gray-50 text-xs"
                    >
                      <span className="font-semibold text-gray-900 line-clamp-1">{a.borrower_name}</span>
                      <span className="text-gray-600 line-clamp-2 mt-0.5 block">{a.alert_message}</span>
                    </button>
                  ))
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setBellOpen(false);
                  navigate('/ews');
                }}
                className="w-full py-2.5 text-xs font-medium text-[#1E6FBF] hover:bg-blue-50 border-t border-gray-100"
              >
                View all alerts →
              </button>
            </div>
          )}
        </div>

        <div className="flex bg-gray-100 p-0.5 rounded-lg border border-gray-200">
          {(['RM', 'RISK_OFFICER', 'RISK_HEAD'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className={twMerge(
                clsx(
                  'px-3 py-1 text-xs font-medium rounded-md transition-colors',
                  role === r ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                )
              )}
            >
              {r === 'RM' ? 'RM View' : r === 'RISK_OFFICER' ? 'Risk Officer' : 'Risk Head'}
            </button>
          ))}
        </div>

        <div className="flex items-center space-x-3 border-l border-gray-200 pl-6">
          <div className="flex flex-col items-end">
            <span className="text-sm font-medium text-gray-900">{userName}</span>
          </div>
          <div className="h-8 w-8 rounded-full bg-[#1E6FBF] text-white flex items-center justify-center text-sm font-medium">
            {getInitials(userName)}
          </div>
        </div>
      </div>
    </header>
  );
};
