'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/auth-context';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  Search, 
  MapPin, 
  Calendar as CalendarIcon, 
  Clock, 
  ArrowRight,
  SlidersHorizontal,
  Tag,
  Heart,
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

interface TagItem {
  id: string;
  name: string;
  slug: string;
}

export default function KesfetPage() {
  const { user, toggleBookmark } = useAuth();
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [tags, setTags] = useState<TagItem[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Search & Filter state
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState('ALL');
  const [selectedTag, setSelectedTag] = useState('ALL');
  const [showFilters, setShowFilters] = useState(false);

  // Fetch tags
  useEffect(() => {
    const fetchTags = async () => {
      try {
        const res = await fetch('/api/tags');
        const data = await res.json();
        if (res.ok && data.tags) {
          setTags(data.tags);
        }
      } catch (err) {
        console.error('Failed to fetch tags', err);
      }
    };
    fetchTags();
  }, []);

  // Fetch filtered opportunities dynamically
  const fetchFilteredOpportunities = async () => {
    try {
      setLoading(true);
      
      let queryUrl = '/api/opportunities?';
      if (search) queryUrl += `search=${encodeURIComponent(search)}&`;
      if (selectedType !== 'ALL') queryUrl += `type=${selectedType}&`;
      if (selectedTag !== 'ALL') queryUrl += `tag=${selectedTag}&`;
      
      const res = await fetch(queryUrl);
      const data = await res.json();
      if (res.ok && data.opportunities) {
        setOpportunities(data.opportunities);
      }
    } catch (err) {
      console.error('Failed to fetch filtered opportunities', err);
    } finally {
      setLoading(false);
    }
  };

  // Trigger search on state change with minor debounce or standard effect
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchFilteredOpportunities();
    }, 300); // 300ms debounce

    return () => clearTimeout(delayDebounceFn);
  }, [search, selectedType, selectedTag]);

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

  const typesPills = [
    { name: 'Tümü', value: 'ALL' },
    { name: 'Duyurular', value: 'ANNOUNCEMENT' },
    { name: 'Etkinlikler', value: 'EVENT' },
    { name: 'Kulüp Faaliyetleri', value: 'CLUB_ACTIVITY' },
    { name: 'Burslar', value: 'SCHOLARSHIP' },
    { name: 'Stajlar', value: 'INTERNSHIP' },
    { name: 'Erasmus', value: 'ERASMUS' },
  ];

  if (!user) return null;

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto pb-12">
      
      {/* Search Header Container */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:max-w-lg">
          <span className="absolute left-3 top-3.5 text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Arama yapın (Örn: burs, erasmus, tiyatro)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-sm rounded-xl bg-white/70 dark:bg-slate-900/50 border border-gray-300 dark:border-slate-800 focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 text-gray-900 dark:text-white focus:outline-none transition-all duration-200"
          />
        </div>

        <div className="flex gap-3 w-full md:w-auto shrink-0 justify-end">
          <Button
            onClick={() => setShowFilters(!showFilters)}
            variant="outline"
            className="font-bold flex items-center gap-2 w-full sm:w-auto justify-center cursor-pointer border shadow-sm"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filtreleri Göster</span>
          </Button>
        </div>
      </div>

      {/* Advanced filters drawer */}
      {showFilters && (
        <Card className="p-4 flex flex-col sm:flex-row gap-4 items-center bg-white/50 dark:bg-slate-900/30 border border-gray-200 dark:border-slate-800 animate-pulse-subtle">
          <div className="flex flex-col gap-1.5 w-full sm:w-1/3">
            <label className="text-xs font-semibold text-slate-400 ml-1">İlgi Alanı Etiketi</label>
            <select
              value={selectedTag}
              onChange={(e) => setSelectedTag(e.target.value)}
              className="px-3 py-2 text-sm rounded-lg bg-white dark:bg-slate-950 border border-gray-300 dark:border-slate-800 focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="ALL">Etiket Seçin (Tümü)</option>
              {tags.map(tag => (
                <option key={tag.slug} value={tag.slug}>#{tag.name}</option>
              ))}
            </select>
          </div>
          
          <div className="flex flex-col gap-1.5 w-full sm:w-1/3">
            <span className="text-xs font-semibold text-slate-400 ml-1">Filtre Durumu</span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium py-2 px-1">
              {search || selectedType !== 'ALL' || selectedTag !== 'ALL' 
                ? 'Aktif filtreler devrededir.' 
                : 'Herhangi bir filtre seçilmedi.'}
            </span>
          </div>

          <div className="flex w-full sm:w-1/3 justify-end items-end h-full pt-4">
            <Button
              onClick={() => {
                setSearch('');
                setSelectedType('ALL');
                setSelectedTag('ALL');
              }}
              variant="ghost"
              size="sm"
              className="text-slate-400 hover:text-red-500 hover:bg-transparent font-bold cursor-pointer"
            >
              Filtreleri Temizle
            </Button>
          </div>
        </Card>
      )}

      {/* Category Pills Navigation Row */}
      <div className="flex gap-2 overflow-x-auto pb-2 shrink-0 no-scrollbar">
        {typesPills.map(pill => {
          const active = selectedType === pill.value;
          return (
            <button
              key={pill.value}
              onClick={() => setSelectedType(pill.value)}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-brand-600 border-brand-600 text-white shadow-md shadow-brand-500/10'
                  : 'bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              {pill.name}
            </button>
          );
        })}
      </div>

      {/* Results Deck */}
      {loading ? (
        <div className="flex flex-col justify-center items-center py-32">
          <svg className="animate-spin h-8 w-8 text-brand-500 mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span className="text-xs text-slate-400">Hub arama yapıyor...</span>
        </div>
      ) : opportunities.length === 0 ? (
        <div className="text-center py-24 bg-white/40 dark:bg-slate-900/20 border border-dashed border-gray-300 dark:border-slate-800 rounded-2xl">
          <p className="text-sm text-slate-500 dark:text-slate-400 font-bold">Aramanızla eşleşen hiçbir fırsat bulunamadı.</p>
          <p className="text-xs text-slate-400 mt-1">Lütfen farklı anahtar kelimelerle arama yapmayı veya filtreleri sıfırlamayı deneyin.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
  );
}
