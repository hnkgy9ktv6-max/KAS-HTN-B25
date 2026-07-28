import React from 'react';
import { Sun, Moon, Lock, LogOut, Eye, QrCode, Menu, X, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { ActiveTab } from '../types';

interface NavbarProps {
  darkMode: boolean;
  setDarkMode: (val: boolean | ((prev: boolean) => boolean)) => void;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onOpenLogin: () => void;
  onOpenQris: () => void;
  sidebarOpen: boolean;
  setSidebarOpen: (val: boolean | ((prev: boolean) => boolean)) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  darkMode,
  setDarkMode,
  activeTab,
  setActiveTab,
  onOpenLogin,
  onOpenQris,
  sidebarOpen,
  setSidebarOpen
}) => {
  const { isAuthenticated, treasurer, logout } = useAuth();
  const { settings } = useData();

  return (
    <header className="sticky top-0 z-30 bg-white dark:bg-stone-900 border-b border-stone-200 dark:border-stone-800 transition-colors shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left: Mobile Toggle & Branding */}
          <div className="flex items-center gap-3">
            {isAuthenticated && (
              <button
                onClick={() => setSidebarOpen((prev) => !prev)}
                className="p-2 rounded-lg text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 lg:hidden transition-colors"
                aria-label="Toggle Menu"
              >
                {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            )}

            <div
              onClick={() => setActiveTab(isAuthenticated ? 'dashboard' : 'public')}
              className="flex items-center gap-3 cursor-pointer group"
            >
              <div className="w-9 h-9 rounded-lg bg-[#800020] text-[#C9A227] flex items-center justify-center font-black text-base shadow-sm group-hover:bg-[#600018] transition-all overflow-hidden border border-[#a00028]">
                {settings.classLogo ? (
                  <img src={settings.classLogo} alt="Class Logo" className="w-full h-full object-cover" />
                ) : (
                  'K'
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-extrabold text-sm tracking-tight text-stone-900 dark:text-white group-hover:text-[#800020] dark:group-hover:text-amber-400 transition-colors">
                    {settings.className || 'KAS HTN B25'}
                  </h1>
                  <span className="hidden sm:inline-block px-2 py-0.5 text-[9px] font-bold bg-[#C9A227]/20 text-[#800020] dark:text-[#C9A227] rounded-md border border-[#C9A227]/40 uppercase tracking-wider">
                    TA {settings.academicYear || '2025/2026'}
                  </span>
                </div>
                <p className="text-[10px] font-semibold text-stone-400 uppercase tracking-wider">
                  Class Cash Management
                </p>
              </div>
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Current Period Badge */}
            <div className="hidden md:block text-right pr-2 border-r border-stone-200 dark:border-stone-800">
              <p className="text-[9px] uppercase text-stone-400 font-bold tracking-widest">Current Period</p>
              <p className="text-xs font-bold text-stone-800 dark:text-stone-200">
                {new Date().toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })} • TA {settings.academicYear || '2025/2026'}
              </p>
            </div>

            {/* QRIS Button */}
            <button
              onClick={onOpenQris}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 hover:bg-amber-100 transition-all shadow-2xs"
            >
              <QrCode className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>QRIS Bayar</span>
            </button>

            {/* Public Page Toggle */}
            <button
              onClick={() => setActiveTab('public')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'public'
                  ? 'bg-[#800020] text-white shadow-xs'
                  : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Transparansi</span>
            </button>

            {/* Dark Mode Toggle */}
            <button
              onClick={() => setDarkMode((prev) => !prev)}
              className="p-2 rounded-lg text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
              title={darkMode ? 'Mode Terang' : 'Mode Gelap'}
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Auth Button / Profile Badge */}
            {isAuthenticated ? (
              <div className="flex items-center gap-2 pl-2 border-l border-stone-200 dark:border-stone-800">
                <button
                  onClick={() => setActiveTab('profile')}
                  className="flex items-center gap-2 p-1 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                  title="Profil Bendahara"
                >
                  <img
                    src={
                      treasurer?.profilePic ||
                      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100'
                    }
                    alt="Bendahara"
                    className="w-7 h-7 rounded-md object-cover ring-2 ring-[#800020]"
                  />
                  <div className="hidden lg:block text-left">
                    <span className="text-xs font-bold text-stone-800 dark:text-stone-200 block leading-tight">
                      {treasurer?.fullName || 'Bendahara'}
                    </span>
                    <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5 uppercase tracking-wider">
                      <ShieldCheck className="w-3 h-3 inline" /> Treasurer Admin
                    </span>
                  </div>
                </button>

                <button
                  onClick={logout}
                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
                  title="Keluar / Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenLogin}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-[#800020] hover:bg-[#600018] text-white text-xs font-bold rounded-lg shadow-sm hover:shadow transition-all active:scale-95"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Login Bendahara</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
