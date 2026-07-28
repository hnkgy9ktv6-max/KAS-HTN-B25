import React from 'react';
import {
  LayoutDashboard,
  Users,
  CreditCard,
  Receipt,
  FileSpreadsheet,
  Settings,
  User,
  Eye,
  LogOut,
  QrCode
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ActiveTab } from '../types';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  isOpen: boolean;
  setIsOpen: (val: boolean) => void;
  onOpenQris: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  isOpen,
  setIsOpen,
  onOpenQris
}) => {
  const { logout, treasurer } = useAuth();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'students', label: 'Data Mahasiswa', icon: Users },
    { id: 'payments', label: 'Pembayaran Kas', icon: CreditCard },
    { id: 'expenses', label: 'Pengeluaran Kas', icon: Receipt },
    { id: 'reports', label: 'Laporan & Cetak', icon: FileSpreadsheet },
    { id: 'settings', label: 'Pengaturan Kelas', icon: Settings },
    { id: 'profile', label: 'Profil Saya', icon: User },
  ];

  const handleSelect = (id: string) => {
    setActiveTab(id as ActiveTab);
    setIsOpen(false);
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-16 bottom-0 left-0 z-40 w-64 bg-[#800020] text-white border-r border-[#a00028] flex flex-col justify-between shadow-xl transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex-1 flex flex-col overflow-y-auto">
          {/* Header Title inside Sidebar */}
          <div className="p-5 border-b border-[#a00028] flex flex-col gap-0.5">
            <h1 className="text-lg font-extrabold tracking-tight text-white flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#C9A227] inline-block" />
              {treasurer?.fullName ? treasurer.fullName.split(' ')[0] : 'KAS'} HTN B25
            </h1>
            <span className="text-[10px] text-white/60 uppercase tracking-widest font-bold">
              Class Cash Management
            </span>
          </div>

          {/* Nav Links */}
          <nav className="flex-1 py-3 space-y-1">
            <p className="px-4 text-[10px] font-bold text-white/50 uppercase tracking-widest mb-1.5">
              Menu Utama
            </p>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-white/10 border-r-4 border-[#C9A227] text-white font-bold'
                      : 'text-white/70 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#C9A227]' : 'opacity-80'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Quick Actions */}
          <div className="p-3 border-t border-[#a00028] space-y-1 bg-black/10">
            <p className="px-2 text-[10px] font-bold text-white/50 uppercase tracking-widest mb-1">
              Akses Cepat
            </p>

            <button
              onClick={onOpenQris}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold text-[#C9A227] bg-white/5 hover:bg-white/10 border border-[#C9A227]/30 transition-colors"
            >
              <QrCode className="w-4 h-4 text-[#C9A227]" />
              <span>Tampilkan QRIS Kas</span>
            </button>

            <button
              onClick={() => handleSelect('public')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                activeTab === 'public'
                  ? 'bg-[#C9A227] text-[#800020] font-bold'
                  : 'text-white/80 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Eye className="w-4 h-4" />
              <span>Transparansi Publik</span>
            </button>
          </div>
        </div>

        {/* Footer Treasurer Profile */}
        <div className="p-4 border-t border-[#a00028] bg-black/20 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 overflow-hidden">
            {treasurer?.profilePic ? (
              <img
                src={treasurer.profilePic}
                alt="Bendahara"
                className="w-8 h-8 rounded-full object-cover ring-2 ring-[#C9A227]"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-[#C9A227] flex items-center justify-center font-bold text-[#800020] text-xs shrink-0">
                {treasurer?.fullName ? treasurer.fullName.slice(0, 2).toUpperCase() : 'AW'}
              </div>
            )}
            <div className="flex flex-col overflow-hidden">
              <span className="text-xs font-bold text-white truncate">
                {treasurer?.fullName || 'Andi Wijaya'}
              </span>
              <span className="text-[10px] text-white/50 truncate">
                Class Treasurer
              </span>
            </div>
          </div>

          <button
            onClick={logout}
            className="p-1.5 text-rose-300 hover:text-rose-100 hover:bg-rose-900/40 rounded-lg transition-colors"
            title="Keluar dari Sesi"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>
    </>
  );
};
