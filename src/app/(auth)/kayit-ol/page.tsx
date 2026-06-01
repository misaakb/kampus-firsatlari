'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Link from 'next/link';

export default function KayitOlPage() {
  const [name, setName] = useState('');
  const [surname, setSurname] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { register, user } = useAuth();
  const router = useRouter();

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      router.push('/profil'); // Redirect straight to the profile page to choose interest tags!
    }
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Şifreler eşleşmiyor.');
      return;
    }

    if (password.length < 6) {
      setError('Şifre en az 6 karakter olmalıdır.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await register(name, surname, email, password);
      if (res.success) {
        // Redirect directly to the profile setup wizard!
        router.push('/profil');
      } else {
        setError(res.error || 'Kayıt işlemi başarısız.');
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

      <div className="w-full max-w-md z-10 py-8">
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
            Yeni nesil üniversite fırsatları ve akıllı öneri topluluğu.
          </p>
        </div>

        {/* Auth Card */}
        <div className="glass-panel p-8 rounded-2xl border border-white/5 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-brand-500 to-transparent" />
          
          <h2 className="text-xl font-bold font-heading mb-2 text-white">Yeni Hesap Oluşturun</h2>
          <p className="text-xs text-slate-400 mb-6">Aramıza katılın ve kampüs hayatınızı zenginleştirin.</p>

          {error && (
            <div className="p-3 mb-4 rounded-lg bg-red-950/50 border border-red-500/30 text-xs text-red-400 font-medium flex items-center gap-2">
              <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Ad"
                type="text"
                placeholder="Can"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="bg-slate-900/60 border-slate-800 text-white placeholder-slate-600 focus:border-brand-500"
              />
              <Input
                label="Soyad"
                type="text"
                placeholder="Yılmaz"
                value={surname}
                onChange={(e) => setSurname(e.target.value)}
                required
                className="bg-slate-900/60 border-slate-800 text-white placeholder-slate-600 focus:border-brand-500"
              />
            </div>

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
              helperText="En az 6 karakter olmalıdır."
            />

            <Input
              label="Şifre Tekrar"
              type="password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="bg-slate-900/60 border-slate-800 text-white placeholder-slate-600 focus:border-brand-500"
            />

            <Button
              type="submit"
              variant="primary"
              isLoading={isLoading}
              className="w-full py-2.5 font-bold mt-4"
            >
              Hesap Oluştur ve Başla
            </Button>
          </form>
        </div>

        <p className="text-center mt-6 text-xs text-slate-400">
          Zaten hesabınız var mı?{' '}
          <Link href="/giris-yap" className="text-brand-400 hover:text-brand-300 font-bold transition-colors">
            Giriş Yapın
          </Link>
        </p>
      </div>
    </div>
  );
}
