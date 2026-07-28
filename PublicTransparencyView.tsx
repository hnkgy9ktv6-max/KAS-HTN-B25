import React, { useState } from 'react';
import {
  ShieldCheck,
  Users,
  CheckCircle2,
  XCircle,
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  QrCode,
  Search,
  Calendar,
  Receipt,
  Sparkles,
  Info
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { formatIDR } from '../lib/export';

interface PublicTransparencyViewProps {
  onOpenQris: () => void;
}

export const PublicTransparencyView: React.FC<PublicTransparencyViewProps> = ({ onOpenQris }) => {
  const { students, payments, expenses, settings } = useData();

  const [searchStudent, setSearchStudent] = useState('');
  const [activeTab, setActiveTab] = useState<'payments' | 'expenses'>('payments');

  const currentMonthStr = new Date().toISOString().slice(0, 7); // e.g. "2026-07"
  const currentMonthName = new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });

  // Dashboard Totals
  const totalStudents = students.length;
  const currentMonthPayments = payments.filter((p) => p.month === currentMonthStr);
  const paidStudentIds = new Set(currentMonthPayments.map((p) => p.studentId));
  const paidStudentsCount = paidStudentIds.size;
  const unpaidStudentsCount = Math.max(0, totalStudents - paidStudentsCount);

  const totalIncome = payments.reduce((acc, p) => acc + p.amount, 0);
  const totalExpenses = expenses.reduce((acc, e) => acc + e.amount, 0);
  const currentBalance = totalIncome - totalExpenses;

  // Filter student directory for public
  const filteredStudents = students.filter((st) =>
    st.fullName.toLowerCase().includes(searchStudent.toLowerCase()) ||
    (st.studentId && st.studentId.toLowerCase().includes(searchStudent.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Public Hero Banner */}
      <div className="bg-[#800020] rounded-xl p-5 sm:p-6 text-white shadow-lg relative overflow-hidden border border-[#a00028]">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[#C9A227]/20 text-[#C9A227] text-[10px] font-bold rounded-md border border-[#C9A227]/30 uppercase tracking-wider mb-2">
              <ShieldCheck className="w-3.5 h-3.5 text-[#C9A227]" />
              <span>Transparansi Kas Kelas Publik</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              {settings.className || 'KAS HTN B25'}
            </h2>
            <p className="text-xs text-stone-200 mt-1 max-w-xl leading-relaxed">
              Laporan keuangan kas transparan dan real-time. Bebas diakses seluruh mahasiswa kelas {settings.className} tanpa perlu login.
            </p>
          </div>

          {/* QRIS Button */}
          <div className="shrink-0 w-full md:w-auto">
            <button
              onClick={onOpenQris}
              className="w-full md:w-auto px-4 py-2.5 bg-[#C9A227] hover:bg-amber-400 text-[#800020] text-xs font-black rounded-lg shadow-sm transition-all flex items-center justify-center gap-2 active:scale-95"
            >
              <QrCode className="w-4 h-4 text-[#800020]" />
              <span>Bayar Kas via QRIS Sekarang</span>
            </button>
          </div>
        </div>
      </div>

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Balance Card */}
        <div className="bg-white dark:bg-stone-900 rounded-xl p-4 border border-stone-200 dark:border-stone-800 shadow-2xs">
          <p className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">Total Saldo Kas Saat Ini</p>
          <h3 className="text-2xl font-black text-[#800020] dark:text-[#C9A227] mt-1">{formatIDR(currentBalance)}</h3>
          <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold mt-1 uppercase tracking-wider">Saldo Real-Time</p>
        </div>

        {/* Total Students */}
        <div className="bg-white dark:bg-stone-900 rounded-xl p-4 border border-stone-200 dark:border-stone-800 shadow-2xs">
          <p className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">Total Mahasiswa</p>
          <h3 className="text-2xl font-black text-stone-800 dark:text-white mt-1">{totalStudents}</h3>
          <p className="text-[10px] text-stone-400 font-medium mt-1 uppercase tracking-wider">Mahasiswa Terdaftar</p>
        </div>

        {/* Paid Current Month */}
        <div className="bg-white dark:bg-stone-900 rounded-xl p-4 border border-stone-200 dark:border-stone-800 shadow-2xs">
          <p className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">Lunas ({currentMonthStr})</p>
          <h3 className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">{paidStudentsCount} <span className="text-xs font-normal text-stone-400">/ {totalStudents}</span></h3>
          <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold mt-1 uppercase tracking-wider">
            {totalStudents > 0 ? Math.round((paidStudentsCount / totalStudents) * 100) : 0}% Terkumpul
          </p>
        </div>

        {/* Unpaid Current Month */}
        <div className="bg-white dark:bg-stone-900 rounded-2xl p-5 border border-stone-200/80 dark:border-stone-800 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-stone-500 dark:text-stone-400">Belum Lunas ({currentMonthStr})</p>
            <h3 className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-1">{unpaidStudentsCount} Mahasiswa</h3>
            <p className="text-[11px] font-medium text-rose-500 mt-0.5">Perlu Pembayaran</p>
          </div>
          <div className="p-3 bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 rounded-2xl">
            <XCircle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Tabs: Student Payments Directory vs Expenses Ledger */}
      <div className="bg-white dark:bg-stone-900 rounded-3xl p-6 border border-stone-200/80 dark:border-stone-800 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-3 border-b border-stone-100 dark:border-stone-800">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('payments')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'payments'
                  ? 'bg-[#800020] text-white shadow-md'
                  : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-200'
              }`}
            >
              Status Pembayaran Mahasiswa
            </button>
            <button
              onClick={() => setActiveTab('expenses')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'expenses'
                  ? 'bg-[#800020] text-white shadow-md'
                  : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-200'
              }`}
            >
              Buku Pengeluaran Kas
            </button>
          </div>

          {activeTab === 'payments' && (
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchStudent}
                onChange={(e) => setSearchStudent(e.target.value)}
                placeholder="Cari nama mahasiswa..."
                className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs font-medium focus:outline-none"
              />
            </div>
          )}
        </div>

        {/* Tab Content 1: Student Payment List */}
        {activeTab === 'payments' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 dark:bg-stone-800/80 text-stone-500 dark:text-stone-400 font-bold uppercase tracking-wider border-b border-stone-100 dark:border-stone-800">
                <tr>
                  <th className="py-3 px-4 w-12 text-center">No</th>
                  <th className="py-3 px-4">Nama Mahasiswa</th>
                  <th className="py-3 px-4">NIM</th>
                  <th className="py-3 px-4">Status Bulan Ini ({currentMonthStr})</th>
                  <th className="py-3 px-4">Bulan Terakhir Bayar</th>
                  <th className="py-3 px-4 text-right">Tanggal Bayar Terakhir</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800 font-medium">
                {filteredStudents.map((st, idx) => {
                  const studentPayments = payments
                    .filter((p) => p.studentId === st.id)
                    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

                  const isPaidCurrent = studentPayments.some((p) => p.month === currentMonthStr);
                  const latestPayment = studentPayments[0];

                  return (
                    <tr key={st.id} className="hover:bg-stone-50/80 dark:hover:bg-stone-800/50 transition-colors">
                      <td className="py-3 px-4 text-stone-400 text-center font-mono">{idx + 1}</td>
                      <td className="py-3 px-4 font-bold text-stone-900 dark:text-white">{st.fullName}</td>
                      <td className="py-3 px-4 font-mono text-stone-500">{st.studentId || '-'}</td>
                      <td className="py-3 px-4">
                        {isPaidCurrent ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300">
                            <CheckCircle2 className="w-3 h-3" /> LUNAS
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300">
                            <XCircle className="w-3 h-3" /> BELUM
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-semibold text-stone-700 dark:text-stone-300">
                        {latestPayment ? latestPayment.month : '-'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-stone-500">
                        {latestPayment ? `${latestPayment.date} (${latestPayment.method})` : '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab Content 2: Expense Ledger */}
        {activeTab === 'expenses' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 dark:bg-stone-800/80 text-stone-500 dark:text-stone-400 font-bold uppercase tracking-wider border-b border-stone-100 dark:border-stone-800">
                <tr>
                  <th className="py-3 px-4 w-12 text-center">No</th>
                  <th className="py-3 px-4">No. Transaksi</th>
                  <th className="py-3 px-4">Tanggal</th>
                  <th className="py-3 px-4">Keterangan Pengeluaran</th>
                  <th className="py-3 px-4">Catatan</th>
                  <th className="py-3 px-4 text-right">Jumlah</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800 font-medium">
                {expenses.map((exp, idx) => (
                  <tr key={exp.id} className="hover:bg-stone-50/80 dark:hover:bg-stone-800/50 transition-colors">
                    <td className="py-3 px-4 text-stone-400 text-center font-mono">{idx + 1}</td>
                    <td className="py-3 px-4 font-mono text-stone-500">{exp.transactionNo}</td>
                    <td className="py-3 px-4 font-mono text-stone-600 dark:text-stone-300">{exp.date}</td>
                    <td className="py-3 px-4 font-bold text-stone-900 dark:text-white">{exp.description}</td>
                    <td className="py-3 px-4 text-stone-500">{exp.notes || '-'}</td>
                    <td className="py-3 px-4 text-right font-black text-rose-600 dark:text-rose-400">
                      -{formatIDR(exp.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
