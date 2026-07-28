import React from 'react';
import {
  Users,
  CheckCircle2,
  XCircle,
  TrendingUp,
  TrendingDown,
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  Calendar,
  CreditCard,
  QrCode,
  Sparkles,
  BarChart3
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { formatIDR } from '../lib/export';
import { CardSkeleton } from '../components/LoadingSkeleton';

export const DashboardView: React.FC = () => {
  const { students, payments, expenses, settings, loading, seedSampleData } = useData();

  const currentMonthStr = new Date().toISOString().slice(0, 7); // e.g. "2026-07"
  const currentMonthName = new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });

  // Calculations
  const totalStudents = students.length;

  // Payments in current month
  const currentMonthPayments = payments.filter((p) => p.month === currentMonthStr);
  const paidStudentIdsThisMonth = new Set(currentMonthPayments.map((p) => p.studentId));
  const studentsPaidThisMonth = paidStudentIdsThisMonth.size;
  const studentsUnpaidThisMonth = Math.max(0, totalStudents - studentsPaidThisMonth);
  const paymentProgressPercent = totalStudents > 0 ? Math.round((studentsPaidThisMonth / totalStudents) * 100) : 0;

  // Total Income & Expenses
  const totalIncome = payments.reduce((acc, p) => acc + p.amount, 0);
  const totalExpenses = expenses.reduce((acc, e) => acc + e.amount, 0);
  const currentBalance = totalIncome - totalExpenses;

  // Recent 10 Activities (Merged Payments + Expenses)
  const mergedActivities = [
    ...payments.map((p) => ({
      id: p.id,
      txNo: p.transactionNo,
      type: 'income' as const,
      title: `Pembayaran Kas: ${p.studentName}`,
      subtitle: `Bulan: ${p.month} • ${p.method}`,
      amount: p.amount,
      date: p.date,
      createdAt: p.createdAt
    })),
    ...expenses.map((e) => ({
      id: e.id,
      txNo: e.transactionNo,
      type: 'expense' as const,
      title: e.description,
      subtitle: e.notes || 'Pengeluaran Kelas',
      amount: e.amount,
      date: e.date,
      createdAt: e.createdAt
    }))
  ]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 10);

  // Cash vs QRIS distribution
  const cashPayments = payments.filter((p) => p.method === 'Cash');
  const qrisPayments = payments.filter((p) => p.method === 'QRIS');
  const cashTotal = cashPayments.reduce((acc, p) => acc + p.amount, 0);
  const qrisTotal = qrisPayments.reduce((acc, p) => acc + p.amount, 0);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-6">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Banner if no data */}
      {totalStudents === 0 && (
        <div className="p-5 bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent rounded-2xl border border-amber-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Sparkles className="w-6 h-6 text-amber-600 dark:text-amber-400 shrink-0" />
            <div>
              <h3 className="text-sm font-bold text-stone-900 dark:text-white">Database Belum Terisi Data Mahasiswa</h3>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Gunakan sampel data otomatis 40 mahasiswa KAS HTN B25 untuk melihat langsung semua fitur dashboard.
              </p>
            </div>
          </div>
          <button
            onClick={seedSampleData}
            className="px-4 py-2 bg-[#800020] hover:bg-[#600018] text-white text-xs font-bold rounded-xl shadow-md transition-all whitespace-nowrap"
          >
            + Muat Sampel 40 Mahasiswa
          </button>
        </div>
      )}

      {/* Hero Financial Balance Card */}
      <div className="bg-[#800020] rounded-2xl p-5 sm:p-6 text-white shadow-lg relative overflow-hidden border border-[#a00028]">
        {/* Background Decorative Accent */}
        <div className="absolute top-0 right-0 p-4 opacity-10 text-[#C9A227]">
          <Wallet className="w-24 h-24" />
        </div>

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 bg-[#C9A227]/20 text-[#C9A227] text-[10px] font-bold rounded-md border border-[#C9A227]/30 uppercase tracking-wider">
                {settings.className} • TA {settings.academicYear}
              </span>
              <span className="text-[11px] text-white/70 font-semibold flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {currentMonthName}
              </span>
            </div>
            <p className="text-[10px] uppercase font-bold text-white/70 tracking-widest">Total Balance Kas</p>
            <h2 className="text-3xl font-black text-[#C9A227] mt-0.5 tracking-tight">
              {formatIDR(currentBalance)}
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-4 w-full md:w-auto bg-black/20 p-3.5 rounded-xl border border-white/10">
            <div>
              <div className="flex items-center gap-1 text-[10px] text-emerald-300 font-bold uppercase tracking-wider">
                <ArrowDownLeft className="w-3.5 h-3.5" />
                <span>Pemasukan</span>
              </div>
              <p className="text-base font-extrabold text-white mt-0.5">{formatIDR(totalIncome)}</p>
            </div>
            <div className="border-l border-white/10 pl-4">
              <div className="flex items-center gap-1 text-[10px] text-rose-300 font-bold uppercase tracking-wider">
                <ArrowUpRight className="w-3.5 h-3.5" />
                <span>Pengeluaran</span>
              </div>
              <p className="text-base font-extrabold text-white mt-0.5">{formatIDR(totalExpenses)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* 4 High Density Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Students */}
        <div className="bg-white dark:bg-stone-900 rounded-xl p-4 border border-stone-200 dark:border-stone-800 shadow-2xs relative overflow-hidden">
          <p className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">Total Mahasiswa</p>
          <p className="text-2xl font-black text-stone-800 dark:text-white mt-1">
            {totalStudents} <span className="text-xs text-stone-400 font-normal">Siswa</span>
          </p>
          <p className="text-[10px] text-stone-400 font-medium mt-1 uppercase tracking-wider">Kelas {settings.className}</p>
        </div>

        {/* Paid This Month */}
        <div className="bg-white dark:bg-stone-900 rounded-xl p-4 border border-stone-200 dark:border-stone-800 shadow-2xs">
          <p className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">Lunas ({currentMonthStr})</p>
          <p className="text-2xl font-black text-stone-800 dark:text-white mt-1">
            {studentsPaidThisMonth} <span className="text-xs text-stone-400 font-normal">/ {totalStudents}</span>
          </p>
          <div className="w-full bg-stone-100 dark:bg-stone-800 h-1.5 rounded-full mt-2 overflow-hidden">
            <div className="bg-[#C9A227] h-full transition-all duration-500" style={{ width: `${paymentProgressPercent}%` }} />
          </div>
        </div>

        {/* Unpaid This Month */}
        <div className="bg-white dark:bg-stone-900 rounded-xl p-4 border border-stone-200 dark:border-stone-800 shadow-2xs">
          <p className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">Belum Lunas ({currentMonthStr})</p>
          <p className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-1">{studentsUnpaidThisMonth}</p>
          <p className="text-[10px] text-rose-500 font-bold mt-1 uppercase tracking-wider">Perlu Penagihan Kas</p>
        </div>

        {/* Monthly Cash Fee standard */}
        <div className="bg-white dark:bg-stone-900 rounded-xl p-4 border border-stone-200 dark:border-stone-800 shadow-2xs">
          <p className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">Tarif Kas Bulanan</p>
          <p className="text-2xl font-black text-[#800020] dark:text-[#C9A227] mt-1">
            {formatIDR(settings.monthlyFee || 20000)}
          </p>
          <p className="text-[10px] text-stone-400 font-medium mt-1 uppercase tracking-wider">Standard Fee / Bulan</p>
        </div>
      </div>

      {/* Middle Section: Progress & Payment Method Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Progress Bar & Class Status */}
        <div className="lg:col-span-2 bg-white dark:bg-stone-900 rounded-xl p-5 border border-stone-200 dark:border-stone-800 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-white flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#800020] dark:text-[#C9A227]" />
                Progres Kas Bulan Ini ({currentMonthStr})
              </h3>
              <p className="text-[11px] text-stone-400 mt-0.5">
                Target pemasukan: {formatIDR(totalStudents * (settings.monthlyFee || 20000))}
              </p>
            </div>
            <span className="text-xl font-black text-[#800020] dark:text-[#C9A227]">{paymentProgressPercent}%</span>
          </div>

          {/* Gold Progress Bar */}
          <div className="w-full bg-stone-100 dark:bg-stone-800 h-3 rounded-full overflow-hidden p-0.5 border border-stone-200/50 dark:border-stone-700">
            <div
              className="bg-[#C9A227] h-full rounded-full transition-all duration-700"
              style={{ width: `${paymentProgressPercent}%` }}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 text-center">
            <div className="p-2.5 bg-stone-50 dark:bg-stone-800/50 rounded-lg border border-stone-100 dark:border-stone-800">
              <span className="text-[10px] text-stone-400 uppercase font-bold block">Terkumpul</span>
              <span className="text-xs font-black text-emerald-600 dark:text-emerald-400">
                {formatIDR(studentsPaidThisMonth * (settings.monthlyFee || 20000))}
              </span>
            </div>
            <div className="p-2.5 bg-stone-50 dark:bg-stone-800/50 rounded-lg border border-stone-100 dark:border-stone-800">
              <span className="text-[10px] text-stone-400 uppercase font-bold block">Belum Terkumpul</span>
              <span className="text-xs font-black text-rose-600 dark:text-rose-400">
                {formatIDR(studentsUnpaidThisMonth * (settings.monthlyFee || 20000))}
              </span>
            </div>
            <div className="p-2.5 bg-stone-50 dark:bg-stone-800/50 rounded-lg border border-stone-100 dark:border-stone-800 col-span-2 sm:col-span-1">
              <span className="text-[10px] text-stone-400 uppercase font-bold block">Status Kelas</span>
              <span className="text-xs font-extrabold text-stone-800 dark:text-stone-200">
                {paymentProgressPercent >= 90 ? 'LENGKAP 👍' : paymentProgressPercent >= 50 ? 'SEDANG ⏳' : 'KURANG ⚠️'}
              </span>
            </div>
          </div>
        </div>

        {/* Payment Method Distribution */}
        <div className="bg-white dark:bg-stone-900 rounded-xl p-5 border border-stone-200 dark:border-stone-800 shadow-2xs flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-white mb-1">Metode Pembayaran</h3>
            <p className="text-[11px] text-stone-400 mb-3">Distribusi Tunai vs Digital QRIS</p>

            <div className="space-y-3">
              <div className="p-3 bg-stone-50 dark:bg-stone-800/60 rounded-lg border border-stone-200/60 dark:border-stone-700/60 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-400 rounded-md">
                    <QrCode className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-stone-900 dark:text-white">QRIS (Digital)</h4>
                    <p className="text-[10px] text-stone-400">{qrisPayments.length} Transaksi</p>
                  </div>
                </div>
                <span className="text-xs font-black text-stone-900 dark:text-white">{formatIDR(qrisTotal)}</span>
              </div>

              <div className="p-3 bg-stone-50 dark:bg-stone-800/60 rounded-lg border border-stone-200/60 dark:border-stone-700/60 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-amber-100 text-amber-700 dark:bg-amber-950/80 dark:text-amber-400 rounded-md">
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-stone-900 dark:text-white">Cash / Tunai</h4>
                    <p className="text-[10px] text-stone-400">{cashPayments.length} Transaksi</p>
                  </div>
                </div>
                <span className="text-xs font-black text-stone-900 dark:text-white">{formatIDR(cashTotal)}</span>
              </div>
            </div>
          </div>

          <div className="mt-3 pt-2 border-t border-stone-100 dark:border-stone-800 text-[10px] text-stone-400 text-center uppercase tracking-wider font-semibold">
            Sinkronisasi Firestore Active
          </div>
        </div>
      </div>

      {/* Bottom Section: Recent 10 Activities */}
      <div className="bg-white dark:bg-stone-900 rounded-xl p-5 border border-stone-200 dark:border-stone-800 shadow-2xs">
        <div className="flex items-center justify-between mb-3 border-b border-stone-100 dark:border-stone-800 pb-2">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-white">Aktivitas Transaksi Terbaru</h3>
            <p className="text-[11px] text-stone-400">10 transaksi kas terakhir (Pemasukan & Pengeluaran)</p>
          </div>
        </div>

        {mergedActivities.length === 0 ? (
          <div className="text-center py-8 text-stone-400 text-xs font-semibold">Belum ada transaksi tercatat.</div>
        ) : (
          <div className="divide-y divide-stone-100 dark:divide-stone-800/60">
            {mergedActivities.map((act) => (
              <div key={act.id} className="py-2.5 flex items-center justify-between gap-3 hover:bg-stone-50/50 dark:hover:bg-stone-800/30 px-2 rounded-md transition-colors">
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2 rounded-lg shrink-0 ${
                      act.type === 'income'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-400'
                        : 'bg-rose-100 text-rose-700 dark:bg-rose-950/80 dark:text-rose-400'
                    }`}
                  >
                    {act.type === 'income' ? <ArrowDownLeft className="w-3.5 h-3.5" /> : <ArrowUpRight className="w-3.5 h-3.5" />}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-stone-900 dark:text-white line-clamp-1">{act.title}</h4>
                    <p className="text-[10px] text-stone-400 flex items-center gap-2">
                      <span className="font-mono">{act.txNo}</span> • <span>{act.subtitle}</span>
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span
                    className={`text-xs font-black block ${
                      act.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {act.type === 'income' ? '+' : '-'}{formatIDR(act.amount)}
                  </span>
                  <span className="text-[10px] text-stone-400 font-mono">{act.date}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer System Status Bar */}
      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl px-4 py-2.5 flex items-center justify-between text-[10px] font-bold text-stone-400 uppercase tracking-wider">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>System Online • Connected to Firestore Database</span>
        </div>
        <span className="font-mono text-stone-400">Last Sync: Just Now</span>
      </div>
    </div>
  );
};
