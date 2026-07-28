import React, { useState } from 'react';
import {
  Users,
  Search,
  Plus,
  Edit2,
  Trash2,
  UserCheck,
  UserX,
  History,
  X,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ArrowUpDown
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { Student } from '../types';
import { formatIDR } from '../lib/export';
import { ConfirmationModal } from '../components/ConfirmationModal';
import { EmptyState } from '../components/EmptyState';

export const StudentManagementView: React.FC = () => {
  const { students, payments, settings, addStudent, updateStudent, deleteStudent, seedSampleData } = useData();
  const { success, error } = useToast();

  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'id' | 'status'>('name');
  const [filterStatus, setFilterStatus] = useState<'all' | 'paid' | 'unpaid'>('all');

  // Modals state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [deletingStudent, setDeletingStudent] = useState<Student | null>(null);
  const [detailStudent, setDetailStudent] = useState<Student | null>(null);

  // Form inputs
  const [fullNameInput, setFullNameInput] = useState('');
  const [studentIdInput, setStudentIdInput] = useState('');
  const [notesInput, setNotesInput] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  const currentMonthStr = new Date().toISOString().slice(0, 7); // e.g. "2026-07"

  // Open Add Modal
  const handleOpenAdd = () => {
    setFullNameInput('');
    setStudentIdInput('');
    setNotesInput('');
    setIsAddOpen(true);
  };

  // Save New Student
  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullNameInput.trim()) {
      error('Nama mahasiswa wajib diisi!');
      return;
    }

    setFormLoading(true);
    try {
      if (editingStudent) {
        await updateStudent(editingStudent.id, {
          fullName: fullNameInput.trim(),
          studentId: studentIdInput.trim(),
          notes: notesInput.trim()
        });
        success('Data mahasiswa berhasil diperbarui!');
        setEditingStudent(null);
      } else {
        await addStudent({
          fullName: fullNameInput.trim(),
          studentId: studentIdInput.trim(),
          class: settings.className || 'HTN B25',
          notes: notesInput.trim()
        });
        success('Mahasiswa baru berhasil ditambahkan!');
        setIsAddOpen(false);
      }
    } catch (err: any) {
      error(err.message || 'Gagal menyimpan data mahasiswa.');
    } finally {
      setFormLoading(false);
    }
  };

  // Open Edit Modal
  const handleOpenEdit = (st: Student) => {
    setEditingStudent(st);
    setFullNameInput(st.fullName);
    setStudentIdInput(st.studentId || '');
    setNotesInput(st.notes || '');
  };

  // Delete Confirm
  const handleConfirmDelete = async () => {
    if (!deletingStudent) return;
    try {
      await deleteStudent(deletingStudent.id);
      success(`Mahasiswa ${deletingStudent.fullName} berhasil dihapus.`);
    } catch (err) {
      error('Gagal menghapus data.');
    } finally {
      setDeletingStudent(null);
    }
  };

  // Filter & Search Logic
  const filteredStudents = students
    .filter((st) => {
      const matchSearch =
        st.fullName.toLowerCase().includes(search.toLowerCase()) ||
        (st.studentId && st.studentId.toLowerCase().includes(search.toLowerCase()));

      const hasPaidCurrentMonth = payments.some(
        (p) => p.studentId === st.id && p.month === currentMonthStr
      );

      if (filterStatus === 'paid') return matchSearch && hasPaidCurrentMonth;
      if (filterStatus === 'unpaid') return matchSearch && !hasPaidCurrentMonth;
      return matchSearch;
    })
    .sort((a, b) => {
      if (sortBy === 'name') return a.fullName.localeCompare(b.fullName);
      if (sortBy === 'id') return (a.studentId || '').localeCompare(b.studentId || '');
      // By status (paid first)
      const aPaid = payments.some((p) => p.studentId === a.id && p.month === currentMonthStr);
      const bPaid = payments.some((p) => p.studentId === b.id && p.month === currentMonthStr);
      return bPaid === aPaid ? 0 : bPaid ? 1 : -1;
    });

  // Calculate Student History
  const getStudentHistory = (stId: string) => {
    return payments.filter((p) => p.studentId === stId).sort((a, b) => b.date.localeCompare(a.date));
  };

  return (
    <div className="space-y-6">
      {/* Top Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-stone-900 p-4 rounded-xl border border-stone-200 dark:border-stone-800 shadow-2xs">
        <div>
          <h2 className="text-base font-extrabold uppercase tracking-tight text-stone-900 dark:text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-[#800020] dark:text-[#C9A227]" />
            Manajemen Data Mahasiswa
          </h2>
          <p className="text-[11px] text-stone-400 mt-0.5">
            Total {students.length} mahasiswa terdaftar di kelas {settings.className}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {students.length === 0 && (
            <button
              onClick={seedSampleData}
              className="px-3 py-1.5 bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 text-xs font-bold rounded-lg border border-amber-200 dark:border-amber-800 hover:bg-amber-100 transition-colors flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>+ Sampel 40 Mahasiswa</span>
            </button>
          )}

          <button
            onClick={handleOpenAdd}
            className="px-3.5 py-2 bg-[#800020] hover:bg-[#600018] text-white text-xs font-bold rounded-lg shadow-2xs hover:shadow transition-all flex items-center gap-1.5 active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Mahasiswa</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        {/* Instant Search Input */}
        <div className="sm:col-span-6 relative">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama mahasiswa atau NIM..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 text-stone-900 dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#800020]"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3.5 top-3 text-stone-400 hover:text-stone-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filter Status */}
        <div className="sm:col-span-3">
          <select
            value={filterStatus}
            onChange={(e: any) => setFilterStatus(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 text-stone-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#800020]"
          >
            <option value="all">Semua Status (Bulan Ini)</option>
            <option value="paid">Lunas ({currentMonthStr})</option>
            <option value="unpaid">Belum Bayar ({currentMonthStr})</option>
          </select>
        </div>

        {/* Sort By */}
        <div className="sm:col-span-3">
          <select
            value={sortBy}
            onChange={(e: any) => setSortBy(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 text-stone-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#800020]"
          >
            <option value="name">Urutkan: Nama (A-Z)</option>
            <option value="id">Urutkan: NIM / ID</option>
            <option value="status">Urutkan: Status Pembayaran</option>
          </select>
        </div>
      </div>

      {/* Student List Table */}
      {filteredStudents.length === 0 ? (
        <EmptyState
          title="Tidak Ada Mahasiswa Ditemukan"
          description={
            search
              ? `Tidak ditemukan mahasiswa dengan kata kunci "${search}".`
              : 'Belum ada data mahasiswa terdaftar di sistem.'
          }
          actionText={!search ? 'Tambah Mahasiswa' : undefined}
          onAction={!search ? handleOpenAdd : undefined}
        />
      ) : (
        <div className="bg-white dark:bg-stone-900 rounded-xl border border-stone-200 dark:border-stone-800 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 dark:bg-stone-800/80 text-stone-500 dark:text-stone-400 font-bold uppercase tracking-wider border-b border-stone-100 dark:border-stone-800">
                <tr>
                  <th className="py-3.5 px-4 w-12 text-center">No</th>
                  <th className="py-3.5 px-4">Nama Mahasiswa</th>
                  <th className="py-3.5 px-4">NIM / Student ID</th>
                  <th className="py-3.5 px-4">Kelas</th>
                  <th className="py-3.5 px-4">Status ({currentMonthStr})</th>
                  <th className="py-3.5 px-4 text-center">Riwayat</th>
                  <th className="py-3.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800 font-medium">
                {filteredStudents.map((st, idx) => {
                  const isPaidCurrent = payments.some(
                    (p) => p.studentId === st.id && p.month === currentMonthStr
                  );

                  return (
                    <tr
                      key={st.id}
                      className="hover:bg-stone-50/80 dark:hover:bg-stone-800/50 transition-colors group"
                    >
                      <td className="py-3 px-4 text-stone-400 text-center font-mono">{idx + 1}</td>
                      <td className="py-3 px-4 font-bold text-stone-900 dark:text-white">
                        {st.fullName}
                      </td>
                      <td className="py-3 px-4 font-mono text-stone-500 dark:text-stone-400">
                        {st.studentId || '-'}
                      </td>
                      <td className="py-3 px-4 text-stone-600 dark:text-stone-300">{st.class}</td>
                      <td className="py-3 px-4">
                        {isPaidCurrent ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300">
                            <CheckCircle2 className="w-3.5 h-3.5" /> LUNAS
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300">
                            <AlertCircle className="w-3.5 h-3.5" /> BELUM
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={() => setDetailStudent(st)}
                          className="p-1.5 rounded-lg text-amber-700 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/60 dark:text-amber-300 transition-colors inline-flex items-center gap-1 text-[11px] font-bold"
                        >
                          <History className="w-3.5 h-3.5" />
                          <span>Riwayat</span>
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleOpenEdit(st)}
                            className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                            title="Edit Data"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeletingStudent(st)}
                            className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
                            title="Hapus Mahasiswa"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Student Modal */}
      {(isAddOpen || editingStudent) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white dark:bg-stone-900 rounded-3xl shadow-2xl border border-stone-200 dark:border-stone-800 p-6 overflow-hidden">
            <div className="flex items-center justify-between pb-4 border-b border-stone-100 dark:border-stone-800">
              <h3 className="text-lg font-bold text-stone-900 dark:text-white">
                {editingStudent ? 'Edit Data Mahasiswa' : 'Tambah Mahasiswa Baru'}
              </h3>
              <button
                onClick={() => {
                  setIsAddOpen(false);
                  setEditingStudent(null);
                }}
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-600 dark:hover:text-stone-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveStudent} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
                  Nama Lengkap Mahasiswa *
                </label>
                <input
                  type="text"
                  value={fullNameInput}
                  onChange={(e) => setFullNameInput(e.target.value)}
                  placeholder="Contoh: Ahmad Rizky Pratama"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#800020]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
                  NIM / Student ID (Opsional)
                </label>
                <input
                  type="text"
                  value={studentIdInput}
                  onChange={(e) => setStudentIdInput(e.target.value)}
                  placeholder="Contoh: 230101001"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#800020]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
                  Catatan Tambahan (Opsional)
                </label>
                <input
                  type="text"
                  value={notesInput}
                  onChange={(e) => setNotesInput(e.target.value)}
                  placeholder="Catatan khusus mahasiswa..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#800020]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-stone-100 dark:border-stone-800">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddOpen(false);
                    setEditingStudent(null);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="px-5 py-2 bg-[#800020] hover:bg-[#600018] text-white text-xs font-bold rounded-xl shadow-md transition-all active:scale-95 disabled:opacity-50"
                >
                  {formLoading ? 'Menyimpan...' : 'Simpan Data'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Student Payment History Detail Drawer / Modal */}
      {detailStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white dark:bg-stone-900 rounded-3xl shadow-2xl border border-stone-200 dark:border-stone-800 p-6 overflow-hidden">
            <div className="flex items-center justify-between pb-4 border-b border-stone-100 dark:border-stone-800">
              <div>
                <h3 className="text-lg font-extrabold text-stone-900 dark:text-white">
                  {detailStudent.fullName}
                </h3>
                <p className="text-xs text-stone-500 font-mono">
                  NIM: {detailStudent.studentId || '-'} • Kelas: {detailStudent.class}
                </p>
              </div>
              <button
                onClick={() => setDetailStudent(null)}
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-600 dark:hover:text-stone-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 max-h-96 overflow-y-auto space-y-3">
              <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider">
                Riwayat Transaksi Pembayaran Kas
              </h4>

              {getStudentHistory(detailStudent.id).length === 0 ? (
                <div className="p-6 text-center text-stone-400 text-xs bg-stone-50 dark:bg-stone-800/50 rounded-2xl">
                  Mahasiswa belum pernah membayar kas.
                </div>
              ) : (
                <div className="space-y-2">
                  {getStudentHistory(detailStudent.id).map((p) => (
                    <div
                      key={p.id}
                      className="p-3.5 bg-stone-50 dark:bg-stone-800/60 rounded-2xl border border-stone-200/50 dark:border-stone-700/50 flex items-center justify-between"
                    >
                      <div>
                        <span className="text-xs font-bold text-stone-900 dark:text-white block">
                          Bulan: {p.month}
                        </span>
                        <span className="text-[11px] text-stone-400 font-mono">
                          {p.transactionNo} • {p.date} • {p.method}
                        </span>
                      </div>
                      <span className="text-xs font-black text-emerald-600 dark:text-emerald-400">
                        {formatIDR(p.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-stone-100 dark:border-stone-800 text-right">
              <button
                onClick={() => setDetailStudent(null)}
                className="px-5 py-2 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 text-stone-800 dark:text-stone-200 text-xs font-bold rounded-xl"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={!!deletingStudent}
        title="Hapus Data Mahasiswa?"
        message={`Apakah Anda yakin ingin menghapus "${deletingStudent?.fullName}"? Tindakan ini tidak dapat dibatalkan.`}
        confirmText="Hapus Mahasiswa"
        onConfirm={handleConfirmDelete}
        onClose={() => setDeletingStudent(null)}
      />
    </div>
  );
};
