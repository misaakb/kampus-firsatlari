'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/auth-context';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  MapPin, 
  Clock, 
  Download,
  Info
} from 'lucide-react';
import Link from 'next/link';

interface Opportunity {
  id: string;
  title: string;
  description: string;
  type: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  deadline?: string;
  sourceName?: string;
  imageUrl?: string;
  tags: { name: string; slug: string }[];
}

export default function AjandaPage() {
  const { user } = useAuth();
  const [savedOpportunities, setSavedOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);

  // We anchor on June 2026 since the local current time is June 2026.
  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(5); // 0-indexed, 5 = June

  const fetchSavedOpportunities = async () => {
    if (!user) return;
    try {
      setLoading(true);
      // Fetch all opportunities and filter for bookmarked ones
      const res = await fetch('/api/opportunities');
      const data = await res.json();
      if (res.ok && data.opportunities) {
        const filtered = data.opportunities.filter((opp: Opportunity) => 
          user.bookmarks.includes(opp.id)
        );
        setSavedOpportunities(filtered);
      }
    } catch (err) {
      console.error('Failed to fetch calendar opportunities', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSavedOpportunities();
  }, [user?.bookmarks]);

  const monthNames = [
    'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
    'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
  ];

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    // 0 = Sunday, 1 = Monday, etc. Adjust so Monday is 0
    let day = new Date(year, month, 1).getDay();
    return day === 0 ? 6 : day - 1;
  };

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDayIndex = getFirstDayOfMonth(currentYear, currentMonth);
  
  // Calculate empty spaces before the first day of the month
  const calendarCells = [];
  for (let i = 0; i < firstDayIndex; i++) {
    calendarCells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    calendarCells.push(d);
  }

  // Group events by day of the active month
  const getEventsForDay = (day: number) => {
    return savedOpportunities.filter(opp => {
      const dateStr = opp.startDate || opp.deadline;
      if (!dateStr) return false;
      const date = new Date(dateStr);
      return (
        date.getFullYear() === currentYear &&
        date.getMonth() === currentMonth &&
        date.getDate() === day
      );
    });
  };

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const getLocalizedType = (type: string) => {
    const types: Record<string, string> = {
      ANNOUNCEMENT: 'Duyuru',
      EVENT: 'Etkinlik',
      CLUB_ACTIVITY: 'Kulüp',
      SCHOLARSHIP: 'Burs',
      INTERNSHIP: 'Staj',
      ERASMUS: 'Erasmus',
      VOLUNTEER: 'Gönüllü',
      COMPETITION: 'Yarışma',
      ACADEMIC: 'Akademik',
      CULTURAL: 'Kültür',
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

  // Generates combined .ics file for all bookmarks in one click!
  const handleExportAllICS = () => {
    if (savedOpportunities.length === 0) return;
    
    const formatDateICS = (dateStr?: string) => {
      const date = dateStr ? new Date(dateStr) : new Date();
      return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    };

    let icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Kampus Firsatlari//NONSGML v1.0//EN'
    ];

    savedOpportunities.forEach(opp => {
      const start = formatDateICS(opp.startDate);
      const end = formatDateICS(opp.endDate || opp.startDate);
      icsContent.push(
        'BEGIN:VEVENT',
        `SUMMARY:${opp.title}`,
        `DESCRIPTION:${opp.description}`,
        `LOCATION:${opp.location || 'Kampüs'}`,
        `DTSTART:${start}`,
        `DTEND:${end}`,
        'END:VEVENT'
      );
    });

    icsContent.push('END:VCALENDAR');

    const blob = new Blob([icsContent.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.download = `Kampus_Firsatlari_Tum_Ajanda.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!user) return null;

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto pb-12">
      
      {/* Calendar Header info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 dark:border-slate-800 pb-4">
        <div>
          <h2 className="text-2xl font-bold font-heading text-slate-900 dark:text-white">
            Kampüs Ajandam 📅
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
            Takip ettiğin ve kaydettiğin tüm etkinlikleri tek bir takvim hücresi üzerinden takip et.
          </p>
        </div>

        {savedOpportunities.length > 0 && (
          <Button
            onClick={handleExportAllICS}
            variant="glass"
            className="font-bold flex items-center gap-2 border shadow-sm cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Tüm Takvimi Dışa Aktar (.ics)</span>
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Agenda details list */}
        <div className="flex flex-col gap-4">
          <span className="text-xs uppercase font-extrabold tracking-widest text-slate-400">
            Kaydedilen Programlar ({savedOpportunities.length})
          </span>

          {loading ? (
            <div className="text-center py-10">
              <span className="text-xs text-slate-400">Ajanda yükleniyor...</span>
            </div>
          ) : savedOpportunities.length === 0 ? (
            <div className="glass-panel p-6 rounded-2xl text-center border border-white/5">
              <CalendarIcon className="w-8 h-8 text-slate-400/50 mx-auto mb-2" />
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium leading-relaxed mb-4">
                Henüz hiçbir fırsatı ajandana kaydetmedin. Ana Sayfa veya Keşfet sayfalarındaki kalp butonuna tıklayarak ilk fırsatı buraya ekleyebilirsin!
              </p>
              <Link href="/kesfet">
                <Button size="sm" className="w-full text-xs font-bold">Fırsatları Keşfet</Button>
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-4 max-h-[500px] overflow-y-auto pr-1">
              {savedOpportunities.map(opp => (
                <div 
                  key={opp.id} 
                  className="glass-panel p-4 rounded-xl border border-gray-100 dark:border-slate-800/80 hover:border-brand-500/30 transition-all flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between">
                    <Badge variant={getBadgeVariant(opp.type)}>
                      {getLocalizedType(opp.type)}
                    </Badge>
                    <span className="text-[10px] text-slate-400">{opp.sourceName}</span>
                  </div>
                  
                  <Link href={`/firsat/${opp.id}`}>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1 hover:text-brand-500 transition-colors">
                      {opp.title}
                    </h4>
                  </Link>

                  <div className="flex flex-col gap-1 text-[10px] text-slate-400 mt-1">
                    {opp.location && (
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span className="truncate">{opp.location}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1 text-brand-500 font-semibold">
                      <Clock className="w-3 h-3 shrink-0" />
                      <span>
                        {opp.startDate 
                          ? `Tarih: ${new Date(opp.startDate).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })}`
                          : `Son: ${new Date(opp.deadline!).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })}`}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Dynamic calendar grids */}
        <div className="lg:col-span-2">
          <Card className="hover:transform-none border border-gray-200 dark:border-slate-800 shadow-md">
            <CardHeader className="p-5 pb-3 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base font-extrabold">
                  {monthNames[currentMonth]} {currentYear}
                </CardTitle>
                <CardDescription>Ajanda Görünümü</CardDescription>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={handlePrevMonth}
                  className="p-1.5 rounded-lg border border-gray-200 dark:border-slate-800 hover:bg-gray-50 dark:hover:bg-slate-900/60 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={handleNextMonth}
                  className="p-1.5 rounded-lg border border-gray-200 dark:border-slate-800 hover:bg-gray-50 dark:hover:bg-slate-900/60 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </CardHeader>
            
            <CardContent className="p-5">
              {/* Weekdays Row */}
              <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-bold text-slate-400 dark:text-slate-500 mb-2 border-b border-gray-100 dark:border-slate-800/30 pb-2">
                <span>Pzt</span>
                <span>Sal</span>
                <span>Çar</span>
                <span>Per</span>
                <span>Cum</span>
                <span>Cmt</span>
                <span>Paz</span>
              </div>

              {/* Days Cells Grid (35 or 42 grid cells) */}
              <div className="grid grid-cols-7 gap-1.5 h-72">
                {calendarCells.map((day, idx) => {
                  if (day === null) {
                    return <div key={`empty-${idx}`} className="bg-gray-50/20 dark:bg-slate-900/10 rounded-lg" />;
                  }

                  const dayEvents = getEventsForDay(day);
                  const hasEvents = dayEvents.length > 0;

                  return (
                    <div 
                      key={`day-${day}`} 
                      className={`relative p-2 rounded-lg border flex flex-col justify-between items-start group transition-all select-none ${
                        hasEvents
                          ? 'border-brand-500/30 bg-brand-500/5 dark:bg-brand-500/10'
                          : 'border-gray-200 dark:border-slate-800/40 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <span className={`text-xs font-bold ${hasEvents ? 'text-brand-600 dark:text-brand-400' : 'text-slate-400'}`}>
                        {day}
                      </span>
                      
                      {/* Event Dot Indicators */}
                      {hasEvents && (
                        <div className="flex gap-1 mt-1 flex-wrap max-w-full">
                          {dayEvents.slice(0, 3).map(event => (
                            <span 
                              key={event.id}
                              className="h-1.5 w-1.5 rounded-full bg-brand-500" 
                              title={event.title}
                            />
                          ))}
                        </div>
                      )}

                      {/* Tooltip on hovering cell */}
                      {hasEvents && (
                        <div className="absolute left-1/2 bottom-full mb-1 -translate-x-1/2 bg-slate-950 text-white rounded-lg p-2.5 shadow-xl border border-white/10 w-48 text-[10px] hidden group-hover:block z-30 transition-opacity">
                          <span className="font-bold border-b border-white/10 block pb-1 mb-1.5">
                            {day} {monthNames[currentMonth]} Etkinlikleri
                          </span>
                          <div className="flex flex-col gap-1.5">
                            {dayEvents.map(e => (
                              <div key={e.id} className="truncate">
                                <span className="text-brand-400 font-bold">[{getLocalizedType(e.type)}]</span> {e.title}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
