import React, { useState } from 'react';
import { Receipt, Plus, Trash2, Search, Calendar, DollarSign, ArrowUpRight } from 'lucide-react';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { Expense } from '../types';
import { formatIDR } from '../lib/export';
import { ConfirmationModal } from '../components/ConfirmationModal';
import { EmptyState } from '../components/EmptyState';

export const ExpenseManagementView: React.FC = () => {
  const { expenses, recordExpense, deleteExpense } = useData();
  const { success, error } = useToast();

  const todayStr = new Date().toISOString().slice(0, 10);

  // Form state
  const [dateInput, setDateInput] = useState(todayStr);
  const [descInput, setDescInput] = useState('');
  const [amountInput, setAmountInput] = useState<number | ''>('');
  const [notesInput, setNotesInput] = useState('');
  const [loading, setLoading] = useState(false);

  // Search & Delete
  const [search, setSearch] = useState('');
  const [deletingExpense, setDeletingExpense] = useState<Expense | null>(null);

  // Submit Expense
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!descInput.trim()) {
      error('Keterangan pengeluaran wajib diisi!');
      return;
    }
    if (!amountInput || Number(amountInput) <= 0) {
      error('Jumlah pengeluaran harus lebih dari Rp 0!');
      return;
    }

    setLoading(true);
    try {
      await recordExpense({
        date: dateInput,
        description: descInput.trim(),
        amount: Number(amountInput),
        notes: notesInput.trim()
      });

      success('Pengeluaran kas berhasil dicatat!');
      setDescInput('');
      setAmountInput('');
      setNotesInput('');
    } catch (err: any) {
      error(err.message || 'Gagal mencatat pengeluaran.');
    } finally {
      setLoading(false);
    }
  };

  // Confirm Delete
  const handleConfirmDelete = async () => {
    if (!deletingExpense) return;
    try {
      await deleteExpense(deletingExpense.id);
      success('Catatan pengeluaran berhasil dihapus.');
    } catch (err) {
      error('Gagal menghapus pengeluaran.');
    } finally {
      setDeletingExpense(null);
    }
  };

  const filteredExpenses = expenses.filter((e) =>
    e.description.toLowerCase().includes(search.toLowerCase()) ||
    e.transactionNo.toLowerCase().includes(search.toLowerCase())
  );

  const totalExpenseSum = expenses.reduce((acc, e) => acc + e.amount, 0);

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="bg-white dark:bg-stone-900 p-4 rounded-xl border border-stone-200 dark:border-stone-800 shadow-2xs flex items-center justify-between">
        <div>
          <h2 className="text-base font-extrabold uppercase tracking-tight text-stone-900 dark:text-white flex items-center gap-2">
            <Receipt className="w-5 h-5 text-rose-600 dark:text-rose-400" />
            Pengeluaran Kas Kelas
          </h2>
          <p className="text-[11px] text-stone-400 mt-0.5">
            Catat penggunaan dana kas kelas untuk transparansi publik
          </p>
        </div>

        <div className="text-right">
          <span className="text-[9px] uppercase tracking-widest text-stone-400 font-bold block">
            Total Pengeluaran
          </span>
          <span className="text-base font-black text-rose-600 dark:text-rose-400">
            {formatIDR(totalExpenseSum)}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Record Expense Form */}
        <div className="lg:col-span-5 bg-white dark:bg-stone-900 rounded-xl p-5 border border-stone-200 dark:border-stone-800 shadow-2xs h-fit">
          <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-white mb-3 flex items-center gap-2 border-b border-stone-100 dark:border-stone-800 pb-2">
            <Plus className="w-4 h-4 text-rose-600" />
            Tambah Catatan Pengeluaran
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
                Tanggal Pengeluaran *
              </label>
              <input
                type="date"
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#800020]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
                Keterangan Pengeluaran *
              </label>
              <input
                type="text"
                value={descInput}
                onChange={(e) => setDescInput(e.target.value)}
                placeholder="Contoh: Pembelian spidol & penghapus papan tulis"
                className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#800020]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
                Jumlah Pengeluaran (Rp) *
              </label>
              <input
                type="number"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value ? Number(e.target.value) : '')}
                placeholder="Contoh: 35000"
                min={1}
                className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#800020]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
                Catatan / Bukti Nota (Opsional)
              </label>
              <input
                type="text"
                value={notesInput}
                onChange={(e) => setNotesInput(e.target.value)}
                placeholder="Misal: Nota Toko ATK Bersama"
                className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#800020]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-md transition-all active:scale-95 disabled:opacity-50 mt-2"
            >
              {loading ? 'Menyimpan...' : '- Simpan Pengeluaran'}
            </button>
          </form>
        </div>

        {/* Expenses List */}
        <div className="lg:col-span-7 bg-white dark:bg-stone-900 rounded-xl p-5 border border-stone-200 dark:border-stone-800 shadow-2xs space-y-3">
          <div className="flex items-center justify-between pb-3 border-b border-stone-100 dark:border-stone-800">
            <div>
              <h3 className="text-sm font-bold text-stone-900 dark:text-white">Riwayat Pengeluaran Kas</h3>
              <p className="text-xs text-stone-400">Total {expenses.length} pengeluaran recorded</p>
            </div>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari keterangan pengeluaran..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white text-xs focus:outline-none"
            />
          </div>

          {filteredExpenses.length === 0 ? (
            <EmptyState
              title="Belum Ada Pengeluaran"
              description="Belum ada pengeluaran kas yang dicatat."
            />
          ) : (
            <div className="divide-y divide-stone-100 dark:divide-stone-800 max-h-[500px] overflow-y-auto pr-1">
              {filteredExpenses.map((exp) => (
                <div key={exp.id} className="py-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-2xl bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300 shrink-0">
                      <ArrowUpRight className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-stone-900 dark:text-white">{exp.description}</h4>
                      <p className="text-[11px] text-stone-400 font-mono">
                        {exp.transactionNo} • {exp.date} {exp.notes ? `• ${exp.notes}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-black text-rose-600 dark:text-rose-400 block">
                      -{formatIDR(exp.amount)}
                    </span>
                    <button
                      onClick={() => setDeletingExpense(exp)}
                      className="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors"
                      title="Hapus Pengeluaran"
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

      {/* Delete Confirmation */}
      <ConfirmationModal
        isOpen={!!deletingExpense}
        title="Hapus Pengeluaran?"
        message={`Apakah Anda yakin ingin menghapus catatan pengeluaran "${deletingExpense?.description}" senilai ${
          deletingExpense ? formatIDR(deletingExpense.amount) : ''
        }? Saldo kas akan bertambah kembali.`}
        confirmText="Hapus Pengeluaran"
        onConfirm={handleConfirmDelete}
        onClose={() => setDeletingExpense(null)}
      />
    </div>
  );
};
