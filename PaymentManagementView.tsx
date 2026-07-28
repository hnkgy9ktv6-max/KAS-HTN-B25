import React, { useState } from 'react';
import {
  CreditCard,
  Plus,
  Trash2,
  QrCode,
  Search,
  Calendar,
  CheckCircle2,
  DollarSign,
  User,
  X
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { Payment } from '../types';
import { formatIDR } from '../lib/export';
import { ConfirmationModal } from '../components/ConfirmationModal';
import { EmptyState } from '../components/EmptyState';

export const PaymentManagementView: React.FC = () => {
  const { students, payments, settings, recordPayment, deletePayment } = useData();
  const { success, error } = useToast();

  const currentMonthStr = new Date().toISOString().slice(0, 7); // "2026-07"
  const todayStr = new Date().toISOString().slice(0, 10); // "2026-07-27"

  // Form State
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [monthInput, setMonthInput] = useState(currentMonthStr);
  const [dateInput, setDateInput] = useState(todayStr);
  const [amountInput, setAmountInput] = useState<number>(settings.monthlyFee || 20000);
  const [methodInput, setMethodInput] = useState<'Cash' | 'QRIS'>('Cash');
  const [notesInput, setNotesInput] = useState('');
  const [loading, setLoading] = useState(false);

  // Filter & Delete state
  const [search, setSearch] = useState('');
  const [filterMonth, setFilterMonth] = useState('all');
  const [deletingPayment, setDeletingPayment] = useState<Payment | null>(null);

  // Submit New Payment Record
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId) {
      error('Silakan pilih mahasiswa!');
      return;
    }

    const studentObj = students.find((s) => s.id === selectedStudentId);
    if (!studentObj) {
      error('Data mahasiswa tidak ditemukan.');
      return;
    }

    setLoading(true);
    try {
      await recordPayment({
        studentId: studentObj.id,
        studentName: studentObj.fullName,
        month: monthInput,
        date: dateInput,
        amount: Number(amountInput),
        method: methodInput,
        notes: notesInput.trim()
      });

      success(`Pembayaran kas ${studentObj.fullName} untuk bulan ${monthInput} berhasil dicatat!`);
      // Reset form
      setSelectedStudentId('');
      setNotesInput('');
    } catch (err: any) {
      error(err.message || 'Gagal mencatat pembayaran.');
    } finally {
      setLoading(false);
    }
  };

  // Delete Payment Confirm
  const handleConfirmDelete = async () => {
    if (!deletingPayment) return;
    try {
      await deletePayment(deletingPayment.id);
      success('Transaksi pembayaran berhasil dihapus.');
    } catch (err) {
      error('Gagal menghapus transaksi.');
    } finally {
      setDeletingPayment(null);
    }
  };

  // Filter payments
  const filteredPayments = payments.filter((p) => {
    const matchSearch =
      p.studentName.toLowerCase().includes(search.toLowerCase()) ||
      p.transactionNo.toLowerCase().includes(search.toLowerCase());
    const matchMonth = filterMonth === 'all' || p.month === filterMonth;
    return matchSearch && matchMonth;
  });

  // Unique list of months in payments
  const uniqueMonths = Array.from(new Set(payments.map((p) => p.month))).sort().reverse();

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="bg-white dark:bg-stone-900 p-4 rounded-xl border border-stone-200 dark:border-stone-800 shadow-2xs flex items-center justify-between">
        <div>
          <h2 className="text-base font-extrabold uppercase tracking-tight text-stone-900 dark:text-white flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-[#800020] dark:text-[#C9A227]" />
            Pencatatan Pembayaran Kas
          </h2>
          <p className="text-[11px] text-stone-400 mt-0.5">
            Catat pembayaran kas bulanan mahasiswa via Cash atau Digital QRIS
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Form Card (Record Payment) */}
        <div className="lg:col-span-5 bg-white dark:bg-stone-900 rounded-xl p-5 border border-stone-200 dark:border-stone-800 shadow-2xs h-fit">
          <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-white mb-3 flex items-center gap-2 border-b border-stone-100 dark:border-stone-800 pb-2">
            <Plus className="w-4 h-4 text-[#800020] dark:text-[#C9A227]" />
            Formulir Bayar Kas Baru
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Student Dropdown */}
            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
                Pilih Mahasiswa *
              </label>
              <select
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#800020]"
                required
              >
                <option value="">-- Pilih Mahasiswa ({students.length}) --</option>
                {students.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.fullName} {st.studentId ? `(${st.studentId})` : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Month & Date */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
                  Bulan Kas *
                </label>
                <input
                  type="month"
                  value={monthInput}
                  onChange={(e) => setMonthInput(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#800020]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
                  Tanggal Bayar *
                </label>
                <input
                  type="date"
                  value={dateInput}
                  onChange={(e) => setDateInput(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#800020]"
                  required
                />
              </div>
            </div>

            {/* Amount & Method */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
                  Jumlah (Rp) *
                </label>
                <input
                  type="number"
                  value={amountInput}
                  onChange={(e) => setAmountInput(Number(e.target.value))}
                  min={1}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#800020]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
                  Metode *
                </label>
                <select
                  value={methodInput}
                  onChange={(e: any) => setMethodInput(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#800020]"
                  required
                >
                  <option value="Cash">Cash / Tunai</option>
                  <option value="QRIS">QRIS / Digital</option>
                </select>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
                Catatan (Opsional)
              </label>
              <input
                type="text"
                value={notesInput}
                onChange={(e) => setNotesInput(e.target.value)}
                placeholder="Misal: Lunas via transfer BCA"
                className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#800020]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#800020] hover:bg-[#600018] text-white text-xs font-bold rounded-xl shadow-md transition-all active:scale-95 disabled:opacity-50 mt-2"
            >
              {loading ? 'Menyimpan Transaksi...' : '+ Simpan Pembayaran'}
            </button>
          </form>
        </div>

        {/* Payment History List */}
        <div className="lg:col-span-7 bg-white dark:bg-stone-900 rounded-xl p-5 border border-stone-200 dark:border-stone-800 shadow-2xs space-y-3">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-stone-100 dark:border-stone-800">
            <div>
              <h3 className="text-sm font-bold text-stone-900 dark:text-white">Daftar Transaksi Kas</h3>
              <p className="text-xs text-stone-400">Total {payments.length} transaksi tercatat</p>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                value={filterMonth}
                onChange={(e) => setFilterMonth(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white text-xs font-semibold focus:outline-none"
              >
                <option value="all">Semua Bulan</option>
                {uniqueMonths.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari transaksi berdasarkan nama mahasiswa atau no. transaksi..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white text-xs focus:outline-none"
            />
          </div>

          {filteredPayments.length === 0 ? (
            <EmptyState
              title="Belum Ada Transaksi"
              description="Belum ada transaksi pembayaran yang cocok dengan filter."
            />
          ) : (
            <div className="divide-y divide-stone-100 dark:divide-stone-800 max-h-[500px] overflow-y-auto pr-1">
              {filteredPayments.map((p) => (
                <div key={p.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2.5 rounded-2xl shrink-0 ${
                        p.method === 'QRIS'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300'
                      }`}
                    >
                      {p.method === 'QRIS' ? <QrCode className="w-4 h-4" /> : <DollarSign className="w-4 h-4" />}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-stone-900 dark:text-white">{p.studentName}</h4>
                      <p className="text-[11px] text-stone-400 font-mono">
                        {p.transactionNo} • Bulan: <span className="font-bold text-stone-700 dark:text-stone-300">{p.month}</span> • {p.date}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 block">
                        +{formatIDR(p.amount)}
                      </span>
                      <span className="text-[10px] font-semibold text-stone-400 uppercase tracking-wider">
                        {p.method}
                      </span>
                    </div>

                    <button
                      onClick={() => setDeletingPayment(p)}
                      className="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors"
                      title="Hapus Pembayaran"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Delete Payment Modal */}
      <ConfirmationModal
        isOpen={!!deletingPayment}
        title="Hapus Transaksi Pembayaran?"
        message={`Apakah Anda yakin ingin menghapus transaksi "${deletingPayment?.transactionNo}" senilai ${
          deletingPayment ? formatIDR(deletingPayment.amount) : ''
        }? Saldo kas akan berkurang otomatis.`}
        confirmText="Hapus Transaksi"
        onConfirm={handleConfirmDelete}
        onClose={() => setDeletingPayment(null)}
      />
    </div>
  );
};
