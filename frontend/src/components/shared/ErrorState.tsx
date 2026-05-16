import React from 'react';
import { AlertTriangle } from 'lucide-react';

export const ErrorState: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center h-64 bg-white border border-red-200 rounded-xl shadow-sm p-6 text-center">
      <AlertTriangle className="w-12 h-12 text-red-500 mb-4" />
      <h3 className="text-lg font-bold text-gray-900">Unable to load data</h3>
      <p className="text-gray-500 mt-2">Please ensure the backend server is running on port 8000.</p>
    </div>
  );
};
