'use client';

import React, { useState } from 'react';
import { useTheme } from '@/context/theme-context';
import { useAuth } from '@/context/auth-context';
import { Sun, Moon, Bell, Sparkles } from 'lucide-react';
import { usePathname } from 'next/navigation';

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const pathname = usePathname();
  const [showNotifications, setShowNotifications] = useState(false);

  if (!user) return null;

  // Map route pathnames to beautiful Turkish page titles
  const getPageTitle = () => {
    if (pathname.includes('/ana-sayfa')) return 'Kampüs Ana Sayfası';
    if (pathname.includes('/kesfet')) return 'Akıllı Keşif Hub\'ı';
    if (pathname.includes('/sana-ozel')) return 'Sana Özel Fırsatlar';
    if (pathname.includes('/ajanda')) return 'Kampüs Ajandası';
    if (pathname.includes('/profil')) return 'Profil ve İlgi Alanları';
    if (pathname.includes('/yonetim')) return 'Yönetici & Moderatör Paneli';
    if (pathname.includes('/firsat/')) return 'Fırsat Detayları';
    return 'KampüsFırsatları';
  };

  const notifications = [
    {
      id: '1',
      title: 'Yeni Erasmus Duyurusu 🌍',
      description: 'Erasmus+ hareketliliği başvuruları açıldı! Kriterleri inceliyor musun?',
      time: '10 dakika önce',
      unread: true,
    },
    {
      id: '2',
      title: 'Hackathon Başvurusu Yaklaşıyor! 💻',
      description: 'Yapay Zeka Fikirler Hackathonu son katılım tarihi yaklaşıyor. Takımını kurdun mu?',
      time: '2 saat önce',
      unread: true,
    },
    {
      id: '3',
      title: 'Profil Eşleşmesi Başarılı! ✨',
      description: 'Yazılım Geliştirme ilginize uygun 2 yeni kariyer fırsatı eklendi.',
      time: 'Dün',
      unread: false,
    }
  ];

  const unreadCount = notifications.filter(n => n.unread).length;

  return (
    <header className="h-16 shrink-0 glass-panel border-b border-gray-100/50 dark:border-slate-800/30 sticky top-0 z-10 px-8 flex items-center justify-between text-slate-800 dark:text-slate-200">
      {/* Page Title */}
      <div className="flex items-center gap-3">
        <h1 className="font-heading font-extrabold text-base tracking-tight text-slate-900 dark:text-white">
          {getPageTitle()}
        </h1>
        {pathname.includes('/sana-ozel') && (
          <span className="flex items-center gap-1 bg-brand-500/10 text-brand-600 dark:text-brand-400 text-[10px] px-2 py-0.5 rounded-full font-bold">
            <Sparkles className="w-2.5 h-2.5" /> AI Uyumlu
          </span>
        )}
      </div>

      {/* Control Tools */}
      <div className="flex items-center gap-4 relative">
        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg text-slate-500 hover:text-brand-500 hover:bg-gray-100 dark:text-slate-400 dark:hover:text-brand-400 dark:hover:bg-slate-900/60 cursor-pointer transition-colors"
          title={theme === 'dark' ? 'Açık Mod' : 'Karanlık Mod'}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Notifications Icon with dropdown trigger */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-lg text-slate-500 hover:text-brand-500 hover:bg-gray-100 dark:text-slate-400 dark:hover:text-brand-400 dark:hover:bg-slate-900/60 cursor-pointer transition-colors relative"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-brand-500 ring-2 ring-white dark:ring-slate-950 animate-pulse" />
            )}
          </button>

          {/* Notifications Dropdown Tray */}
          {showNotifications && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setShowNotifications(false)} />
              <div className="absolute right-0 mt-2 w-80 glass-panel border border-gray-200 dark:border-slate-800 rounded-xl shadow-xl z-40 p-4 animate-float select-none text-slate-800 dark:text-slate-200">
                <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-slate-800">
                  <span className="font-heading font-bold text-sm">Bildirimler</span>
                  <span className="text-[10px] bg-brand-500/10 text-brand-600 dark:text-brand-400 px-1.5 py-0.5 rounded font-extrabold">
                    {unreadCount} Yeni
                  </span>
                </div>
                
                <div className="flex flex-col gap-3 py-3 max-h-64 overflow-y-auto">
                  {notifications.map(n => (
                    <div key={n.id} className="flex gap-2.5 text-xs p-1.5 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-900/40 transition-colors">
                      <div className="mt-0.5">
                        {n.unread ? (
                          <div className="h-1.5 w-1.5 rounded-full bg-brand-500 mt-1" />
                        ) : (
                          <div className="h-1.5 w-1.5 rounded-full bg-gray-300 dark:bg-slate-700 mt-1" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="block font-bold text-slate-900 dark:text-white truncate">
                          {n.title}
                        </span>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5">
                          {n.description}
                        </p>
                        <span className="block text-[9px] text-slate-400 dark:text-slate-600 mt-1.5">
                          {n.time}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Mini Profile Indicator */}
        <div className="h-5 w-[1px] bg-gray-200 dark:bg-slate-800" />
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 hidden sm:inline">
          {user.university}
        </span>
      </div>
    </header>
  );
}
