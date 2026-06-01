'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Sparkles, Save, GraduationCap, CheckCircle2, Tag } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface TagItem {
  id: string;
  name: string;
  slug: string;
  category: string;
}

export default function ProfilPage() {
  const { user, updateProfile } = useAuth();
  const router = useRouter();
  const [university, setUniversity] = useState('');
  const [department, setDepartment] = useState('');
  const [grade, setGrade] = useState(1);
  const [bio, setBio] = useState('');
  const [allTags, setAllTags] = useState<TagItem[]>([]);
  const [selectedTagSlugs, setSelectedTagSlugs] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Pre-populate fields on load
  useEffect(() => {
    if (user) {
      setUniversity(user.university || 'Kütahya Dumlupınar Üniversitesi');
      setDepartment(user.department || '');
      setGrade(user.grade || 1);
      setBio(user.bio || '');
      setSelectedTagSlugs(user.interests.map(t => t.slug));
    }
  }, [user]);

  // Fetch all available tags
  useEffect(() => {
    const fetchTags = async () => {
      try {
        const res = await fetch('/api/tags');
        const data = await res.json();
        if (res.ok && data.tags) {
          setAllTags(data.tags);
        }
      } catch (err) {
        console.error('Failed to fetch interest tags', err);
      }
    };
    fetchTags();
  }, []);

  const handleTagToggle = (slug: string) => {
    if (selectedTagSlugs.includes(slug)) {
      setSelectedTagSlugs(selectedTagSlugs.filter(s => s !== slug));
    } else {
      setSelectedTagSlugs([...selectedTagSlugs, slug]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setIsLoading(true);

    try {
      const res = await updateProfile({
        university,
        department,
        grade,
        bio,
        interestSlugs: selectedTagSlugs,
      });

      if (res.success) {
        setSuccessMsg('Profiliniz ve ilgi alanlarınız başarıyla kaydedildi! 🎉');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setErrorMsg(res.error || 'Kaydetme işlemi başarısız.');
      }
    } catch (err) {
      setErrorMsg('Bağlantı hatası oluştu.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) return null;

  // Group tags by category
  const categories = Array.from(new Set(allTags.map(t => t.category)));

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-8 pb-12">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold font-heading text-slate-900 dark:text-white">
          Profil ve İlgi Alanları Sihirbazı 🎓
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
          Akademik bilgilerinizi doldurun ve ilgi duyduğunuz etiketleri seçerek akıllı önerileri etkinleştirin.
        </p>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40 text-sm text-emerald-800 dark:text-emerald-400 font-medium flex items-center justify-between gap-3 shadow-sm animate-pulse-subtle">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{successMsg}</span>
          </div>
          <Button 
            onClick={() => router.push('/ana-sayfa')} 
            variant="glass" 
            size="sm" 
            className="font-bold border border-emerald-500/20 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10 cursor-pointer"
          >
            Öğrenci Paneline Geç
          </Button>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-950/50 border border-red-500/30 text-sm text-red-400 font-medium flex items-center gap-2">
          <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-8">
        
        {/* Step 1: Academic details */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2 text-brand-600 dark:text-brand-400">
              <GraduationCap className="w-5 h-5" />
              <CardTitle>Akademik Bilgiler</CardTitle>
            </div>
            <CardDescription>
              Fırsat önerilerimizi bölümünüze göre optimize edebilmemiz için bilgilerinizi güncel tutun.
            </CardDescription>
          </CardHeader>
          
          <CardContent className="flex flex-col gap-5">
            <Input
              label="Üniversite"
              type="text"
              value={university}
              onChange={(e) => setUniversity(e.target.value)}
              placeholder="Üniversite adınızı yazın..."
              required
              className="bg-white dark:bg-slate-950"
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <Input
                  label="Bölüm"
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="Örn: Bilgisayar Mühendisliği"
                  required
                  className="bg-white dark:bg-slate-950"
                  helperText="Önerileri özelleştirmek için kritik bir alandır."
                />
              </div>

              <div className="flex flex-col gap-1.5 w-full">
                <label className="text-xs font-semibold text-gray-700 dark:text-slate-300 ml-1">
                  Sınıf
                </label>
                <select
                  value={grade}
                  onChange={(e) => setGrade(parseInt(e.target.value))}
                  className="px-3 py-2 text-sm rounded-lg bg-white dark:bg-slate-950 border border-gray-300 dark:border-slate-800 focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 text-gray-900 dark:text-white focus:outline-none transition-all duration-200"
                >
                  <option value={1}>1. Sınıf</option>
                  <option value={2}>2. Sınıf</option>
                  <option value={3}>3. Sınıf</option>
                  <option value={4}>4. Sınıf</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-1.5 w-full">
              <label className="text-xs font-semibold text-gray-700 dark:text-slate-300 ml-1">
                Kısa Biyografi
              </label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Örn: Yapay zeka ve yazılımla ilgilenen, kariyerine yön vermek isteyen bir lisans öğrencisiyim."
                rows={3}
                className="px-3 py-2 text-sm rounded-lg bg-white dark:bg-slate-950 border border-gray-300 dark:border-slate-800 focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-600 focus:outline-none transition-all duration-200 resize-none"
              />
            </div>
          </CardContent>
        </Card>

        {/* Step 2: Interest tags selector */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2 text-brand-600 dark:text-brand-400">
              <Tag className="w-4.5 h-4.5" />
              <CardTitle>İlgi Alanı Seçim Grid\'i</CardTitle>
            </div>
            <CardDescription>
              İlgi duyduğunuz konuları seçin. Yapay zeka puanlama algoritmamız bu seçimlerle tam uyumlu fırsatları "Sana Özel" sayfanızda listeleyecektir (En az 3 etiket tavsiye edilir).
            </CardDescription>
          </CardHeader>
          
          <CardContent className="flex flex-col gap-6">
            {allTags.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-400">
                Yükleniyor...
              </div>
            ) : (
              categories.map(category => {
                const categoryTags = allTags.filter(t => t.category === category);
                return (
                  <div key={category} className="flex flex-col gap-2.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">
                      {category}
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {categoryTags.map(tag => {
                        const selected = selectedTagSlugs.includes(tag.slug);
                        return (
                          <button
                            key={tag.id}
                            type="button"
                            onClick={() => handleTagToggle(tag.slug)}
                            className={`p-3 text-xs font-semibold rounded-xl text-left border cursor-pointer select-none transition-all flex items-center justify-between group ${
                              selected
                                ? 'bg-gradient-to-tr from-brand-600/10 to-brand-500/20 text-brand-600 dark:text-brand-400 border-brand-500/50 shadow-sm shadow-brand-500/5'
                                : 'bg-white/40 border-gray-200 text-slate-600 hover:border-slate-300 dark:bg-slate-900/40 dark:border-slate-800 dark:text-slate-400 dark:hover:border-slate-700'
                            }`}
                          >
                            <span className="truncate">#{tag.name}</span>
                            {selected && (
                              <CheckCircle2 className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* Action Button */}
        <div className="flex justify-end gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push('/ana-sayfa')}
            className="font-bold cursor-pointer"
          >
            Vazgeç
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={isLoading}
            className="font-bold flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Profilimi Kaydet</span>
          </Button>
        </div>
      </form>
    </div>
  );
}
