import React, { Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';

const DashboardPage = React.lazy(() => import('./pages/DashboardPage'));
const EWSPage = React.lazy(() => import('./pages/EWSPage'));
const BorrowerDetailPage = React.lazy(() => import('./pages/BorrowerDetailPage'));
const CLOPage = React.lazy(() => import('./pages/CLOPage'));
const LimitDetailPage = React.lazy(() => import('./pages/LimitDetailPage'));
const RIAPage = React.lazy(() => import('./pages/RIAPage'));
const LoginPage = React.lazy(() => import('./pages/LoginPage'));
const NotFoundPage = React.lazy(() => import('./pages/NotFoundPage'));

function App() {
  return (
    <Suspense fallback={<div className="flex h-screen items-center justify-center bg-gray-50 text-gray-500">Loading...</div>}>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginPage />} />
        
        {/* All main routes wrapped in AppShell */}
        <Route path="/dashboard" element={<AppShell><DashboardPage /></AppShell>} />
        <Route path="/ews" element={<AppShell><EWSPage /></AppShell>} />
        <Route path="/ews/borrowers/:id" element={<AppShell><BorrowerDetailPage /></AppShell>} />
        <Route path="/clo" element={<AppShell><CLOPage /></AppShell>} />
        <Route path="/clo/limits/:id" element={<AppShell><LimitDetailPage /></AppShell>} />
        <Route path="/ria" element={<AppShell><RIAPage /></AppShell>} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}

export default App;
