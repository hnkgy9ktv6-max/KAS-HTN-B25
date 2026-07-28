import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, User, Eye, EyeOff, ShieldAlert, ArrowRight, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

interface LoginViewProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ isOpen, onClose }) => {
  const { login } = useAuth();
  const { success, error } = useToast();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      error('Mohon isi username dan password!');
      return;
    }

    setLoading(true);
    try {
      const res = await login(username, password);
      if (res.success) {
        success(res.message);
        onClose();
      } else {
        error(res.message);
      }
    } catch (err) {
      error('Terjadi kesalahan saat mencoba masuk.');
    } finally {
      setLoading(false);
    }
  };

  const handleFillDefault = () => {
    setUsername('treasurer');
    setPassword('password123');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-md bg-white dark:bg-stone-900 rounded-3xl shadow-2xl border border-stone-200 dark:border-stone-800 p-8 overflow-hidden relative"
          >
            {/* Header branding */}
            <div className="text-center mb-6">
              <div className="w-14 h-14 rounded-2xl bg-[#800020] text-white flex items-center justify-center mx-auto mb-3 shadow-lg shadow-[#800020]/30 font-black text-2xl">
                K
              </div>
              <h2 className="text-2xl font-black text-stone-900 dark:text-white">Login Bendahara</h2>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                KAS HTN B25 - System Management
              </p>
            </div>

            {/* Quick Demo Credential Button */}
            <button
              type="button"
              onClick={handleFillDefault}
              className="w-full mb-5 py-2 px-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-xl text-xs text-amber-800 dark:text-amber-300 font-semibold flex items-center justify-between hover:bg-amber-100 transition-colors"
            >
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-600" />
                <span>Gunakan Akses Default (treasurer)</span>
              </div>
              <span className="text-[10px] uppercase tracking-wider font-mono bg-amber-200/60 dark:bg-amber-900 px-1.5 py-0.5 rounded">
                Auto
              </span>
            </button>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1.5">
                  Username
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Masukkan username..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#800020]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan password..."
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#800020]"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3.5 top-3.5 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-[#800020] hover:bg-[#600018] text-white text-sm font-bold rounded-xl shadow-lg shadow-[#800020]/25 transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
                >
                  <span>{loading ? 'Memverifikasi...' : 'Masuk ke Dashboard'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>

            <div className="mt-6 text-center">
              <button
                onClick={onClose}
                className="text-xs font-semibold text-stone-400 hover:text-stone-600 dark:hover:text-stone-300 transition-colors"
              >
                Kembali ke Mode Publik
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
