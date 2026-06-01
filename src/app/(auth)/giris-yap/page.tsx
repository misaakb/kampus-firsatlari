'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Link from 'next/link';

export default function GirisYapPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login, user } = useAuth();
  const router = useRouter();

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      router.push('/ana-sayfa');
    }
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const res = await login(email, password);
      if (res.success) {
        router.push('/ana-sayfa');
      } else {
        setError(res.error || 'Geçersiz e-posta veya şifre.');
      }
    } catch (err) {
      setError('Bağlantı hatası oluştu.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-center items-center px-4 relative overflow-hidden bg-slate-950 text-white min-h-screen">
      {/* Dynamic Background Blurs */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-brand-600/20 blur-[100px] animate-pulse-subtle pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 rounded-full bg-fuchsia-600/10 blur-[120px] animate-pulse-subtle pointer-events-none" />

      <div className="w-full max-w-md z-10">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-3">
            <span className="h-10 w-10 rounded-xl bg-gradient-to-tr from-brand-600 to-fuchsia-500 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-brand-500/20">
              K
            </span>
            <span className="font-heading font-bold text-2xl tracking-tight bg-gradient-to-r from-white via-gray-100 to-gray-300 bg-clip-text text-transparent">
              Kampüs<span className="text-brand-400">Fırsatları</span>
            </span>
          </Link>
          <p className="text-xs text-slate-400 font-medium">
            Kütahya Dumlupınar Üniversitesi ve ötesi için tek pencere.
          </p>
        </div>

        {/* Auth Card */}
        <div className="glass-panel p-8 rounded-2xl border border-white/5 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-brand-500 to-transparent" />
          
          <h2 className="text-xl font-bold font-heading mb-2 text-white">Hesabınıza Giriş Yapın</h2>
          <p className="text-xs text-slate-400 mb-6">Kampüsteki tüm fırsatları yakalamaya hazır mısınız?</p>

          {error && (
            <div className="p-3 mb-4 rounded-lg bg-red-950/50 border border-red-500/30 text-xs text-red-400 font-medium flex items-center gap-2">
              <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input
              label="E-posta Adresi"
              type="email"
              placeholder="ogrenci@dpu.edu.tr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="bg-slate-900/60 border-slate-800 text-white placeholder-slate-600 focus:border-brand-500"
            />

            <Input
              label="Şifre"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="bg-slate-900/60 border-slate-800 text-white placeholder-slate-600 focus:border-brand-500"
            />

            <div className="flex justify-between items-center text-xs mt-1">
              <label className="flex items-center gap-2 text-slate-400 cursor-pointer select-none">
                <input type="checkbox" className="rounded bg-slate-900 border-slate-800 text-brand-600 focus:ring-brand-500" />
                Beni Hatırla
              </label>
              <a href="#" className="text-brand-400 hover:text-brand-300 font-medium">Şifremi Unuttum</a>
            </div>

            <Button
              type="submit"
              variant="primary"
              isLoading={isLoading}
              className="w-full py-2.5 font-bold mt-4"
            >
              Giriş Yap
            </Button>
          </form>

          {/* Test Users Quick Access Info */}
          <div className="mt-6 pt-5 border-t border-white/5 text-[11px] text-slate-500">
            <span className="font-semibold text-slate-400 block mb-1">Hızlı Test Oturumları:</span>
            <ul className="flex flex-col gap-1.5 list-disc pl-3">
              <li>Öğrenci: <code className="text-brand-300">ogrenci@dpu.edu.tr</code> (Şifre: <code className="text-brand-300">123456</code>)</li>
              <li>Kulüp Yöneticisi: <code className="text-brand-300">kulup.yazilim@dpu.edu.tr</code> (Şifre: <code className="text-brand-300">123456</code>)</li>
            </ul>
          </div>
        </div>

        <p className="text-center mt-6 text-xs text-slate-400">
          Hesabınız yok mu?{' '}
          <Link href="/kayit-ol" className="text-brand-400 hover:text-brand-300 font-bold transition-colors">
            Hemen Kayıt Olun
          </Link>
        </p>
      </div>
    </div>
  );
}
