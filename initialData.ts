import { hashPassword } from './crypto';
import { Student, Payment, Expense, ClassSettings, TreasurerProfile } from '../types';

export const DEFAULT_SETTINGS: ClassSettings = {
  className: 'KAS HTN B25',
  monthlyFee: 20000,
  treasurerName: 'Bendahara HTN B25',
  academicYear: '2025/2026',
  schoolLogo: '',
  classLogo: '',
  qrisImage: 'https://images.unsplash.com/photo-1628155930542-3c7a64e2c833?auto=format&fit=crop&q=80&w=400'
};

export async function getDefaultTreasurer(): Promise<TreasurerProfile> {
  const defaultHash = await hashPassword('password123');
  return {
    fullName: 'Bendahara KAS HTN B25',
    username: 'treasurer',
    passwordHash: defaultHash,
    profilePic: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
    updatedAt: new Date().toISOString()
  };
}

export const SAMPLE_STUDENTS: Omit<Student, 'id'>[] = [
  { fullName: 'Ahmad Rizky Pratama', studentId: '230101001', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Anisa Rahmawati', studentId: '230101002', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Bayu Setyo Nugroho', studentId: '230101003', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Citra Dewi Lestari', studentId: '230101004', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Dimas Anggara', studentId: '230101005', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Eka Putri Utami', studentId: '230101006', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Fajar Kurniawan', studentId: '230101007', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Gita Nurul Hidayah', studentId: '230101008', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Hadi Wijaya', studentId: '230101009', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Indah Permata Sari', studentId: '230101010', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Joko Susilo', studentId: '230101011', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Kartika Sari', studentId: '230101012', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Lutfi Lukmanul Hakim', studentId: '230101013', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Maya Maya Septiani', studentId: '230101014', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Naufal Al-Farisi', studentId: '230101015', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Olivia Rosiana', studentId: '230101016', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Pratama Yudi', studentId: '230101017', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Qonita Aulia', studentId: '230101018', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Rian Syahputra', studentId: '230101019', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Siti Nurhaliza', studentId: '230101020', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Taufik Hidayat', studentId: '230101021', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Umar Faruq', studentId: '230101022', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Vina Panduwinata', studentId: '230101023', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Wahyu Hidayatullah', studentId: '230101024', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Xena Princessa', studentId: '230101025', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Yusuf Mansur', studentId: '230101026', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Zahra Annisa', studentId: '230101027', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Aditya Surya', studentId: '230101028', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Bella Maharani', studentId: '230101029', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Chandra Kirana', studentId: '230101030', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Dian Sastrowardoyo', studentId: '230101031', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Ervan Santoso', studentId: '230101032', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Fitri Handayani', studentId: '230101033', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Gilang Ramadhan', studentId: '230101034', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Hanifah Zahra', studentId: '230101035', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Irfan Bachdim', studentId: '230101036', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Jessica Mila', studentId: '230101037', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Kevin Sanjaya', studentId: '230101038', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Larasati Putri', studentId: '230101039', class: 'HTN B25', createdAt: new Date().toISOString() },
  { fullName: 'Muhammad Alfi', studentId: '230101040', class: 'HTN B25', createdAt: new Date().toISOString() },
];
