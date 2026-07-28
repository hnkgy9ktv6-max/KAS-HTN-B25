import React, { useState } from 'react';
import { FileSpreadsheet, Download, FileText, Calendar, Users, Filter, CheckCircle2 } from 'lucide-react';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { formatIDR, exportPDFReport, exportExcelReport } from '../lib/export';

export const ReportsView: React.FC = () => {
  const { students, payments, expenses, settings } = useData();
  const { success } = useToast();

  const [reportType, setReportType] = useState<'monthly' | 'yearly' | 'students'>('monthly');
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));

  // Filter payments & expenses
  const filteredPayments = reportType === 'monthly' && selectedMonth
    ? payments.filter((p) => p.month === selectedMonth)
    : payments;

  const filteredExpenses = reportType === 'monthly' && selectedMonth
    ? expenses.filter((e) => e.date.startsWith(selectedMonth))
    : expenses;

  const totalIncome = filteredPayments.reduce((acc, p) => acc + p.amount, 0);
  const totalExpense = filteredExpenses.reduce((acc, e) => acc + e.amount, 0);
  const balance = totalIncome - totalExpense;

  const handleExportPDF = () => {
    exportPDFReport(reportType, settings, students, payments, expenses, reportType === 'monthly' ? selectedMonth : undefined);
    success('Laporan PDF berhasil diunduh!');
  };

  const handleExportExcel = () => {
    exportExcelReport(reportType, settings, students, payments, expenses, reportType === 'monthly' ? selectedMonth : undefined);
    success('Laporan Excel / CSV berhasil diunduh!');
  };

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="bg-white dark:bg-stone-900 p-4 rounded-xl border border-stone-200 dark:border-stone-800 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-extrabold uppercase tracking-tight text-stone-900 dark:text-white flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-[#800020] dark:text-[#C9A227]" />
            Laporan Kas & Export Data
          </h2>
          <p className="text-[11px] text-stone-400 mt-0.5">
            Cetak dan ekspor laporan keuangan kas kelas ke format PDF dan Excel / CSV
          </p>
        </div>

        {/* Export Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportPDF}
            className="px-3.5 py-2 bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold rounded-lg shadow-2xs transition-all flex items-center gap-1.5 active:scale-95"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Export PDF</span>
          </button>

          <button
            onClick={handleExportExcel}
            className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-lg shadow-2xs transition-all flex items-center gap-1.5 active:scale-95"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Excel / CSV</span>
          </button>
        </div>
      </div>

      {/* Report Configuration Card */}
      <div className="bg-white dark:bg-stone-900 rounded-xl p-5 border border-stone-200 dark:border-stone-800 shadow-2xs space-y-4">
        <h3 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-2">
          Pilih Jenis Laporan
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            onClick={() => setReportType('monthly')}
            className={`p-4 rounded-2xl border text-left transition-all ${
              reportType === 'monthly'
                ? 'bg-[#800020]/10 border-[#800020] dark:bg-amber-950/40 dark:border-amber-400 text-stone-900 dark:text-white'
                : 'bg-stone-50 dark:bg-stone-800/50 border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-400'
            }`}
          >
            <Calendar className="w-5 h-5 text-[#800020] dark:text-amber-400 mb-2" />
            <h4 className="text-xs font-bold">1. Laporan Bulanan</h4>
            <p className="text-[11px] text-stone-400 mt-0.5">Rincian pemasukan & pengeluaran per bulan tertentu</p>
          </button>

          <button
            onClick={() => setReportType('yearly')}
            className={`p-4 rounded-2xl border text-left transition-all ${
              reportType === 'yearly'
                ? 'bg-[#800020]/10 border-[#800020] dark:bg-amber-950/40 dark:border-amber-400 text-stone-900 dark:text-white'
                : 'bg-stone-50 dark:bg-stone-800/50 border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-400'
            }`}
          >
            <FileSpreadsheet className="w-5 h-5 text-[#800020] dark:text-amber-400 mb-2" />
            <h4 className="text-xs font-bold">2. Laporan Tahunan</h4>
            <p className="text-[11px] text-stone-400 mt-0.5">Rekapitulasi seluruh transaksi tahun akademik ini</p>
          </button>

          <button
            onClick={() => setReportType('students')}
            className={`p-4 rounded-2xl border text-left transition-all ${
              reportType === 'students'
                ? 'bg-[#800020]/10 border-[#800020] dark:bg-amber-950/40 dark:border-amber-400 text-stone-900 dark:text-white'
                : 'bg-stone-50 dark:bg-stone-800/50 border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-400'
            }`}
          >
            <Users className="w-5 h-5 text-[#800020] dark:text-amber-400 mb-2" />
            <h4 className="text-xs font-bold">3. Laporan Mahasiswa</h4>
            <p className="text-[11px] text-stone-400 mt-0.5">Status lunas/belum pembayaran kas seluruh mahasiswa</p>
          </button>
        </div>

        {reportType === 'monthly' && (
          <div className="pt-2 flex items-center gap-3">
            <label className="text-xs font-bold text-stone-700 dark:text-stone-300">Pilih Bulan Laporan:</label>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs font-bold text-stone-900 dark:text-white"
            />
          </div>
        )}
      </div>

      {/* Summary Box Preview */}
      <div className="bg-stone-50 dark:bg-stone-800/60 rounded-3xl p-6 border border-stone-200/80 dark:border-stone-700 space-y-4">
        <h3 className="text-xs font-bold text-stone-400 uppercase tracking-wider">
          Pratinjau Ringkasan Laporan ({reportType.toUpperCase()})
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-stone-900 p-4 rounded-2xl border border-stone-200/50 dark:border-stone-700">
            <span className="text-[11px] text-stone-400 font-semibold block">Total Pemasukan</span>
            <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">{formatIDR(totalIncome)}</span>
            <span className="text-[10px] text-stone-400 block mt-1">{filteredPayments.length} Transaksi</span>
          </div>

          <div className="bg-white dark:bg-stone-900 p-4 rounded-2xl border border-stone-200/50 dark:border-stone-700">
            <span className="text-[11px] text-stone-400 font-semibold block">Total Pengeluaran</span>
            <span className="text-lg font-black text-rose-600 dark:text-rose-400">{formatIDR(totalExpense)}</span>
            <span className="text-[10px] text-stone-400 block mt-1">{filteredExpenses.length} Transaksi</span>
          </div>

          <div className="bg-white dark:bg-stone-900 p-4 rounded-2xl border border-stone-200/50 dark:border-stone-700">
            <span className="text-[11px] text-stone-400 font-semibold block">Saldo Bersih</span>
            <span className="text-lg font-black text-[#800020] dark:text-amber-400">{formatIDR(balance)}</span>
            <span className="text-[10px] text-stone-400 block mt-1">Kelas {settings.className}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
