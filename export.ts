import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Student, Payment, Expense, ClassSettings } from '../types';

export function formatIDR(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(amount);
}

/**
 * Export PDF Report
 */
export function exportPDFReport(
  type: 'monthly' | 'yearly' | 'students',
  settings: ClassSettings,
  students: Student[],
  payments: Payment[],
  expenses: Expense[],
  selectedMonth?: string
) {
  const doc = new jsPDF();

  // Primary Maroon Branding: #800020 => R:128, G:0, B:32
  const maroonRgb: [number, number, number] = [128, 0, 32];
  const goldRgb: [number, number, number] = [201, 162, 39];

  // Header banner
  doc.setFillColor(...maroonRgb);
  doc.rect(0, 0, 210, 32, 'F');

  // Title text
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(settings.className || 'KAS HTN B25', 14, 16);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const reportSubtitle = 
    type === 'monthly' ? `Laporan Kas Bulanan - ${selectedMonth || 'Semua Bulan'}` :
    type === 'yearly' ? `Laporan Kas Tahunan - Tahun Akademik ${settings.academicYear}` :
    'Daftar Status Pembayaran Mahasiswa';
  doc.text(reportSubtitle, 14, 24);

  // Treasurer Info
  doc.setFontSize(9);
  doc.text(`Bendahara: ${settings.treasurerName}`, 196, 16, { align: 'right' });
  doc.text(`Dicetak: ${new Date().toLocaleDateString('id-ID')}`, 196, 24, { align: 'right' });

  // Calculate Totals
  const filteredPayments = selectedMonth 
    ? payments.filter(p => p.month === selectedMonth)
    : payments;
  const filteredExpenses = selectedMonth
    ? expenses.filter(e => e.date.startsWith(selectedMonth))
    : expenses;

  const totalIncome = filteredPayments.reduce((acc, p) => acc + p.amount, 0);
  const totalExpense = filteredExpenses.reduce((acc, e) => acc + e.amount, 0);
  const balance = totalIncome - totalExpense;

  // Financial Summary Cards in PDF
  doc.setLineWidth(0.5);
  doc.setDrawColor(220, 220, 220);
  doc.setFillColor(248, 248, 248);

  // Summary Box
  doc.roundedRect(14, 38, 182, 22, 3, 3, 'FD');
  doc.setTextColor(46, 46, 46);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);

  doc.text(`Total Pemasukan: ${formatIDR(totalIncome)}`, 20, 51);
  doc.text(`Total Pengeluaran: ${formatIDR(totalExpense)}`, 85, 51);
  
  doc.setTextColor(...maroonRgb);
  doc.text(`Saldo Kas: ${formatIDR(balance)}`, 150, 51);

  let startY = 68;

  if (type === 'students') {
    // Student Payment Table
    const tableData = students.map((s, idx) => {
      const studentPayments = payments.filter(p => p.studentId === s.id);
      const latestPayment = studentPayments.sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
      return [
        idx + 1,
        s.fullName,
        s.studentId || '-',
        latestPayment ? latestPayment.month : 'Belum Pernah',
        latestPayment ? `${latestPayment.method} (${latestPayment.date})` : '-',
        studentPayments.length > 0 ? 'LUNAS' : 'BELUM'
      ];
    });

    autoTable(doc, {
      startY: startY,
      head: [['No', 'Nama Mahasiswa', 'NIM/ID', 'Bulan Terakhir', 'Pembayaran Terakhir', 'Status']],
      body: tableData,
      headStyles: { fillColor: maroonRgb, textColor: [255, 255, 255], fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [250, 250, 250] },
      margin: { left: 14, right: 14 }
    });
  } else {
    // Payment Transactions Table
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...maroonRgb);
    doc.text('Rincian Pemasukan Kas', 14, startY);

    const paymentRows = filteredPayments.map((p, idx) => [
      idx + 1,
      p.transactionNo,
      p.date,
      p.studentName,
      p.month,
      p.method,
      formatIDR(p.amount)
    ]);

    autoTable(doc, {
      startY: startY + 4,
      head: [['No', 'No. Transaksi', 'Tanggal', 'Nama Mahasiswa', 'Bulan', 'Metode', 'Jumlah']],
      body: paymentRows.length ? paymentRows : [['-', '-', '-', 'Belum ada data', '-', '-', '-']],
      headStyles: { fillColor: maroonRgb, textColor: [255, 255, 255], fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [250, 250, 250] },
      margin: { left: 14, right: 14 }
    });

    // Expenses Table
    // @ts-ignore
    const finalPaymentY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 12 : startY + 40;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...maroonRgb);
    doc.text('Rincian Pengeluaran Kas', 14, finalPaymentY);

    const expenseRows = filteredExpenses.map((e, idx) => [
      idx + 1,
      e.transactionNo,
      e.date,
      e.description,
      e.notes || '-',
      formatIDR(e.amount)
    ]);

    autoTable(doc, {
      startY: finalPaymentY + 4,
      head: [['No', 'No. Transaksi', 'Tanggal', 'Keterangan Pengeluaran', 'Catatan', 'Jumlah']],
      body: expenseRows.length ? expenseRows : [['-', '-', '-', 'Belum ada pengeluaran', '-', '-']],
      headStyles: { fillColor: [100, 100, 100], textColor: [255, 255, 255], fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [250, 250, 250] },
      margin: { left: 14, right: 14 }
    });
  }

  // Save PDF
  const filename = `${settings.className}_Laporan_${type}_${new Date().toISOString().slice(0, 10)}.pdf`;
  doc.save(filename);
}

/**
 * Export Excel / CSV Report
 */
export function exportExcelReport(
  type: 'monthly' | 'yearly' | 'students',
  settings: ClassSettings,
  students: Student[],
  payments: Payment[],
  expenses: Expense[],
  selectedMonth?: string
) {
  let csvContent = '\uFEFF'; // UTF-8 BOM

  if (type === 'students') {
    csvContent += `Daftar Pembayaran Mahasiswa - ${settings.className}\n`;
    csvContent += `Tahun Akademik: ${settings.academicYear}\n`;
    csvContent += `Dicetak pada: ${new Date().toLocaleString('id-ID')}\n\n`;
    csvContent += `No,Nama Mahasiswa,NIM / Student ID,Kelas,Total Bayar,Bulan Terakhir Bayar,Status\n`;

    students.forEach((s, idx) => {
      const studentPayments = payments.filter(p => p.studentId === s.id);
      const totalPaid = studentPayments.reduce((acc, p) => acc + p.amount, 0);
      const latest = studentPayments.sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
      const status = studentPayments.length > 0 ? 'LUNAS' : 'BELUM BAYAR';
      csvContent += `"${idx + 1}","${s.fullName}","${s.studentId || '-'}","${s.class}","${totalPaid}","${latest ? latest.month : '-'}","${status}"\n`;
    });
  } else {
    const filteredPayments = selectedMonth 
      ? payments.filter(p => p.month === selectedMonth)
      : payments;
    const filteredExpenses = selectedMonth
      ? expenses.filter(e => e.date.startsWith(selectedMonth))
      : expenses;

    csvContent += `Laporan Kas Class ${settings.className}\n`;
    csvContent += `Periode: ${selectedMonth || 'Semua Periode'}\n`;
    csvContent += `Dicetak pada: ${new Date().toLocaleString('id-ID')}\n\n`;

    csvContent += `=== PEMASUKAN KAS ===\n`;
    csvContent += `No,No Transaksi,Tanggal,Nama Mahasiswa,Bulan Kas,Metode,Jumlah (Rp)\n`;
    filteredPayments.forEach((p, idx) => {
      csvContent += `"${idx + 1}","${p.transactionNo}","${p.date}","${p.studentName}","${p.month}","${p.method}","${p.amount}"\n`;
    });

    csvContent += `\n=== PENGELUARAN KAS ===\n`;
    csvContent += `No,No Transaksi,Tanggal,Keterangan,Catatan,Jumlah (Rp)\n`;
    filteredExpenses.forEach((e, idx) => {
      csvContent += `"${idx + 1}","${e.transactionNo}","${e.date}","${e.description}","${e.notes || '-'}","${e.amount}"\n`;
    });
  }

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${settings.className}_Laporan_${type}_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
