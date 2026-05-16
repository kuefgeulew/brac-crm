import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, AlertTriangle, TrendingUp, BookOpen, ChevronLeft, ChevronRight, Building2 } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useDashboardSummary } from '../../hooks/useDashboardData';
import { useLimitReviews } from '../../hooks/useCLOData';

interface SidebarProps {
  isMobileOpen?: boolean;
  onMobileClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isMobileOpen, onMobileClose }) => {
  const [isCollapsed, setIsCollapsed] = useState(() => {
    const saved = localStorage.getItem('sidebar_collapsed');
    return saved === 'true';
  });

  const { data: dashboardSummary } = useDashboardSummary();
  const { data: cloReviews } = useLimitReviews({ status: 'PENDING', limit: 1 });

  const redCount = dashboardSummary?.red_count || 0;
  const pendingCloCount = cloReviews?.total || 0;

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, badge: 0, badgeColor: '' },
    { path: '/ews', label: 'Early Warning System', icon: AlertTriangle, badge: redCount, badgeColor: 'bg-red-500' },
    { path: '/clo', label: 'Credit Limit Optimizer', icon: TrendingUp, badge: pendingCloCount, badgeColor: 'bg-blue-500' },
    { path: '/ria', label: 'Regulatory Assistant', icon: BookOpen, badge: 0, badgeColor: '' },
  ];

  const toggleCollapse = () => {
    const newVal = !isCollapsed;
    setIsCollapsed(newVal);
    localStorage.setItem('sidebar_collapsed', String(newVal));
  };

  const sidebarClasses = clsx(
    'flex-shrink-0 bg-[#0A1628] text-white flex flex-col h-full border-r border-[#0A1628] transition-all duration-300 z-50',
    isCollapsed ? 'w-[56px]' : 'w-[240px]',
    // Mobile classes
    'fixed md:relative md:translate-x-0',
    isMobileOpen ? 'translate-x-0' : '-translate-x-full'
  );

  return (
    <>
      {/* Mobile overlay */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={onMobileClose}
        />
      )}
      
      <aside className={sidebarClasses}>
        <div className={clsx("p-6 flex items-center", isCollapsed ? "justify-center px-0" : "")}>
          {isCollapsed ? (
            <Building2 className="w-6 h-6 text-white" />
          ) : (
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">BRAC Bank</h1>
              <p className="text-xs text-teal-400 font-medium mt-1">Credit Intelligence</p>
            </div>
          )}
        </div>
        
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                title={isCollapsed ? item.label : undefined}
                tabIndex={0}
                onClick={() => {
                  if (window.innerWidth < 768 && onMobileClose) {
                    onMobileClose();
                  }
                }}
                className={({ isActive }) =>
                  twMerge(
                    clsx(
                      'flex items-center py-3 text-sm font-medium rounded-md transition-colors duration-150 relative outline-none focus-visible:ring-2 focus-visible:ring-teal-400',
                      isCollapsed ? 'justify-center px-0' : 'px-4',
                      isActive
                        ? 'bg-[#12233f] text-white border-l-4 border-teal-400'
                        : 'text-gray-300 hover:bg-[#12233f] hover:text-white border-l-4 border-transparent'
                    )
                  )
                }
              >
                <Icon className={clsx("h-5 w-5 flex-shrink-0", isCollapsed ? "" : "mr-3")} aria-hidden="true" />
                {!isCollapsed && <span className="flex-1">{item.label}</span>}
                
                {item.badge > 0 && (
                  <span className={clsx(
                    "flex items-center justify-center font-mono text-white rounded-full",
                    item.badgeColor,
                    isCollapsed 
                      ? "absolute top-2 right-2 w-4 h-4 text-[9px]" 
                      : "w-[18px] h-[18px] text-[10px]"
                  )}>
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
        
        <div className="p-4 border-t border-gray-800 flex flex-col items-center">
          <button
            onClick={toggleCollapse}
            className="hidden md:flex p-1.5 rounded-md text-gray-400 hover:text-white hover:bg-gray-800 transition-colors mb-2 w-full justify-center"
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </button>
          {!isCollapsed && <p className="text-xs text-gray-500 text-center">v1.0 — Pilot</p>}
        </div>
      </aside>
    </>
  );
};
