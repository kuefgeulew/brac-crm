import React from 'react';

interface EmptyStateProps {
  title: string;
  description: string;
  icon: 'search' | 'check' | 'chart' | 'document';
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ title, description, icon, className = '' }) => {
  const renderIcon = () => {
    switch (icon) {
      case 'search':
        return (
          <svg width="60" height="60" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="30" cy="30" r="28" stroke="#E5E7EB" strokeWidth="2" strokeDasharray="4 4" />
            <circle cx="26" cy="26" r="10" stroke="#9CA3AF" strokeWidth="3" />
            <path d="M33 33L42 42" stroke="#9CA3AF" strokeWidth="3" strokeLinecap="round" />
            <path d="M22 26H30" stroke="#E5E7EB" strokeWidth="2" strokeLinecap="round" />
          </svg>
        );
      case 'check':
        return (
          <svg width="60" height="60" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="30" cy="30" r="20" fill="#F3F4F6" />
            <path d="M22 30L27 35L38 24" stroke="#10B981" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M30 4L30 8" stroke="#E5E7EB" strokeWidth="2" strokeLinecap="round" />
            <path d="M30 52L30 56" stroke="#E5E7EB" strokeWidth="2" strokeLinecap="round" />
            <path d="M4 30L8 30" stroke="#E5E7EB" strokeWidth="2" strokeLinecap="round" />
            <path d="M52 30L56 30" stroke="#E5E7EB" strokeWidth="2" strokeLinecap="round" />
            <path d="M11.6152 11.6152L14.4437 14.4437" stroke="#E5E7EB" strokeWidth="2" strokeLinecap="round" />
            <path d="M45.5563 45.5563L48.3848 48.3848" stroke="#E5E7EB" strokeWidth="2" strokeLinecap="round" />
            <path d="M11.6152 48.3848L14.4437 45.5563" stroke="#E5E7EB" strokeWidth="2" strokeLinecap="round" />
            <path d="M45.5563 14.4437L48.3848 11.6152" stroke="#E5E7EB" strokeWidth="2" strokeLinecap="round" />
          </svg>
        );
      case 'chart':
        return (
          <svg width="60" height="60" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="10" y="10" width="40" height="40" rx="4" stroke="#E5E7EB" strokeWidth="2" />
            <path d="M18 40V30" stroke="#9CA3AF" strokeWidth="4" strokeLinecap="round" />
            <path d="M26 40V20" stroke="#9CA3AF" strokeWidth="4" strokeLinecap="round" />
            <path d="M34 40V25" stroke="#9CA3AF" strokeWidth="4" strokeLinecap="round" />
            <path d="M42 40V15" stroke="#9CA3AF" strokeWidth="4" strokeLinecap="round" />
            <circle cx="42" cy="15" r="6" fill="#F3F4F6" stroke="#9CA3AF" strokeWidth="2" />
            <path d="M42 12C43.1046 12 44 12.8954 44 14C44 14.8284 43.4627 15.5304 42.7071 15.8318V16" stroke="#1E6FBF" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="42" cy="18" r="0.75" fill="#1E6FBF" />
          </svg>
        );
      case 'document':
        return (
          <svg width="60" height="60" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="14" y="8" width="32" height="44" rx="2" stroke="#9CA3AF" strokeWidth="2" />
            <path d="M22 20H38" stroke="#E5E7EB" strokeWidth="2" strokeLinecap="round" />
            <path d="M22 28H38" stroke="#E5E7EB" strokeWidth="2" strokeLinecap="round" />
            <path d="M22 36H32" stroke="#E5E7EB" strokeWidth="2" strokeLinecap="round" />
            <rect x="22" y="42" width="16" height="4" rx="1" fill="#F3F4F6" />
          </svg>
        );
    }
  };

  return (
    <div className={`flex flex-col items-center justify-center py-12 px-4 text-center ${className}`}>
      <div className="mb-4">
        {renderIcon()}
      </div>
      <h3 className="text-lg font-bold text-gray-900 mb-1">{title}</h3>
      <p className="text-sm text-gray-500 max-w-sm">{description}</p>
    </div>
  );
};
