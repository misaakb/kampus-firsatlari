'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import { 
  Home, 
  Compass, 
  Sparkles, 
  Calendar, 
  User, 
  Shield, 
  LogOut,
  Sparkle
} from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  if (!user) return null;

  const menuItems = [
    { name: 'Ana Sayfa', href: '/ana-sayfa', icon: Home },
    { name: 'Keşfet', href: '/kesfet', icon: Compass },
    { name: 'Sana Özel', href: '/sana-ozel', icon: Sparkles, badge: 'Yeni' },
    { name: 'Ajanda', href: '/ajanda', icon: Calendar },
    { name: 'Profilim', href: '/profil', icon: User },
  ];

  // If user is CLUB_ADMIN or SUPER_ADMIN, add the admin portal link
  const showAdminLink = user.role === 'CLUB_ADMIN' || user.role === 'SUPER_ADMIN';

  const isActive = (href: string) => {
    return pathname.startsWith(href);
  };

  return (
    <aside className="sidebar-glass w-64 shrink-0 flex flex-col justify-between h-screen sticky top-0 z-20 text-slate-800 dark:text-slate-200">
      {/* Brand Section */}
      <div className="p-6 border-b border-gray-100/50 dark:border-slate-800/30">
        <Link href="/ana-sayfa" className="flex items-center gap-2.5">
          <span className="h-9 w-9 rounded-lg bg-gradient-to-tr from-brand-600 to-fuchsia-500 flex items-center justify-center text-white font-bold text-lg shadow-md shadow-brand-500/20">
            K
          </span>
          <span className="font-heading font-bold text-lg tracking-tight bg-gradient-to-r from-gray-900 via-slate-800 to-gray-700 dark:from-white dark:via-gray-100 dark:to-gray-300 bg-clip-text text-transparent">
            Kampüs<span className="text-brand-500 font-extrabold">Fırsatları</span>
          </span>
        </Link>
        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mt-1 block pl-0.5">
          Kütahya • DPÜ
        </span>
      </div>

      {/* Navigation Section */}
      <nav className="flex-1 px-4 py-6 flex flex-col gap-1.5 overflow-y-auto">
        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest px-3 mb-2">
          Gezinti
        </span>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
                active
                  ? 'bg-brand-600/10 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400'
                  : 'hover:bg-gray-100 text-slate-600 dark:text-slate-400 dark:hover:bg-slate-900/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${active ? 'text-brand-600 dark:text-brand-400' : 'text-slate-400 dark:text-slate-500'}`} />
                <span>{item.name}</span>
              </div>
              {item.badge && (
                <span className="bg-brand-500/20 text-brand-700 dark:text-brand-300 text-[10px] px-1.5 py-0.5 rounded font-extrabold animate-pulse">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}

        {showAdminLink && (
          <>
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest px-3 mt-6 mb-2">
              Yönetim
            </span>
            <Link
              href="/yonetim"
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
                isActive('/yonetim')
                  ? 'bg-fuchsia-600/10 text-fuchsia-600 dark:bg-fuchsia-500/10 dark:text-fuchsia-400'
                  : 'hover:bg-gray-100 text-slate-600 dark:text-slate-400 dark:hover:bg-slate-900/60'
              }`}
            >
              <Shield className={`w-4 h-4 ${isActive('/yonetim') ? 'text-fuchsia-600 dark:text-fuchsia-400' : 'text-slate-400 dark:text-slate-500'}`} />
              <span>Yönetim Paneli</span>
            </Link>
          </>
        )}
      </nav>

      {/* User Section */}
      <div className="p-4 border-t border-gray-100/50 dark:border-slate-800/30 flex flex-col gap-4">
        {/* User Card */}
        <div className="flex items-center gap-3 px-1">
          <img
            src={user.avatarUrl || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100'}
            alt={`${user.name} ${user.surname}`}
            className="w-10 h-10 rounded-xl object-cover ring-2 ring-brand-500/10"
          />
          <div className="flex-1 min-w-0">
            <span className="block text-xs font-bold text-slate-900 dark:text-white truncate">
              {user.name} {user.surname}
            </span>
            <span className="block text-[10px] text-slate-500 dark:text-slate-400 truncate">
              {user.department || 'Öğrenci'}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <button
          onClick={logout}
          className="flex items-center gap-2.5 w-full px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-950/20 rounded-lg transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Oturumu Kapat</span>
        </button>
      </div>
    </aside>
  );
}
