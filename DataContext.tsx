import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  collection,
  doc,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  setDoc,
  query,
  orderBy,
  getDocs
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { DEFAULT_SETTINGS, SAMPLE_STUDENTS } from '../lib/initialData';
import { Student, Payment, Expense, ClassSettings } from '../types';

interface DataContextType {
  students: Student[];
  payments: Payment[];
  expenses: Expense[];
  settings: ClassSettings;
  loading: boolean;
  addStudent: (s: Omit<Student, 'id' | 'createdAt'>) => Promise<void>;
  updateStudent: (id: string, s: Partial<Student>) => Promise<void>;
  deleteStudent: (id: string) => Promise<void>;
  recordPayment: (p: Omit<Payment, 'id' | 'createdAt' | 'transactionNo'>) => Promise<void>;
  deletePayment: (id: string) => Promise<void>;
  recordExpense: (e: Omit<Expense, 'id' | 'createdAt' | 'transactionNo'>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  updateSettings: (s: Partial<ClassSettings>) => Promise<void>;
  seedSampleData: () => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [students, setStudents] = useState<Student[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [settings, setSettings] = useState<ClassSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState<boolean>(true);

  // Firestore Realtime Listeners
  useEffect(() => {
    let unsubs: (() => void)[] = [];

    try {
      // 1. Settings listener
      const settingsRef = doc(db, 'settings', 'config');
      const unsubSettings = onSnapshot(settingsRef, (docSnap) => {
        if (docSnap.exists()) {
          setSettings({ ...DEFAULT_SETTINGS, ...docSnap.data() } as ClassSettings);
        } else {
          // Initialize default settings in firestore
          setDoc(settingsRef, DEFAULT_SETTINGS);
        }
      }, (err) => console.error('Settings snapshot error:', err));
      unsubs.push(unsubSettings);

      // 2. Students listener
      const studentsQuery = query(collection(db, 'students'), orderBy('fullName', 'asc'));
      const unsubStudents = onSnapshot(studentsQuery, (snapshot) => {
        const list: Student[] = [];
        snapshot.forEach((docSnap) => {
          list.push({ id: docSnap.id, ...docSnap.data() } as Student);
        });
        setStudents(list);

        // Auto seed sample students if completely empty on first launch
        if (snapshot.empty && !loading) {
          // We can offer a button or auto-seed if needed
        }
      }, (err) => console.error('Students snapshot error:', err));
      unsubs.push(unsubStudents);

      // 3. Payments listener
      const paymentsQuery = query(collection(db, 'payments'), orderBy('createdAt', 'desc'));
      const unsubPayments = onSnapshot(paymentsQuery, (snapshot) => {
        const list: Payment[] = [];
        snapshot.forEach((docSnap) => {
          list.push({ id: docSnap.id, ...docSnap.data() } as Payment);
        });
        setPayments(list);
      }, (err) => console.error('Payments snapshot error:', err));
      unsubs.push(unsubPayments);

      // 4. Expenses listener
      const expensesQuery = query(collection(db, 'expenses'), orderBy('createdAt', 'desc'));
      const unsubExpenses = onSnapshot(expensesQuery, (snapshot) => {
        const list: Expense[] = [];
        snapshot.forEach((docSnap) => {
          list.push({ id: docSnap.id, ...docSnap.data() } as Expense);
        });
        setExpenses(list);
        setLoading(false);
      }, (err) => console.error('Expenses snapshot error:', err));
      unsubs.push(unsubExpenses);

    } catch (e) {
      console.error('Firestore initialization error:', e);
      setLoading(false);
    }

    return () => {
      unsubs.forEach((unsub) => unsub());
    };
  }, []);

  // Helper to generate transaction number
  const generateTxNo = (prefix: 'PAY' | 'EXP') => {
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.floor(100 + Math.random() * 900);
    return `TRX-${prefix}-${dateStr}-${random}`;
  };

  // Student Actions
  const addStudent = async (s: Omit<Student, 'id' | 'createdAt'>) => {
    // Check duplicate student name
    const duplicate = students.some(
      (st) => st.fullName.trim().toLowerCase() === s.fullName.trim().toLowerCase()
    );
    if (duplicate) {
      throw new Error(`Mahasiswa dengan nama "${s.fullName}" sudah ada!`);
    }

    const newStudent = {
      ...s,
      fullName: s.fullName.trim(),
      studentId: s.studentId ? s.studentId.trim() : '',
      class: s.class || settings.className || 'HTN B25',
      createdAt: new Date().toISOString()
    };
    await addDoc(collection(db, 'students'), newStudent);
  };

  const updateStudent = async (id: string, s: Partial<Student>) => {
    const docRef = doc(db, 'students', id);
    await updateDoc(docRef, s);
  };

  const deleteStudent = async (id: string) => {
    await deleteDoc(doc(db, 'students', id));
  };

  // Payment Actions
  const recordPayment = async (p: Omit<Payment, 'id' | 'createdAt' | 'transactionNo'>) => {
    if (p.amount <= 0) {
      throw new Error('Jumlah pembayaran harus lebih dari Rp 0!');
    }

    const txNo = generateTxNo('PAY');
    const newPayment = {
      ...p,
      transactionNo: txNo,
      createdAt: new Date().toISOString()
    };

    await addDoc(collection(db, 'payments'), newPayment);
  };

  const deletePayment = async (id: string) => {
    await deleteDoc(doc(db, 'payments', id));
  };

  // Expense Actions
  const recordExpense = async (e: Omit<Expense, 'id' | 'createdAt' | 'transactionNo'>) => {
    if (e.amount <= 0) {
      throw new Error('Jumlah pengeluaran harus lebih dari Rp 0!');
    }

    const txNo = generateTxNo('EXP');
    const newExpense = {
      ...e,
      transactionNo: txNo,
      createdAt: new Date().toISOString()
    };

    await addDoc(collection(db, 'expenses'), newExpense);
  };

  const deleteExpense = async (id: string) => {
    await deleteDoc(doc(db, 'expenses', id));
  };

  // Settings Action
  const updateSettings = async (s: Partial<ClassSettings>) => {
    const settingsRef = doc(db, 'settings', 'config');
    await setDoc(settingsRef, s, { merge: true });
  };

  // Seed 40 Sample Students for KAS HTN B25 if requested
  const seedSampleData = async () => {
    setLoading(true);
    try {
      // 1. Add 40 students
      for (const st of SAMPLE_STUDENTS) {
        await addDoc(collection(db, 'students'), st);
      }

      // 2. Fetch fresh student snapshot to record sample payments
      const snap = await getDocs(collection(db, 'students'));
      const addedStudents: Student[] = [];
      snap.forEach((d) => addedStudents.push({ id: d.id, ...d.data() } as Student));

      // 3. Add sample payments for current & past months
      const currentMonth = new Date().toISOString().slice(0, 7); // e.g. "2026-07"
      const prevMonth = '2026-06';

      for (let i = 0; i < Math.min(25, addedStudents.length); i++) {
        const student = addedStudents[i];
        await recordPayment({
          studentId: student.id,
          studentName: student.fullName,
          month: currentMonth,
          date: '2026-07-05',
          amount: settings.monthlyFee || 20000,
          method: i % 2 === 0 ? 'QRIS' : 'Cash',
          notes: 'Kas bulanan'
        });

        if (i < 15) {
          await recordPayment({
            studentId: student.id,
            studentName: student.fullName,
            month: prevMonth,
            date: '2026-06-10',
            amount: settings.monthlyFee || 20000,
            method: 'Cash',
            notes: 'Kas bulan lalu'
          });
        }
      }

      // 4. Add sample expenses
      await recordExpense({
        date: '2026-07-12',
        description: 'Pembelian spidol & penghapus papan tulis kelas',
        amount: 35000,
        notes: 'Nota Toko ATK Bersama'
      });
      await recordExpense({
        date: '2026-07-18',
        description: 'Biaya fotokopi modul Hukum Tata Negara',
        amount: 75000,
        notes: '40 eksemplar @ Rp 1.875'
      });
    } catch (e) {
      console.error('Failed to seed sample data:', e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DataContext.Provider
      value={{
        students,
        payments,
        expenses,
        settings,
        loading,
        addStudent,
        updateStudent,
        deleteStudent,
        recordPayment,
        deletePayment,
        recordExpense,
        deleteExpense,
        updateSettings,
        seedSampleData
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
