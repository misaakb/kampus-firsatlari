'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/auth-context';
import { useTheme } from '@/context/theme-context';
import { 
  Sparkles, 
  Compass, 
  Calendar, 
  ShieldCheck, 
  ArrowRight,
  Sun,
  Moon,
  Rss,
  MapPin,
  Cpu
} from 'lucide-react';

export default function MarketingLandingPage() {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="flex-1 flex flex-col bg-slate-950 text-white min-h-screen relative overflow-hidden font-sans">
      {/* Background gradients */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] rounded-full bg-brand-600/10 blur-[150px] animate-pulse-subtle pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-[500px] h-[500px] rounded-full bg-fuchsia-600/10 blur-[120px] animate-pulse-subtle pointer-events-none" />

      {/* Navbar header */}
      <header className="h-20 max-w-7xl mx-auto w-full px-6 md:px-12 flex items-center justify-between border-b border-white/5 z-20">
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 rounded-lg bg-gradient-to-tr from-brand-600 to-fuchsia-500 flex items-center justify-center text-white font-bold text-lg shadow-md shadow-brand-500/20">
            K
          </span>
          <span className="font-heading font-bold text-xl tracking-tight">
            Kampüs<span className="text-brand-400 font-extrabold">Fırsatları</span>
          </span>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
          </button>
          
          {user ? (
            <Link href="/ana-sayfa">
              <span className="inline-flex items-center gap-1.5 bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold px-4 py-2 rounded-lg transition-all shadow-md shadow-brand-500/20 cursor-pointer">
                Paneline Git <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          ) : (
            <>
              <Link href="/giris-yap" className="text-xs font-bold text-slate-300 hover:text-white transition-colors px-3 py-2">
                Giriş Yap
              </Link>
              <Link href="/kayit-ol">
                <span className="inline-flex items-center bg-white hover:bg-slate-100 text-slate-950 text-xs font-bold px-4 py-2 rounded-lg transition-all shadow-md shadow-white/10 cursor-pointer">
                  Kayıt Ol
                </span>
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="flex-1 max-w-7xl mx-auto w-full px-6 md:px-12 flex flex-col justify-center items-center text-center z-10 py-16 md:py-24">
        {/* Floating Tag */}
        <div className="inline-flex items-center gap-1.5 bg-brand-500/10 border border-brand-500/20 px-3 py-1 rounded-full text-xs text-brand-400 font-semibold mb-6 animate-float">
          <Sparkles className="w-3.5 h-3.5" /> Kütahya Dumlupınar Üniversitesi Odaklı MVP Lansmanı
        </div>

        {/* Main Title */}
        <h1 className="font-heading font-extrabold text-4xl md:text-6xl tracking-tight max-w-4xl leading-[1.1] mb-6">
          Kampüs Hayatındaki Tüm Fırsatlar{' '}
          <span className="bg-gradient-to-r from-brand-400 via-fuchsia-400 to-indigo-400 bg-clip-text text-transparent">
            Tek Bir Pencerede.
          </span>
        </h1>

        {/* Subtitle description */}
        <p className="text-slate-400 font-medium text-sm md:text-lg max-w-2xl leading-relaxed mb-10">
          Erasmus duyuruları, staj imkanları, öğrenci kulübü etkinlikleri, belediye şenlikleri ve burs ilanları... scattered sitelerden otomatik taranır, ilgi alanlarına göre yapay zekayla sıralanır.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 mb-16 justify-center items-center w-full max-w-xs sm:max-w-md">
          {user ? (
            <Link href="/ana-sayfa" className="w-full sm:w-auto">
              <span className="w-full sm:w-auto inline-flex justify-center items-center gap-2 bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 text-white font-bold px-6 py-3 rounded-xl transition-all shadow-lg shadow-brand-500/20 cursor-pointer">
                Öğrenci Paneline Giriş Yap <ArrowRight className="w-4 h-4" />
              </span>
            </Link>
          ) : (
            <>
              <Link href="/kayit-ol" className="w-full sm:w-auto">
                <span className="w-full sm:w-auto inline-flex justify-center items-center gap-2 bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 text-white font-bold px-6 py-3 rounded-xl transition-all shadow-lg shadow-brand-500/20 cursor-pointer">
                  Hemen Ücretsiz Katıl <ArrowRight className="w-4 h-4" />
                </span>
              </Link>
              <Link href="/giris-yap" className="w-full sm:w-auto">
                <span className="w-full sm:w-auto inline-flex justify-center items-center gap-2 bg-white/5 hover:bg-white/10 text-white font-bold px-6 py-3 border border-white/10 rounded-xl transition-all cursor-pointer">
                  Hızlı Giriş Yap
                </span>
              </Link>
            </>
          )}
        </div>

        {/* Features Grid Showcase */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 w-full mt-8 max-w-5xl text-left">
          {/* Card 1 */}
          <div className="glass-panel p-6 rounded-2xl border border-white/5 relative overflow-hidden">
            <div className="h-10 w-10 rounded-lg bg-brand-500/10 flex items-center justify-center text-brand-400 mb-4">
              <Rss className="w-5 h-5" />
            </div>
            <h3 className="font-heading font-bold text-sm mb-2 text-white">Akıllı Scraper Motoru</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              DPÜ Rektörlüğü, SKS, akademik birimler ve kulüp duyurularını her saat taze biçimde tarar ve normalize eder.
            </p>
          </div>

          {/* Card 2 */}
          <div className="glass-panel p-6 rounded-2xl border border-white/5 relative overflow-hidden">
            <div className="h-10 w-10 rounded-lg bg-fuchsia-500/10 flex items-center justify-center text-fuchsia-400 mb-4">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="font-heading font-bold text-sm mb-2 text-white">Kişiselleştirilmiş Eşleşme</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Bölümünüz, sınıfınız ve ilgi alanınızla eşleşen etkinlikler en üstte listelenir; gereksiz bilgi gürültüsü son bulur.
            </p>
          </div>

          {/* Card 3 */}
          <div className="glass-panel p-6 rounded-2xl border border-white/5 relative overflow-hidden">
            <div className="h-10 w-10 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 mb-4">
              <Calendar className="w-5 h-5" />
            </div>
            <h3 className="font-heading font-bold text-sm mb-2 text-white">Merkezi Kampüs Ajandası</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Kaydettiğiniz ve katılacağınız tüm kariyer, burs ve kulüp programlarını tek bir takvim üzerinden iCal ile telefonunuza aktarın.
            </p>
          </div>

          {/* Card 4 */}
          <div className="glass-panel p-6 rounded-2xl border border-white/5 relative overflow-hidden">
            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400 mb-4">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-heading font-bold text-sm mb-2 text-white">Kulüp Yönetim Modülü</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Verified kulüp başkanları kendi etkinliklerini yayınlayarak rektörlük onay mekanizması üzerinden doğrudan binlerce öğrenciye ulaştırabilir.
            </p>
          </div>
        </div>
      </section>

      {/* Footer copyright */}
      <footer className="h-16 text-center text-slate-600 text-xs flex justify-center items-center border-t border-white/5 max-w-7xl mx-auto w-full z-20">
        © 2026 KampüsFırsatları. Tüm Hakları Saklıdır. Kütahya Dumlupınar Üniversitesi öğrencileri için sevgiyle geliştirildi. 🇹🇷
      </footer>
    </div>
  );
}
