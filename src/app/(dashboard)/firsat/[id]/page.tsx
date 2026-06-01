'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/auth-context';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { 
  ArrowLeft, 
  Heart, 
  Calendar as CalendarIcon, 
  MapPin, 
  Clock, 
  Eye, 
  Share2,
  ExternalLink,
  Download,
  AlertCircle
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface Opportunity {
  id: string;
  title: string;
  description: string;
  content: string;
  type: string;
  sourceUrl?: string;
  imageUrl?: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  deadline?: string;
  sourceName?: string;
  views: number;
  tags: { name: string; slug: string }[];
}

export default function FirsatDetayPage({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = React.use(params);
  const id = unwrappedParams.id;
  const { user, toggleBookmark } = useAuth();
  const [opportunity, setOpportunity] = useState<Opportunity | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const fetchOpportunity = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/opportunities/${id}`);
        const data = await res.json();
        if (res.ok && data.opportunity) {
          setOpportunity(data.opportunity);
        }
      } catch (err) {
        console.error('Failed to fetch opportunity detail', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOpportunity();
  }, [id]);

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

  const formatDate = (dateString?: string, showTime = false) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('tr-TR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      ...(showTime && { hour: '2-digit', minute: '2-digit' }),
    });
  };

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }
  };

  // Dynamically generates and downloads standard .ics (iCalendar) file
  const handleDownloadICS = () => {
    if (!opportunity) return;
    
    const title = opportunity.title;
    const desc = opportunity.description;
    const loc = opportunity.location || 'Kampüs Yerleşkesi';
    
    // Format dates to YYYYMMDDTHHMMSSZ
    const formatDateICS = (dateStr?: string) => {
      const date = dateStr ? new Date(dateStr) : new Date();
      return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    };

    const start = formatDateICS(opportunity.startDate);
    const end = formatDateICS(opportunity.endDate || opportunity.startDate);
    
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Kampus Firsatlari//NONSGML v1.0//EN',
      'BEGIN:VEVENT',
      `SUMMARY:${title}`,
      `DESCRIPTION:${desc}`,
      `LOCATION:${loc}`,
      `DTSTART:${start}`,
      `DTEND:${end}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.download = `${opportunity.title.replace(/\s+/g, '_')}_ajanda.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center py-40">
        <svg className="animate-spin h-8 w-8 text-brand-500 mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <span className="text-xs text-slate-400">Detaylar yükleniyor...</span>
      </div>
    );
  }

  if (!opportunity || !user) {
    return (
      <div className="max-w-xl mx-auto py-20 text-center flex flex-col items-center gap-4">
        <AlertCircle className="w-12 h-12 text-amber-500" />
        <h3 className="font-heading font-bold text-lg text-slate-900 dark:text-white">Fırsat Bulunamadı</h3>
        <p className="text-sm text-slate-400">Görüntülemeye çalıştığınız fırsat mevcut değil veya silinmiş.</p>
        <Button onClick={() => router.push('/ana-sayfa')} size="sm">
          Ana Sayfaya Dön
        </Button>
      </div>
    );
  }

  const isBookmarked = user.bookmarks.includes(opportunity.id);

  // Format body content line breaks nicely
  const contentParagraphs = opportunity.content.split('\n').filter(p => p.trim() !== '');

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-6 pb-12">
      {/* Back button */}
      <div>
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Geri Dön</span>
        </button>
      </div>

      {/* Hero Visual Card */}
      <div className="relative h-64 sm:h-80 w-full rounded-2xl overflow-hidden shadow-lg shadow-brand-500/5">
        <img 
          src={opportunity.imageUrl || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1000'} 
          alt={opportunity.title} 
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/20 to-transparent" />
        
        <div className="absolute bottom-6 left-6 right-6 flex flex-col gap-3">
          <div className="flex gap-2">
            <Badge variant={getBadgeVariant(opportunity.type)}>
              {getLocalizedType(opportunity.type)}
            </Badge>
            {opportunity.deadline && new Date(opportunity.deadline) < new Date() && (
              <Badge variant="danger" className="bg-red-500 hover:bg-red-600 text-white font-extrabold text-[9px] uppercase tracking-wide px-2.5">
                Süresi Doldu
              </Badge>
            )}
            {opportunity.sourceName && (
              <span className="text-[10px] font-bold text-white bg-white/20 backdrop-blur-md px-2.5 py-0.5 rounded-full">
                Kaynak: {opportunity.sourceName}
              </span>
            )}
          </div>
          <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-white tracking-tight leading-tight">
            {opportunity.title}
          </h2>
        </div>
      </div>

      {/* Detail Split columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Left Column: Extensive details */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <Card className="hover:transform-none">
            <CardContent className="p-6 flex flex-col gap-5">
              
              {/* Meta stats bar */}
              <div className="flex flex-wrap gap-4 items-center justify-between text-xs text-slate-400 border-b border-gray-100 dark:border-slate-800 pb-4">
                <div className="flex items-center gap-1">
                  <Eye className="w-4 h-4" />
                  <span>{opportunity.views} Görüntülenme</span>
                </div>
                
                <div className="flex items-center gap-3">
                  {copied && <span className="text-brand-500 font-bold">Link Kopyalandı!</span>}
                  <button 
                    onClick={handleShare}
                    className="p-1.5 hover:text-brand-500 transition-colors flex items-center gap-1 font-semibold cursor-pointer"
                  >
                    <Share2 className="w-4 h-4" /> Paylaş
                  </button>
                </div>
              </div>

              {/* Description summary */}
              <p className="font-semibold text-slate-900 dark:text-slate-100 leading-relaxed border-l-4 border-brand-500 pl-4 py-1">
                {opportunity.description}
              </p>

              {/* Rich Body Content */}
              <div className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mt-2 flex flex-col gap-4">
                {contentParagraphs.map((para, i) => (
                  <p key={i}>
                    {para.startsWith('* ') ? (
                      <span className="flex gap-2 pl-3">
                        <span className="text-brand-500">•</span>
                        <span>{para.replace(/^\*\s+/, '')}</span>
                      </span>
                    ) : para.startsWith('1. ') ? (
                      <span className="flex gap-2 pl-3">
                        <span className="text-brand-500 font-bold">{para.split('. ')[0]}.</span>
                        <span>{para.substring(para.indexOf('. ') + 2)}</span>
                      </span>
                    ) : (
                      para
                    )}
                  </p>
                ))}
              </div>

              {/* Tags Section */}
              <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-100 dark:border-slate-800">
                {opportunity.tags.map(tag => (
                  <span 
                    key={tag.slug} 
                    className="text-xs font-bold px-3 py-1 rounded-lg bg-gray-100 dark:bg-slate-900 text-gray-700 dark:text-slate-300 border border-gray-200 dark:border-slate-800"
                  >
                    #{tag.name}
                  </span>
                ))}
              </div>

              {/* Başvuru ve Kaynak Bilgisi Rehberi (Application & Source Guide) */}
              <div className="mt-6 p-5 rounded-xl border border-brand-500/10 bg-brand-500/5 dark:bg-brand-950/20 flex flex-col gap-4">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="p-1 rounded-md bg-brand-500/20 text-brand-600 dark:text-brand-400">
                    <AlertCircle className="w-4 h-4 animate-pulse" />
                  </span>
                  Başvuru ve Kaynak Rehberi ℹ️
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
                  <div className="flex flex-col gap-1.5">
                    <span className="font-extrabold text-slate-400 dark:text-slate-500 tracking-wider">NEREDEN ALINDI? (KAYNAK)</span>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                      {opportunity.sourceName ? (
                        <>
                          Bu fırsat ve detaylar resmi olarak <span className="font-bold text-slate-900 dark:text-white">{opportunity.sourceName}</span> tarafından yayınlanmıştır. KampüsFırsatları sistemi, öğrencilerin resmi duyurulara tek bir noktadan kolayca ulaşmasını sağlar.
                        </>
                      ) : (
                        <>
                          Bu fırsat üniversite resmi duyuru ve etkinlik panolarından otomatik olarak tespit edilip sizler için KampüsFırsatları platformuna eklenmiştir.
                        </>
                      )}
                    </p>
                  </div>
                  <div className="flex flex-col gap-1.5 border-t md:border-t-0 md:border-l border-gray-200/50 dark:border-slate-800/50 pt-3 md:pt-0 md:pl-5">
                    <span className="font-extrabold text-slate-400 dark:text-slate-500 tracking-wider">NASIL BAŞVURU YAPILIR?</span>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                      {opportunity.sourceUrl ? (
                        <>
                          Resmi başvuru, katılım veya bilet işlemlerinizi tamamlamak için sağ taraftaki (mobilde aşağıda bulunan) <span className="font-bold text-brand-600 dark:text-brand-400 inline-flex items-center gap-0.5">"Resmi Başvuruya Git" <ExternalLink className="w-3 h-3 inline" /></span> butonuna tıklayarak doğrudan organizatörün resmi web sayfasına geçiş yapabilirsiniz.
                        </>
                      ) : (
                        <>
                          Bu etkinlik/duyuru için herhangi bir ön başvuru veya kayıt formu gerekmemektedir. Bilgiler bölümünde belirtilen konum, tarih ve saatte doğrudan katılım sağlayabilirsiniz.
                        </>
                      )}
                    </p>
                  </div>
                </div>
              </div>

            </CardContent>
          </Card>
        </div>

        {/* Right Column: Quick facts details card */}
        <div className="flex flex-col gap-6">
          <Card className="hover:transform-none border border-brand-500/10 shadow-lg shadow-brand-500/5 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-brand-500 to-transparent" />
            
            <CardHeader className="p-5 pb-3">
              <CardTitle className="text-base font-extrabold">Fırsat Bilgileri</CardTitle>
            </CardHeader>
            
            <CardContent className="p-5 pt-0 flex flex-col gap-4 text-xs">
              {/* Location Fact */}
              {opportunity.location && (
                <div className="flex gap-3 items-start">
                  <MapPin className="w-4 h-4 text-brand-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-slate-400 block mb-0.5">Konum</span>
                    <span className="text-slate-800 dark:text-slate-200 font-medium leading-relaxed">
                      {opportunity.location}
                    </span>
                  </div>
                </div>
              )}

              {/* Event Dates Fact */}
              {opportunity.startDate && (
                <div className="flex gap-3 items-start">
                  <CalendarIcon className="w-4 h-4 text-brand-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-slate-400 block mb-0.5">Etkinlik Tarihi</span>
                    <span className="text-slate-800 dark:text-slate-200 font-medium leading-relaxed">
                      {formatDate(opportunity.startDate, true)}
                    </span>
                    {opportunity.endDate && (
                      <span className="text-slate-400 dark:text-slate-500 block text-[10px] mt-0.5">
                        Bitiş: {formatDate(opportunity.endDate, true)}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Deadline Fact */}
              {opportunity.deadline && (
                <div className="flex gap-3 items-start">
                  <Clock className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-slate-400 block mb-0.5">Son Başvuru Tarihi</span>
                    <span className="text-amber-600 dark:text-amber-400 font-bold leading-relaxed">
                      {formatDate(opportunity.deadline, true)}
                    </span>
                  </div>
                </div>
              )}

              {/* Action buttons stack */}
              <div className="flex flex-col gap-2.5 mt-6 border-t border-gray-100 dark:border-slate-800 pt-5">
                {/* External link CTA */}
                {opportunity.sourceUrl ? (
                  opportunity.deadline && new Date(opportunity.deadline) < new Date() ? (
                    <Button variant="secondary" className="w-full font-bold flex items-center justify-center gap-2 py-2 cursor-not-allowed opacity-60 border" disabled>
                      <Clock className="w-3.5 h-3.5 text-red-500" />
                      <span>Başvuru Süresi Doldu</span>
                    </Button>
                  ) : (
                    <a href={opportunity.sourceUrl} target="_blank" rel="noopener noreferrer" className="w-full">
                      <Button variant="primary" className="w-full font-bold flex items-center gap-2 py-2 shadow-md">
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Resmi Başvuruya Git</span>
                      </Button>
                    </a>
                  )
                ) : (
                  <div className="text-[10px] text-slate-500 bg-slate-50 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-800/80 rounded-xl p-3 text-center leading-relaxed">
                    🔔 Bu ilan için çevrimiçi başvuru adresi gerekmemektedir. Tarih ve saatte konuma giderek katılabilirsiniz.
                  </div>
                )}

                {/* Add to Calendar (.ics) CTA */}
                {(opportunity.startDate || opportunity.deadline) && (
                  <Button 
                    onClick={handleDownloadICS}
                    variant="glass" 
                    className="w-full font-bold flex items-center gap-2 border shadow-sm"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Ajandama Ekle (.ics)</span>
                  </Button>
                )}

                {/* Bookmark Toggle */}
                <Button 
                  onClick={() => toggleBookmark(opportunity.id)}
                  variant="outline" 
                  className={`w-full font-bold flex items-center gap-2 border transition-all ${
                    isBookmarked 
                      ? 'border-rose-200 text-rose-600 bg-rose-50 hover:bg-rose-100 dark:border-rose-950/30 dark:text-rose-400 dark:bg-rose-950/20' 
                      : 'border-gray-300 dark:border-slate-800'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-rose-500 text-rose-500' : ''}`} />
                  <span>{isBookmarked ? 'Favorilerimde' : 'Favorilere Ekle'}</span>
                </Button>
              </div>

            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
