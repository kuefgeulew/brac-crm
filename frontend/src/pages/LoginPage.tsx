import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { ArrowRight, ShieldCheck } from 'lucide-react';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { setRole } = useAuthStore();

  const handleLogin = (role: 'RM' | 'RISK_OFFICER' | 'RISK_HEAD') => {
    setRole(role);
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#0A1628] flex flex-col items-center justify-center p-4 font-sans">
      <div className="w-full max-w-sm bg-white rounded-xl shadow-2xl p-8">
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-4 text-[#1E6FBF]">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-[#0A1628] mb-1">BRAC Bank PLC</h1>
          <p className="text-gray-500 text-sm">Credit Intelligence Platform</p>
        </div>

        <div className="space-y-4">
          <button
            onClick={() => handleLogin('RISK_OFFICER')}
            className="w-full text-left group flex items-center justify-between p-4 rounded-xl border border-gray-200 hover:border-[#1E6FBF] hover:bg-blue-50 transition-all"
          >
            <div>
              <p className="font-bold text-gray-900 group-hover:text-[#1E6FBF]">Farhana Islam</p>
              <p className="text-xs text-gray-500 font-medium mt-0.5">Risk Officer</p>
              <p className="text-xs text-gray-400 mt-1">Full portfolio access · Approve/reject limit reviews · All modules</p>
            </div>
            <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-[#1E6FBF]" />
          </button>

          <button
            onClick={() => handleLogin('RM')}
            className="w-full text-left group flex items-center justify-between p-4 rounded-xl border border-gray-200 hover:border-[#1E6FBF] hover:bg-blue-50 transition-all"
          >
            <div>
              <p className="font-bold text-gray-900 group-hover:text-[#1E6FBF]">Karim Ahmed</p>
              <p className="text-xs text-gray-500 font-medium mt-0.5">Relationship Manager</p>
              <p className="text-xs text-gray-400 mt-1">Own portfolio (62 borrowers) · EWS + CLO read-only · PDF export</p>
            </div>
            <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-[#1E6FBF]" />
          </button>

          <button
            onClick={() => handleLogin('RISK_HEAD')}
            className="w-full text-left group flex items-center justify-between p-4 rounded-xl border border-gray-200 hover:border-[#1E6FBF] hover:bg-blue-50 transition-all"
          >
            <div>
              <p className="font-bold text-gray-900 group-hover:text-[#1E6FBF]">Mohammed Rahman</p>
              <p className="text-xs text-gray-500 font-medium mt-0.5">Risk Head</p>
              <p className="text-xs text-gray-400 mt-1">Executive dashboard · Portfolio-wide KPIs · All modules</p>
            </div>
            <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-[#1E6FBF]" />
          </button>
        </div>

        <div className="mt-8 text-center">
          <p className="text-xs text-gray-400">Synthetic dataset — 500 SME borrowers · Scores updated 15 Jun 2025</p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
