export interface Student {
  id: string;
  fullName: string;
  studentId?: string; // e.g. NIM / NPM
  class: string;
  status?: 'paid' | 'unpaid' | 'partial';
  createdAt: string; // ISO string
  notes?: string;
}

export interface Payment {
  id: string;
  transactionNo: string;
  studentId: string;
  studentName: string;
  month: string; // e.g. "2026-07" or "July 2026"
  date: string; // YYYY-MM-DD
  amount: number;
  method: 'Cash' | 'QRIS';
  createdAt: string;
  notes?: string;
}

export interface Expense {
  id: string;
  transactionNo: string;
  date: string; // YYYY-MM-DD
  description: string;
  amount: number;
  notes?: string;
  createdAt: string;
}

export interface ClassSettings {
  className: string;
  monthlyFee: number;
  treasurerName: string;
  academicYear: string;
  schoolLogo?: string;
  classLogo?: string;
  qrisImage?: string;
}

export interface TreasurerProfile {
  fullName: string;
  username: string;
  passwordHash: string;
  profilePic?: string;
  updatedAt?: string;
}

export interface ToastNotification {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

export type ActiveTab = 
  | 'dashboard' 
  | 'students' 
  | 'payments' 
  | 'expenses' 
  | 'reports' 
  | 'settings' 
  | 'profile' 
  | 'public';
