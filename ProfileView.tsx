import React, { useState } from 'react';
import { User, Lock, Save, ShieldCheck, Camera, KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const ProfileView: React.FC = () => {
  const { treasurer, updateProfile, changePassword } = useAuth();
  const { success, error } = useToast();

  // Profile Inputs
  const [fullNameInput, setFullNameInput] = useState(treasurer?.fullName || '');
  const [usernameInput, setUsernameInput] = useState(treasurer?.username || '');
  const [profilePicInput, setProfilePicInput] = useState(treasurer?.profilePic || '');
  const [profileLoading, setProfileLoading] = useState(false);

  // Password Inputs
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passLoading, setPassLoading] = useState(false);

  // Submit Profile Info
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullNameInput.trim() || !usernameInput.trim()) {
      error('Nama lengkap dan username tidak boleh kosong!');
      return;
    }

    setProfileLoading(true);
    try {
      const res = await updateProfile(fullNameInput, usernameInput, profilePicInput);
      if (res.success) {
        success(res.message);
      } else {
        error(res.message);
      }
    } catch (err) {
      error('Gagal memperbarui profil.');
    } finally {
      setProfileLoading(false);
    }
  };

  // Submit Password Change
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPass || !newPass || !confirmPass) {
      error('Semua kolom password wajib diisi!');
      return;
    }

    if (newPass !== confirmPass) {
      error('Konfirmasi password baru tidak cocok!');
      return;
    }

    setPassLoading(true);
    try {
      const res = await changePassword(currentPass, newPass);
      if (res.success) {
        success(res.message);
        setCurrentPass('');
        setNewPass('');
        setConfirmPass('');
      } else {
        error(res.message);
      }
    } catch (err) {
      error('Gagal mengubah password.');
    } finally {
      setPassLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="bg-white dark:bg-stone-900 p-5 rounded-3xl border border-stone-200/80 dark:border-stone-800 shadow-sm flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-stone-900 dark:text-white flex items-center gap-2">
            <User className="w-6 h-6 text-[#800020] dark:text-amber-400" />
            Profil Bendahara Kas
          </h2>
          <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
            Kelola data akun, nama lengkap, foto profil, dan kata sandi akses
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Profile Details Form */}
        <div className="lg:col-span-7 bg-white dark:bg-stone-900 rounded-3xl p-6 border border-stone-200/80 dark:border-stone-800 shadow-sm space-y-5">
          <h3 className="text-sm font-bold text-stone-900 dark:text-white border-b border-stone-100 dark:border-stone-800 pb-3 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#800020]" />
            Informasi Identitas Bendahara
          </h3>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            {/* Avatar preview */}
            <div className="flex items-center gap-4">
              <img
                src={
                  profilePicInput ||
                  treasurer?.profilePic ||
                  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'
                }
                alt="Foto Profil"
                className="w-16 h-16 rounded-2xl object-cover ring-4 ring-[#800020]/20 shadow-md"
              />
              <div className="flex-1">
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
                  URL Foto Profil
                </label>
                <input
                  type="text"
                  value={profilePicInput}
                  onChange={(e) => setProfilePicInput(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3.5 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#800020]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
                Nama Lengkap Bendahara *
              </label>
              <input
                type="text"
                value={fullNameInput}
                onChange={(e) => setFullNameInput(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#800020]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
                Username Akses *
              </label>
              <input
                type="text"
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#800020]"
                required
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={profileLoading}
                className="px-5 py-2.5 bg-[#800020] hover:bg-[#600018] text-white text-xs font-bold rounded-xl shadow-md transition-all active:scale-95 disabled:opacity-50 flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                <span>{profileLoading ? 'Menyimpan...' : 'Perbarui Profil'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Change Password Form */}
        <div className="lg:col-span-5 bg-white dark:bg-stone-900 rounded-3xl p-6 border border-stone-200/80 dark:border-stone-800 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-stone-900 dark:text-white border-b border-stone-100 dark:border-stone-800 pb-3 flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-rose-600" />
            Ganti Password Bendahara
          </h3>

          <form onSubmit={handleChangePassword} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
                Password Saat Ini *
              </label>
              <input
                type="password"
                value={currentPass}
                onChange={(e) => setCurrentPass(e.target.value)}
                placeholder="Masukkan password lama..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#800020]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
                Password Baru *
              </label>
              <input
                type="password"
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                placeholder="Minimal 6 karakter..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#800020]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
                Konfirmasi Password Baru *
              </label>
              <input
                type="password"
                value={confirmPass}
                onChange={(e) => setConfirmPass(e.target.value)}
                placeholder="Ulangi password baru..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#800020]"
                required
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={passLoading}
                className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-md transition-all active:scale-95 disabled:opacity-50"
              >
                {passLoading ? 'Mengubah Password...' : 'Simpan Password Baru'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
