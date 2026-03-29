import React, { useState, useEffect, ErrorInfo, ReactNode, Component } from 'react';
import { useAuth } from './auth';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Timer from './pages/Timer';
import Projects from './pages/Projects';
import Reports from './pages/Reports';
import Clients from './pages/Clients';
import Archive from './pages/Archive';
import Settings from './pages/Settings';
import Notifications from './pages/Notifications';
import Admin from './pages/Admin';
import Login from './pages/Login';
import Terms from './pages/Terms';
import Privacy from './pages/Privacy';
import SecurityPrivacy from './pages/SecurityPrivacy';
import NotFound from './pages/NotFound';
import Invoices from './pages/Invoices';
import { hasAccessToFeature, Feature } from './config/permissions';
import { DialogProvider } from './components/DialogProvider';
import { Toaster } from 'react-hot-toast';

import { useSettingsStore } from './store/settingsStore';

class ErrorBoundary extends Component<any, any> {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  render() {
    const { hasError, error } = this.state;
    if (hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200 max-w-md text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Ups! Niečo sa pokazilo.</h2>
            <p className="text-gray-600 mb-6">Ospravedlňujeme sa, niečo sa pokazilo. Naši technici už na tom pracujú.</p>
            <button 
              onClick={() => window.location.reload()}
              className="px-6 py-2 bg-brand-500 text-white rounded-xl font-bold hover:bg-brand-600 transition-colors"
            >
              Obnoviť stránku
            </button>
          </div>
        </div>
      );
    }

    return (this as any).props.children;
  }
}

export default function App() {
  const { user, isLoading } = useAuth();
  const { globalPlan } = useSettingsStore();
  const [activePage, setActivePage] = useState('dashboard');

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  const renderPage = () => {
    // Check if the user has access to the active page
    if (['timer', 'clients', 'projects', 'archive', 'reports', 'notifications', 'invoices'].includes(activePage)) {
      if (!hasAccessToFeature(globalPlan || user?.plan, activePage as Feature)) {
        return (
          <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="w-16 h-16 bg-brand-100 rounded-full flex items-center justify-center mb-4">
              <span className="text-2xl">🔒</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Prémiová funkcia</h2>
            <p className="text-gray-500 max-w-md mb-6">
              Modul <strong>{activePage}</strong> je dostupný iba v balíku PRO. Pre odomknutie tejto funkcie si prosím aktivujte predplatné.
            </p>
            <button 
              onClick={() => setActivePage('settings')}
              className="px-6 py-2 bg-brand-500 text-white font-medium rounded-lg hover:bg-brand-600 transition-colors"
            >
              Prejsť na nastavenia
            </button>
          </div>
        );
      }
    }

    switch (activePage) {
      case 'dashboard':
        return <Dashboard />;
      case 'timer':
        return <Timer />;
      case 'projects':
        return <Projects />;
      case 'archive':
        return <Archive />;
      case 'clients':
        return <Clients />;
      case 'reports':
        return <Reports />;
      case 'invoices':
        return <Invoices />;
      case 'notifications':
        return <Notifications />;
      case 'settings':
        return <Settings />;
      case 'admin':
        return <Admin />;
      case 'terms':
        return <Terms />;
      case 'privacy':
        return <Privacy />;
      case 'security':
        return <SecurityPrivacy />;
      default:
        return <NotFound setActivePage={setActivePage} />;
    }
  };

  return (
    <ErrorBoundary>
      <DialogProvider>
        <Toaster position="top-right" />
        <Layout activePage={activePage} setActivePage={setActivePage}>
          {renderPage()}
        </Layout>
      </DialogProvider>
    </ErrorBoundary>
  );
}

