'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/auth-context';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Sparkles, 
  MapPin, 
  Calendar as CalendarIcon, 
  Clock, 
  ArrowRight,
  Sliders,
  Heart,
  HelpCircle,
  HelpCircle as InfoIcon
} from 'lucide-react';
import Link from 'next/link';

interface RecommendedOpportunity {
  id: string;
  title: string;
  description: string;
  type: string;
  location?: string;
  startDate?: string;
  deadline?: string;
  sourceName?: string;
  imageUrl?: string;
  matchScore: number;
  matchCount: number;
  tags: { name: string; slug: string }[];
}

export default function SanaOzelPage() {
  const { user, toggleBookmark } = useAuth();
  const [recommendations, setRecommendations] = useState<RecommendedOpportunity[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRecommendations = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const res = await fetch(`/api/opportunities/recommendations?userId=${user.id}`);
      const data = await res.json();
      if (res.ok && data.recommendations) {
        setRecommendations(data.recommendations);
      }
    } catch (err) {
      console.error('Failed to fetch personalized recommendations', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, [user?.id]);

  const getLocalizedType = (type: string) => {
    const types: Record<string, string> = {
      ANNOUNCEMENT: 'Duyuru',
      EVENT: 'Etkinlik',
      CLUB_ACTIVITY: 'Kulüp Faaliyeti',
      SCHOLARSHIP: 'Burs Fırsatı',
      INTERNSHIP: 'Staj İlanı',
      ERASMUS: 'Erasmus+ Duyurusu',
      VOLUNTEER: 'Gönüllülük',
      COMPETITION: 'Yarışma',
      ACADEMIC: 'Akademik Duyuru',
      CULTURAL: 'Kültür & Sanat',
    };
    return types[type] || 'Fırsat';
  };

  const getBadgeVariant = (type: string): any => {
    const variants: Record<string, string> = {
      ANNOUNCEMENT: 'duyuru',
      EVENT: 'etkinlik',
      CLUB_ACTIVITY: 'etkinlik',
      SCHOLARSHIP: 'burs',
      INTERNSHIP: 'staj',
      ERASMUS: 'erasmus',
      VOLUNTEER: 'gonullu',
      COMPETITION: 'yarisma',
      ACADEMIC: 'default',
      CULTURAL: 'accent',
    };
    return variants[type] || 'default';
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('tr-TR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  if (!user) return null;

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto pb-12">
      {/* Explanation Banner */}
      <div className="glass-panel p-6 rounded-2xl border border-brand-500/10 shadow-md relative overflow-hidden flex flex-col sm:flex-row gap-5 items-start sm:items-center justify-between">
        <div className="absolute top-0 right-0 h-32 w-32 bg-brand-500/5 rounded-full blur-2xl pointer-events-none" />
        <div className="flex gap-4 items-start">
          <span className="h-10 w-10 rounded-xl bg-gradient-to-tr from-brand-600 to-fuchsia-500 flex items-center justify-center text-white shrink-0 shadow-lg shadow-brand-500/20">
            <Sparkles className="w-5 h-5" />
          </span>
          <div>
            <h3 className="font-heading font-extrabold text-base text-slate-900 dark:text-white">
              Eşleştirme Motoru Aktif! 🎯
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
              Sana Özel sayfası, seçtiğin ilgi alanları (<span className="text-brand-600 dark:text-brand-400 font-bold">{user.interests.length} adet etiket</span>) ve akademik bölümün olan <span className="font-bold">{user.department || 'Bilgisayar Mühendisliği'}</span> ile veri havuzumuzdaki fırsatları Jaccard benzerlik katsayısı kullanarak gerçek zamanlı sıralar.
            </p>
          </div>
        </div>

        <Link href="/profil" className="shrink-0">
          <Button variant="glass" size="sm" className="font-bold flex items-center gap-2 border cursor-pointer">
            <Sliders className="w-3.5 h-3.5" />
            <span>Tercihleri Düzenle</span>
          </Button>
        </Link>
      </div>

      {/* Grid of Results */}
      {loading ? (
        <div className="flex flex-col justify-center items-center py-40">
          <svg className="animate-spin h-8 w-8 text-brand-500 mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span className="text-xs text-slate-400">Yapay Zeka skorları hesaplanıyor...</span>
        </div>
      ) : recommendations.length === 0 ? (
        <div className="text-center py-24 bg-white/40 dark:bg-slate-900/20 border border-dashed border-gray-300 dark:border-slate-800 rounded-2xl max-w-xl mx-auto w-full">
          <Sparkles className="w-8 h-8 text-brand-400/50 mx-auto mb-3 animate-pulse" />
          <p className="text-sm text-slate-500 dark:text-slate-400 font-bold">Profilinizle eşleşen fırsat bulunamadı.</p>
          <p className="text-xs text-slate-400 mt-1 mb-6">
            Önerilerin listelenmesi için profilinizden en az 3 adet ilgi alanı etiketi seçtiğinizden emin olun.
          </p>
          <Link href="/profil">
            <Button size="sm" className="font-bold">Etiketleri Şimdi Seç</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {recommendations.map(opp => {
            const isBookmarked = user.bookmarks.includes(opp.id);
            return (
              <Card key={opp.id} className="group relative flex flex-col justify-between h-[360px] border border-brand-500/10 shadow-md">
                <div className="relative h-40 w-full overflow-hidden shrink-0">
                  <img 
                    src={opp.imageUrl || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=500'} 
                    alt={opp.title} 
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  
                  {/* Match percentage float indicator */}
                  <span className="absolute top-3 left-3 bg-brand-600/90 backdrop-blur-sm text-white text-[10px] font-extrabold px-2.5 py-1 rounded-lg border border-brand-400/30 flex items-center gap-1 shadow-md shadow-brand-600/20">
                    <Sparkles className="w-3 h-3 text-brand-300 animate-pulse" />
                    <span>%{opp.matchScore} Uyumlu</span>
                  </span>

                  {/* Bookmark float button */}
                  <button
                    onClick={() => toggleBookmark(opp.id)}
                    className={`absolute top-3 right-3 p-2 rounded-lg backdrop-blur-md transition-all shadow-md cursor-pointer ${
                      isBookmarked 
                        ? 'bg-rose-500 text-white' 
                        : 'bg-black/40 text-white hover:bg-black/60'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-white' : ''}`} />
                  </button>
                  
                  <div className="absolute bottom-3 left-3 flex flex-wrap gap-1.5">
                    <Badge variant={getBadgeVariant(opp.type)}>
                      {getLocalizedType(opp.type)}
                    </Badge>
                  </div>
                </div>

                <CardHeader className="p-4 flex-1">
                  <CardTitle className="text-sm font-bold line-clamp-2 leading-tight group-hover:text-brand-500 dark:group-hover:text-brand-400 transition-colors">
                    {opp.title}
                  </CardTitle>
                  <CardDescription className="text-xs line-clamp-2 mt-1">
                    {opp.description}
                  </CardDescription>
                </CardHeader>

                <CardContent className="p-4 pt-0 shrink-0">
                  {/* Meta info row */}
                  <div className="flex flex-col gap-1 text-[11px] text-slate-400 mt-2">
                    {opp.location && (
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-500" />
                        <span className="truncate">{opp.location}</span>
                      </div>
                    )}
                    {opp.startDate ? (
                      <div className="flex items-center gap-1">
                        <CalendarIcon className="w-3 h-3 text-slate-500" />
                        <span>Tarih: {formatDate(opp.startDate)}</span>
                      </div>
                    ) : opp.deadline ? (
                      <div className="flex items-center gap-1 text-amber-500 font-medium">
                        <Clock className="w-3 h-3" />
                        <span>Son Başvuru: {formatDate(opp.deadline)}</span>
                      </div>
                    ) : null}
                  </div>
                </CardContent>

                <div className="p-4 pt-0 shrink-0 border-t border-gray-100/50 dark:border-slate-800/30 flex justify-between items-center h-12">
                  <span className="text-[10px] font-bold text-slate-400 truncate max-w-[120px]">
                    {opp.sourceName || 'Kampüs'}
                  </span>
                  <Link href={`/firsat/${opp.id}`}>
                    <span className="text-[11px] font-bold text-brand-600 dark:text-brand-400 hover:text-brand-500 flex items-center gap-1 cursor-pointer">
                      Detayları Gör <ArrowRight className="w-3 h-3" />
                    </span>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
