import React, { useState } from 'react';
import { Settings, Save, QrCode, Image, Building, Sparkles, RefreshCw } from 'lucide-react';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';

export const SettingsView: React.FC = () => {
  const { settings, updateSettings, seedSampleData, students } = useData();
  const { success, error } = useToast();

  const [classNameInput, setClassNameInput] = useState(settings.className || 'KAS HTN B25');
  const [monthlyFeeInput, setMonthlyFeeInput] = useState<number>(settings.monthlyFee || 20000);
  const [treasurerNameInput, setTreasurerNameInput] = useState(settings.treasurerName || 'Bendahara HTN B25');
  const [academicYearInput, setAcademicYearInput] = useState(settings.academicYear || '2025/2026');
  const [qrisUrlInput, setQrisUrlInput] = useState(settings.qrisImage || '');
  const [classLogoInput, setClassLogoInput] = useState(settings.classLogo || '');
  const [schoolLogoInput, setSchoolLogoInput] = useState(settings.schoolLogo || '');

  const [loading, setLoading] = useState(false);
  const [seedLoading, setSeedLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!classNameInput.trim()) {
      error('Nama kelas tidak boleh kosong!');
      return;
    }

    setLoading(true);
    try {
      await updateSettings({
        className: classNameInput.trim(),
        monthlyFee: Number(monthlyFeeInput),
        treasurerName: treasurerNameInput.trim(),
        academicYear: academicYearInput.trim(),
        qrisImage: qrisUrlInput.trim(),
        classLogo: classLogoInput.trim(),
        schoolLogo: schoolLogoInput.trim()
      });
      success('Pengaturan kelas berhasil diperbarui!');
    } catch (err) {
      error('Gagal memperbarui pengaturan.');
    } finally {
      setLoading(false);
    }
  };

  const handleSeedData = async () => {
    setSeedLoading(true);
    try {
      await seedSampleData();
      success('Sampel 40 mahasiswa dan transaksi berhasil dimuat!');
    } catch (err) {
      error('Gagal memuat sampel data.');
    } finally {
      setSeedLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="bg-white dark:bg-stone-900 p-5 rounded-3xl border border-stone-200/80 dark:border-stone-800 shadow-sm flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-stone-900 dark:text-white flex items-center gap-2">
            <Settings className="w-6 h-6 text-[#800020] dark:text-amber-400" />
            Pengaturan Sistem Kelas
          </h2>
          <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
            Konfigurasi parameter kelas, tarif kas, logo, dan QRIS pembayaran
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Settings Form */}
        <div className="lg:col-span-8 bg-white dark:bg-stone-900 rounded-3xl p-6 border border-stone-200/80 dark:border-stone-800 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-5">
            <h3 className="text-sm font-bold text-stone-900 dark:text-white border-b border-stone-100 dark:border-stone-800 pb-3 flex items-center gap-2">
              <Building className="w-4 h-4 text-[#800020]" />
              Informasi Umum Kelas
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
                  Nama Kelas / Organisasi *
                </label>
                <input
                  type="text"
                  value={classNameInput}
                  onChange={(e) => setClassNameInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#800020]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
                  Iuran Kas Bulanan (Rp) *
                </label>
                <input
                  type="number"
                  value={monthlyFeeInput}
                  onChange={(e) => setMonthlyFeeInput(Number(e.target.value))}
                  min={0}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#800020]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
                  Nama Jabatan Bendahara
                </label>
                <input
                  type="text"
                  value={treasurerNameInput}
                  onChange={(e) => setTreasurerNameInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#800020]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
                  Tahun Akademik / Angkatan
                </label>
                <input
                  type="text"
                  value={academicYearInput}
                  onChange={(e) => setAcademicYearInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#800020]"
                />
              </div>
            </div>

            <h3 className="text-sm font-bold text-stone-900 dark:text-white border-b border-stone-100 dark:border-stone-800 pb-3 pt-3 flex items-center gap-2">
              <QrCode className="w-4 h-4 text-[#800020]" />
              Logo & QRIS Gambar
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
                  URL / Image QRIS Pembayaran
                </label>
                <input
                  type="text"
                  value={qrisUrlInput}
                  onChange={(e) => setQrisUrlInput(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#800020]"
                />
                <p className="text-[11px] text-stone-400 mt-1">
                  URL gambar QRIS akan ditampilkan pada halaman transparansi agar mahasiswa dapat scan bayar.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
                    URL Logo Kelas
                  </label>
                  <input
                    type="text"
                    value={classLogoInput}
                    onChange={(e) => setClassLogoInput(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#800020]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
                    URL Logo Universitas / Kampus
                  </label>
                  <input
                    type="text"
                    value={schoolLogoInput}
                    onChange={(e) => setSchoolLogoInput(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#800020]"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-stone-100 dark:border-stone-800 flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 bg-[#800020] hover:bg-[#600018] text-white text-xs font-bold rounded-xl shadow-md transition-all active:scale-95 disabled:opacity-50 flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                <span>{loading ? 'Menyimpan...' : 'Simpan Pengaturan'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Database Management & Tools */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white dark:bg-stone-900 rounded-3xl p-6 border border-stone-200/80 dark:border-stone-800 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-stone-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              Sampel Data Generator
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Isi otomatis database dengan daftar 40 mahasiswa kelas HTN B25 beserta riwayat transaksi sampel untuk kemudahan pengujian.
            </p>

            <button
              onClick={handleSeedData}
              disabled={seedLoading}
              className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${seedLoading ? 'animate-spin' : ''}`} />
              <span>{seedLoading ? 'Memuat Sampel...' : 'Muat 40 Sampel Mahasiswa'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
