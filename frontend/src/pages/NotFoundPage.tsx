import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-navy-900 flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-10 text-center">
        <p className="text-sm font-semibold text-[#1E6FBF] tracking-wide mb-6">BRAC Bank</p>
        <div className="font-mono text-7xl font-bold text-navy-900 mb-2">404</div>
        <h1 className="text-xl font-bold text-gray-900 mb-2">Page not found</h1>
        <p className="text-sm text-gray-500 mb-8">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to="/dashboard"
            className="inline-flex justify-center px-4 py-2.5 rounded-lg bg-[#1E6FBF] text-white text-sm font-medium hover:bg-blue-600 transition-colors"
          >
            Go to Dashboard
          </Link>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex justify-center px-4 py-2.5 rounded-lg border border-gray-300 text-gray-800 text-sm font-medium bg-white hover:bg-gray-50 transition-colors"
          >
            Back to previous page
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
