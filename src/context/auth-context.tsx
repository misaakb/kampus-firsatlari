'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export interface User {
  id: string;
  name: string;
  surname: string;
  email: string;
  role: 'STUDENT' | 'CLUB_ADMIN' | 'SUPER_ADMIN';
  university: string | null;
  department: string | null;
  grade: number | null;
  bio: string | null;
  avatarUrl: string | null;
  interests: { name: string; slug: string; category: string }[];
  bookmarks: string[]; // List of bookmarked opportunity IDs
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, passwordHash: string) => Promise<{ success: boolean; error?: string }>;
  register: (name: string, surname: string, email: string, passwordHash: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateProfile: (data: Partial<User> & { interestSlugs?: string[] }) => Promise<{ success: boolean; error?: string }>;
  toggleBookmark: (opportunityId: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Load session user from localStorage or API
    const loadUser = async () => {
      try {
        const savedUser = localStorage.getItem('session_user');
        if (savedUser) {
          const parsed = JSON.parse(savedUser);
          // Fetch updated state from server if desired, or use cache
          setUser(parsed);
        }
      } catch (err) {
        console.error('Failed to load user session', err);
      } finally {
        setIsLoading(false);
      }
    };
    loadUser();
  }, []);

  const login = async (email: string, passwordHash: string): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: passwordHash }),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setUser(data.user);
        localStorage.setItem('session_user', JSON.stringify(data.user));
        return { success: true };
      }
      return { success: false, error: data.error || 'Giriş yapılamadı' };
    } catch (err) {
      return { success: false, error: 'Sunucu hatası oluştu' };
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name: string, surname: string, email: string, passwordHash: string): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, surname, email, password: passwordHash }),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setUser(data.user);
        localStorage.setItem('session_user', JSON.stringify(data.user));
        return { success: true };
      }
      return { success: false, error: data.error || 'Kayıt yapılamadı' };
    } catch (err) {
      return { success: false, error: 'Sunucu hatası oluştu' };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('session_user');
    router.push('/giris-yap');
  };

  const updateProfile = async (data: Partial<User> & { interestSlugs?: string[] }): Promise<{ success: boolean; error?: string }> => {
    if (!user) return { success: false, error: 'Oturum bulunamadı' };
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, ...data }),
      });
      const resData = await res.json();
      if (res.ok && resData.user) {
        setUser(resData.user);
        localStorage.setItem('session_user', JSON.stringify(resData.user));
        return { success: true };
      }
      return { success: false, error: resData.error || 'Profil güncellenemedi' };
    } catch (err) {
      return { success: false, error: 'Bağlantı hatası oluştu' };
    }
  };

  const toggleBookmark = async (opportunityId: string): Promise<boolean> => {
    if (!user) return false;
    try {
      const res = await fetch('/api/opportunities/bookmark', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, opportunityId }),
      });
      const data = await res.json();
      if (res.ok) {
        const updatedBookmarks = data.bookmarked 
          ? [...user.bookmarks, opportunityId] 
          : user.bookmarks.filter(id => id !== opportunityId);
        
        const updatedUser = { ...user, bookmarks: updatedBookmarks };
        setUser(updatedUser);
        localStorage.setItem('session_user', JSON.stringify(updatedUser));
        return data.bookmarked;
      }
      return false;
    } catch (err) {
      console.error('Failed to toggle bookmark', err);
      return false;
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, updateProfile, toggleBookmark }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
