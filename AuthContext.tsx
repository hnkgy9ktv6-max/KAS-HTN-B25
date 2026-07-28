import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { hashPassword } from '../lib/crypto';
import { getDefaultTreasurer } from '../lib/initialData';
import { TreasurerProfile } from '../types';

interface AuthContextType {
  isAuthenticated: boolean;
  treasurer: TreasurerProfile | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
  updateProfile: (fullName: string, username: string, profilePic?: string) => Promise<{ success: boolean; message: string }>;
  changePassword: (currentPass: string, newPass: string) => Promise<{ success: boolean; message: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem('kas_htn_auth') === 'true';
  });
  const [treasurer, setTreasurer] = useState<TreasurerProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Sync / load treasurer profile from Firestore or seed initial
  useEffect(() => {
    async function loadProfile() {
      try {
        const docRef = doc(db, 'treasurer_profile', 'profile');
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setTreasurer(docSnap.data() as TreasurerProfile);
        } else {
          // Seed default treasurer profile
          const defaultProf = await getDefaultTreasurer();
          await setDoc(docRef, defaultProf);
          setTreasurer(defaultProf);
        }
      } catch (err) {
        console.error('Error fetching treasurer profile:', err);
        // Fallback default in memory
        const defaultProf = await getDefaultTreasurer();
        setTreasurer(defaultProf);
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  const login = async (usernameInput: string, passwordInput: string): Promise<{ success: boolean; message: string }> => {
    if (!treasurer) {
      return { success: false, message: 'Profil Bendahara belum siap. Silakan coba lagi.' };
    }

    const hashedInput = await hashPassword(passwordInput);

    // Verify username and password hash
    if (
      usernameInput.trim().toLowerCase() === treasurer.username.trim().toLowerCase() &&
      hashedInput === treasurer.passwordHash
    ) {
      setIsAuthenticated(true);
      sessionStorage.setItem('kas_htn_auth', 'true');
      return { success: true, message: 'Berhasil masuk sebagai Bendahara!' };
    }

    return { success: false, message: 'Username atau password salah!' };
  };

  const logout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('kas_htn_auth');
  };

  const updateProfile = async (fullName: string, username: string, profilePic?: string): Promise<{ success: boolean; message: string }> => {
    if (!treasurer) return { success: false, message: 'Gagal memperbarui profil.' };

    try {
      const updated: TreasurerProfile = {
        ...treasurer,
        fullName: fullName.trim(),
        username: username.trim(),
        profilePic: profilePic || treasurer.profilePic,
        updatedAt: new Date().toISOString()
      };

      const docRef = doc(db, 'treasurer_profile', 'profile');
      await setDoc(docRef, updated, { merge: true });
      setTreasurer(updated);

      return { success: true, message: 'Profil Bendahara berhasil diperbarui!' };
    } catch (err) {
      console.error(err);
      return { success: false, message: 'Terjadi kesalahan saat menyimpan profil.' };
    }
  };

  const changePassword = async (currentPass: string, newPass: string): Promise<{ success: boolean; message: string }> => {
    if (!treasurer) return { success: false, message: 'Gagal memperbarui password.' };

    const currentHash = await hashPassword(currentPass);
    if (currentHash !== treasurer.passwordHash) {
      return { success: false, message: 'Password saat ini tidak sesuai!' };
    }

    if (newPass.length < 6) {
      return { success: false, message: 'Password baru minimal 6 karakter!' };
    }

    try {
      const newHash = await hashPassword(newPass);
      const updated: TreasurerProfile = {
        ...treasurer,
        passwordHash: newHash,
        updatedAt: new Date().toISOString()
      };

      const docRef = doc(db, 'treasurer_profile', 'profile');
      await setDoc(docRef, updated, { merge: true });
      setTreasurer(updated);

      return { success: true, message: 'Password berhasil diubah!' };
    } catch (err) {
      console.error(err);
      return { success: false, message: 'Terjadi kesalahan saat mengubah password.' };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        treasurer,
        loading,
        login,
        logout,
        updateProfile,
        changePassword
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
