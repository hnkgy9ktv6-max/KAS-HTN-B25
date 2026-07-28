import React, { useState, useEffect } from 'react';
import { ToastProvider } from './context/ToastContext';
import { ToastContainer } from './components/Toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider, useData } from './context/DataContext';

import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { QRISModal } from './components/QRISModal';

import { LoginView } from './views/LoginView';
import { DashboardView } from './views/DashboardView';
import { StudentManagementView } from './views/StudentManagementView';
import { PaymentManagementView } from './views/PaymentManagementView';
import { ExpenseManagementView } from './views/ExpenseManagementView';
import { ReportsView } from './views/ReportsView';
import { SettingsView } from './views/SettingsView';
import { ProfileView } from './views/ProfileView';
import { PublicTransparencyView } from './views/PublicTransparencyView';

import { ActiveTab } from './types';

function MainApp() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { settings } = useData();

  // Navigation tab state
  const [activeTab, setActiveTab] = useState<ActiveTab>('public');

  // Dark mode state
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('kas_htn_theme') === 'dark';
  });

  // Modal states
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isQrisOpen, setIsQrisOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Apply dark mode class to HTML element
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('kas_htn_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('kas_htn_theme', 'light');
    }
  }, [darkMode]);

  // When user logs in, switch default view to dashboard
  useEffect(() => {
    if (isAuthenticated && activeTab === 'public') {
      setActiveTab('dashboard');
    }
  }, [isAuthenticated]);

  // Protect admin routes: If not authenticated, redirect to public page
  useEffect(() => {
    if (!isAuthenticated && activeTab !== 'public') {
      setActiveTab('public');
      setIsLoginOpen(true);
    }
  }, [activeTab, isAuthenticated]);

  return (
    <div className="min-h-screen bg-[#F8F8F8] dark:bg-stone-950 text-[#2E2E2E] dark:text-stone-100 font-sans transition-colors duration-200">
      {/* Top Header Navbar */}
      <Navbar
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenLogin={() => setIsLoginOpen(true)}
        onOpenQris={() => setIsQrisOpen(true)}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      <div className="flex">
        {/* Sidebar Navigation for Authenticated Treasurer */}
        {isAuthenticated && (
          <Sidebar
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            isOpen={sidebarOpen}
            setIsOpen={setSidebarOpen}
            onOpenQris={() => setIsQrisOpen(true)}
          />
        )}

        {/* Main Content Workspace */}
        <main
          className={`flex-1 transition-all duration-200 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full ${
            isAuthenticated ? 'lg:pl-72' : ''
          }`}
        >
          {activeTab === 'dashboard' && isAuthenticated && <DashboardView />}
          {activeTab === 'students' && isAuthenticated && <StudentManagementView />}
          {activeTab === 'payments' && isAuthenticated && <PaymentManagementView />}
          {activeTab === 'expenses' && isAuthenticated && <ExpenseManagementView />}
          {activeTab === 'reports' && isAuthenticated && <ReportsView />}
          {activeTab === 'settings' && isAuthenticated && <SettingsView />}
          {activeTab === 'profile' && isAuthenticated && <ProfileView />}

          {/* Public Transparency View */}
          {activeTab === 'public' && (
            <PublicTransparencyView onOpenQris={() => setIsQrisOpen(true)} />
          )}
        </main>
      </div>

      {/* Login Modal */}
      <LoginView isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} />

      {/* QRIS Modal */}
      <QRISModal
        isOpen={isQrisOpen}
        onClose={() => setIsQrisOpen(false)}
        qrisUrl={settings.qrisImage}
        monthlyFee={settings.monthlyFee}
        classNameTitle={settings.className}
      />

      {/* Global Toast Container */}
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <DataProvider>
          <MainApp />
        </DataProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
