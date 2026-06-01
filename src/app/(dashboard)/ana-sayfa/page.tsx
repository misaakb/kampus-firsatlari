'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/auth-context';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Sparkles, 
  Bookmark, 
  MapPin, 
  Calendar as CalendarIcon, 
  TrendingUp, 
  Heart,
  RefreshCw,
  Clock,
  ArrowRight,
  BookmarkCheck,
  ExternalLink
} from 'lucide-react';
import Link from 'next/link';

interface Opportunity {
  id: string;
  title: string;
  description: string;
  type: string;
  location?: string;
  startDate?: string;
  deadline?: string;
  sourceName?: string;
  sourceUrl?: string;
  imageUrl?: string;
  tags: { name: string; slug: string }[];
}

export default function AnaSayfa() {
  const { user, toggleBookmark } = useAuth();
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [scraperLoading, setScraperLoading] = useState(false);
  const [scraperMessage, setScraperMessage] = useState('');

  const fetchOpportunities = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/opportunities?limit=8');
      const data = await res.json();
      if (res.ok && data.opportunities) {
        setOpportunities(data.opportunities);
      }
    } catch (err) {
      console.error('Failed to fetch dashboard opportunities', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOpportunities();
  }, []);

  const handleRunScraper = async () => {
    try {
      setScraperLoading(true);
      setScraperMessage('');
      const res = await fetch('/api/scraper/run', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        setScraperMessage(`Başarılı! ${data.announcementsAdded} duyuru, ${data.eventsAdded} etkinlik eklendi.`);
        fetchOpportunities(); // Reload
      } else {
        setScraperMessage('Senkronizasyon başarısız.');
      }
    } catch (err) {
      setScraperMessage('Bağlantı hatası oluştu.');
    } finally {
      setScraperLoading(false);
      setTimeout(() => setScraperMessage(''), 5000);
    }
  };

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

  // Personalized recommendations based on Jaccard Match (Preview)
  const recommendations = opportunities
    .map(opp => {
      // Calculate score based on tag matches
      const userTagSlugs = user.interests.map(i => i.slug);
      const oppTagSlugs = opp.tags.map(t => t.slug);
      const matches = oppTagSlugs.filter(slug => userTagSlugs.includes(slug));
      
      let score = matches.length * 3;
      if (user.department && opp.description.toLowerCase().includes(user.department.toLowerCase().split(' ')[0])) {
        score += 5; // department keyword match
      }
      return { ...opp, score };
    })
    .filter(opp => opp.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  return (
    <div className="flex flex-col gap-8">
      {/* Greeting Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold font-heading text-slate-900 dark:text-white">
            Merhaba, {user.name}! 👋
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
            Bugün kampüste senin için yepyeni gelişmeler var.
          </p>
        </div>
        
        {/* Scraper Sync Action Card */}
        <div className="flex items-center gap-3">
          {scraperMessage && (
            <span className="text-xs text-brand-600 dark:text-brand-400 font-bold bg-brand-500/10 px-3 py-1.5 rounded-lg border border-brand-500/10 animate-pulse">
              {scraperMessage}
            </span>
          )}
          <Button
            onClick={handleRunScraper}
            variant="glass"
            isLoading={scraperLoading}
            className="font-bold flex items-center gap-2 cursor-pointer shadow-sm border"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${scraperLoading ? 'animate-spin' : ''}`} />
            <span>Canlı Verileri Çek</span>
          </Button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="hover:scale-[1.01] transition-transform">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription className="font-semibold text-slate-400">Toplam Fırsatlar</CardDescription>
            <TrendingUp className="w-4 h-4 text-brand-500" />
          </CardHeader>
          <CardContent>
            <span className="text-2xl font-extrabold text-slate-900 dark:text-white">{opportunities.length}</span>
            <p className="text-[10px] text-slate-400 mt-1">DPÜ ve Kütahya kaynaklı aktif fırsatlar</p>
          </CardContent>
        </Card>

        <Card className="hover:scale-[1.01] transition-transform">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription className="font-semibold text-slate-400">Favorilerim</CardDescription>
            <Heart className="w-4 h-4 text-rose-500 fill-rose-500/10" />
          </CardHeader>
          <CardContent>
            <span className="text-2xl font-extrabold text-slate-900 dark:text-white">{user.bookmarks.length}</span>
            <p className="text-[10px] text-slate-400 mt-1">Kaydettiğin ve takip ettiğin ilanlar</p>
          </CardContent>
        </Card>

        <Card className="hover:scale-[1.01] transition-transform">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription className="font-semibold text-slate-400">İlgi Alanlarım</CardDescription>
            <Sparkles className="w-4 h-4 text-fuchsia-500" />
          </CardHeader>
          <CardContent>
            <span className="text-2xl font-extrabold text-slate-900 dark:text-white">{user.interests.length}</span>
            <p className="text-[10px] text-slate-400 mt-1">Sana özel tavsiyeler için seçilen etiketler</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Recent Opportunities */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="flex items-center justify-between border-b border-gray-100 dark:border-slate-800 pb-3">
            <h3 className="font-heading font-extrabold text-lg text-slate-900 dark:text-white">
              Son Eklenen Fırsatlar
            </h3>
            <Link href="/kesfet" className="text-xs text-brand-600 dark:text-brand-400 font-bold hover:underline flex items-center gap-1">
              Hepsini Gör <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {loading ? (
            <div className="flex flex-col justify-center items-center py-20">
              <svg className="animate-spin h-6 w-6 text-brand-500 mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span className="text-xs text-slate-400">Veriler yükleniyor...</span>
            </div>
          ) : opportunities.length === 0 ? (
            <div className="text-center py-20 bg-white/40 dark:bg-slate-900/20 border border-dashed border-slate-300 dark:border-slate-800 rounded-2xl">
              <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mb-3">Hiç fırsat bulunamadı.</p>
              <Button onClick={handleRunScraper} variant="secondary" size="sm">
                Otomatik Veri Çek
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {opportunities.map(opp => {
                const isBookmarked = user.bookmarks.includes(opp.id);
                const isExpired = opp.deadline ? new Date(opp.deadline) < new Date() : false;
                return (
                  <Card key={opp.id} className={`group relative flex flex-col justify-between h-[360px] ${isExpired ? 'opacity-85 border-red-500/10 bg-slate-50/50 dark:bg-slate-900/10' : ''}`}>
                    <div className="relative h-40 w-full overflow-hidden shrink-0">
                      <img 
                        src={opp.imageUrl || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=500'} 
                        alt={opp.title} 
                        className={`h-full w-full object-cover group-hover:scale-105 transition-transform duration-500 ${isExpired ? 'grayscale contrast-75 brightness-75' : ''}`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      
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
                        {isExpired && (
                          <Badge variant="danger" className="bg-red-500 text-white font-extrabold text-[9px] uppercase tracking-wide">
                            Süresi Doldu
                          </Badge>
                        )}
                      </div>
                    </div>

                    <CardHeader className="p-4 flex-1">
                      <CardTitle className={`text-sm font-bold line-clamp-2 leading-tight transition-colors ${isExpired ? 'text-slate-500 dark:text-slate-400 group-hover:text-red-500 dark:group-hover:text-red-400' : 'group-hover:text-brand-500 dark:group-hover:text-brand-400'}`}>
                        {opp.title}
                      </CardTitle>
                      <CardDescription className="text-xs line-clamp-2 mt-1">
                        {opp.description}
                      </CardDescription>
                    </CardHeader>

                    <CardContent className="p-4 pt-0 shrink-0">
                      {/* Meta information row */}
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
                          <div className={`flex items-center gap-1 font-medium ${isExpired ? 'text-red-500/80 dark:text-red-400/80' : 'text-amber-500'}`}>
                            <Clock className="w-3 h-3" />
                            <span className={isExpired ? 'line-through' : ''}>Son Başvuru: {formatDate(opp.deadline)}</span>
                            {isExpired && <span className="font-extrabold text-[9px] bg-red-500/10 px-1 py-0.2 rounded text-red-500">(Geçti)</span>}
                          </div>
                        ) : null}
                      </div>
                    </CardContent>

                    <div className="p-4 pt-0 shrink-0 border-t border-gray-100/50 dark:border-slate-800/30 flex justify-between items-center h-12 w-full gap-2">
                      {opp.sourceUrl ? (
                        <a 
                          href={opp.sourceUrl} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="text-[10px] font-bold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1 max-w-[120px] truncate"
                        >
                          <span>{opp.sourceName || 'Resmi Kaynak'}</span>
                          <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                        </a>
                      ) : (
                        <span className="text-[10px] font-bold text-slate-400 truncate max-w-[120px]">
                          {opp.sourceName || 'Kampüs'}
                        </span>
                      )}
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

        {/* Right Column: AI recommendations preview & Interest tags */}
        <div className="flex flex-col gap-6">
          {/* AI recommendations header */}
          <div className="flex items-center gap-2 border-b border-gray-100 dark:border-slate-800 pb-3">
            <Sparkles className="w-4.5 h-4.5 text-brand-500 animate-pulse" />
            <h3 className="font-heading font-extrabold text-lg text-slate-900 dark:text-white">
              Sana Özel Eşleşmeler
            </h3>
          </div>

          <div className="flex flex-col gap-4">
            {loading ? (
              <div className="text-center py-10">
                <span className="text-xs text-slate-400">Öneriler yükleniyor...</span>
              </div>
            ) : recommendations.length === 0 ? (
              <div className="glass-panel p-5 rounded-2xl text-center border border-white/5">
                <Sparkles className="w-6 h-6 text-brand-400/50 mx-auto mb-2" />
                <p className="text-xs text-slate-400 font-medium mb-3">
                  İlgi alanlarınla eşleşen fırsat kalmadı.
                </p>
                <Link href="/profil">
                  <Button variant="secondary" size="sm" className="w-full text-xs font-bold">
                    İlgi Alanlarını Güncelle
                  </Button>
                </Link>
              </div>
            ) : (
              recommendations.map(opp => (
                <div 
                  key={opp.id} 
                  className="glass-panel p-4 rounded-xl border border-brand-500/10 hover:border-brand-500/30 transition-all flex flex-col gap-2.5"
                >
                  <div className="flex items-center justify-between">
                    <Badge variant={getBadgeVariant(opp.type)}>
                      {getLocalizedType(opp.type)}
                    </Badge>
                    <span className="text-[10px] text-brand-600 dark:text-brand-400 font-extrabold bg-brand-500/10 px-1.5 py-0.5 rounded">
                      %{opp.score * 10} Eşleşme
                    </span>
                  </div>
                  
                  <Link href={`/firsat/${opp.id}`}>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1 hover:text-brand-500 transition-colors">
                      {opp.title}
                    </h4>
                  </Link>
                  
                  <p className="text-[11px] text-slate-500 line-clamp-2 leading-snug">
                    {opp.description}
                  </p>
                  
                  <div className="flex items-center justify-between text-[10px] text-slate-400 border-t border-gray-100/50 dark:border-slate-800/30 pt-2">
                    <span className="truncate">{opp.sourceName}</span>
                    {opp.deadline && (
                      <span className="text-amber-500 font-bold">Son: {formatDate(opp.deadline)}</span>
                    )}
                  </div>
                </div>
              ))
            )}
            
            {recommendations.length > 0 && (
              <Link href="/sana-ozel">
                <Button variant="glass" size="sm" className="w-full font-bold text-xs">
                  Tüm Tavsiyeleri İncele
                </Button>
              </Link>
            )}
          </div>

          {/* Interest Tags Summary */}
          <div className="border-b border-gray-100 dark:border-slate-800 pb-3 mt-4">
            <h3 className="font-heading font-extrabold text-sm text-slate-900 dark:text-white">
              Takip Ettiğim Etiketler
            </h3>
          </div>

          <div className="flex flex-wrap gap-2">
            {user.interests.map(tag => (
              <span 
                key={tag.slug} 
                className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-gray-100 text-gray-700 dark:bg-slate-900 dark:text-slate-300 border border-gray-200 dark:border-slate-800"
              >
                #{tag.name}
              </span>
            ))}
            <Link href="/profil" className="text-[10px] text-brand-600 dark:text-brand-400 font-bold hover:underline self-center ml-1">
              Düzenle
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
