'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/auth-context';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  ShieldAlert,
  Plus,
  ListFilter,
  BarChart3,
  CheckCircle,
  XCircle,
  FileText,
  Clock,
  Sparkles,
  Check,
  X
} from 'lucide-react';
import { useRouter } from 'next/navigation';

interface UnverifiedOpportunity {
  id: string;
  title: string;
  description: string;
  type: string;
  sourceName?: string;
  createdAt: string;
}

export default function YonetimPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'create' | 'queue' | 'analytics'>('create');
  
  // Create Opportunity states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [type, setType] = useState('EVENT');
  const [location, setLocation] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [deadline, setDeadline] = useState('');
  const [sourceName, setSourceName] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  // Verification queue state
  const [queue, setQueue] = useState<UnverifiedOpportunity[]>([]);
  const [queueLoading, setQueueLoading] = useState(false);

  // Security guard check
  useEffect(() => {
    if (user && user.role === 'STUDENT') {
      router.push('/ana-sayfa');
    }
  }, [user, router]);

  const fetchQueue = async () => {
    try {
      setQueueLoading(true);
      const res = await fetch('/api/opportunities/unverified');
      const data = await res.json();
      if (res.ok && data.opportunities) {
        setQueue(data.opportunities);
      }
    } catch (err) {
      console.error('Failed to fetch verification queue', err);
    } finally {
      setQueueLoading(false);
    }
  };

  useEffect(() => {
    if (user && (user.role === 'CLUB_ADMIN' || user.role === 'SUPER_ADMIN')) {
      fetchQueue();
    }
  }, [user, activeTab]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');
    setIsError(false);

    try {
      const res = await fetch('/api/opportunities/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          content,
          type,
          location,
          startDate: startDate || undefined,
          endDate: endDate || undefined,
          deadline: deadline || undefined,
          sourceName: sourceName || user?.name + ' ' + user?.surname + ' Topluluğu',
          sourceUrl: sourceUrl || undefined,
          imageUrl: imageUrl || undefined,
          creatorId: user?.id,
          userRole: user?.role
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setIsError(false);
        setMessage(
          user?.role === 'SUPER_ADMIN' 
            ? 'Fırsat başarıyla oluşturuldu ve doğrudan yayına alındı! 🎉'
            : 'Fırsat oluşturuldu, moderatör onayından sonra yayına alınacaktır. ⏳'
        );
        // Clear form
        setTitle('');
        setDescription('');
        setContent('');
        setLocation('');
        setStartDate('');
        setEndDate('');
        setDeadline('');
        setSourceName('');
        setSourceUrl('');
        setImageUrl('');
      } else {
        setIsError(true);
        setMessage(data.error || 'Oluşturma başarısız.');
      }
    } catch (err) {
      setIsError(true);
      setMessage('Bağlantı hatası oluştu.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleModerate = async (oppId: string, action: 'verify' | 'delete') => {
    try {
      const res = await fetch('/api/opportunities/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ opportunityId: oppId, action }),
      });
      if (res.ok) {
        setQueue(prev => prev.filter(item => item.id !== oppId));
      }
    } catch (err) {
      console.error('Moderation action failed', err);
    }
  };

  if (!user || user.role === 'STUDENT') {
    return (
      <div className="max-w-md mx-auto py-20 text-center flex flex-col items-center gap-4">
        <ShieldAlert className="w-12 h-12 text-red-500 animate-bounce" />
        <h3 className="font-heading font-bold text-lg text-white">Yetkisiz Erişim</h3>
        <p className="text-sm text-slate-400">Bu sayfayı görüntülemek için moderatör veya yönetici yetkiniz bulunmamaktadır.</p>
        <Button onClick={() => router.push('/ana-sayfa')} size="sm">
          Panelime Dön
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-6 pb-12">
      
      {/* Top title */}
      <div>
        <h2 className="text-2xl font-bold font-heading text-slate-900 dark:text-white">
          Yönetici ve Moderatör Paneli 🛡️
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
          Duyuru oluşturun, öğrenci topluluklarını koordine edin ve onay bekleyen ilanları denetleyin.
        </p>
      </div>

      {/* Navigation tabs */}
      <div className="flex gap-2 border-b border-gray-200 dark:border-slate-800 pb-2 overflow-x-auto shrink-0">
        <button
          onClick={() => setActiveTab('create')}
          className={`px-4 py-2 text-xs font-bold rounded-lg border transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'create'
              ? 'bg-brand-600 border-brand-600 text-white shadow-md'
              : 'bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
          }`}
        >
          <Plus className="w-4 h-4" />
          <span>Fırsat / Duyuru Ekle</span>
        </button>

        <button
          onClick={() => setActiveTab('queue')}
          className={`px-4 py-2 text-xs font-bold rounded-lg border transition-all cursor-pointer flex items-center gap-2 relative ${
            activeTab === 'queue'
              ? 'bg-brand-600 border-brand-600 text-white shadow-md'
              : 'bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
          }`}
        >
          <ListFilter className="w-4 h-4" />
          <span>Onay Bekleyenler</span>
          {queue.length > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-extrabold h-4 w-4 rounded-full flex items-center justify-center animate-pulse">
              {queue.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-4 py-2 text-xs font-bold rounded-lg border transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'analytics'
              ? 'bg-brand-600 border-brand-600 text-white shadow-md'
              : 'bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Kulüp Analitikleri</span>
        </button>
      </div>

      {/* Tabs panels routing switcher */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Main Tab Panel Area */}
        <div className="lg:col-span-2">
          {message && (
            <div className={`p-4 mb-6 rounded-xl border text-sm font-semibold flex items-center gap-2 ${
              isError 
                ? 'bg-red-950/50 border-red-500/30 text-red-400' 
                : 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/40 text-emerald-800 dark:text-emerald-400'
            }`}>
              {isError ? <ShieldAlert className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
              <span>{message}</span>
            </div>
          )}

          {activeTab === 'create' && (
            <Card>
              <CardHeader>
                <CardTitle>Yeni Fırsat Oluştur</CardTitle>
                <CardDescription>
                  Kulübünüz adına staj, burs, etkinlik veya genel duyuru formunu doldurun.
                </CardDescription>
              </CardHeader>
              
              <CardContent>
                <form onSubmit={handleCreate} className="flex flex-col gap-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      label="Fırsat Başlığı"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Örn: Yapay Zeka Sempozyumu '26"
                      required
                    />
                    
                    <div className="flex flex-col gap-1.5 w-full">
                      <label className="text-xs font-semibold text-gray-700 dark:text-slate-300 ml-1">Kategori</label>
                      <select
                        value={type}
                        onChange={(e) => setType(e.target.value)}
                        className="px-3 py-2 text-sm rounded-lg bg-white dark:bg-slate-950 border border-gray-300 dark:border-slate-800 focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 text-gray-900 dark:text-white focus:outline-none transition-all"
                      >
                        <option value="EVENT">Etkinlik</option>
                        <option value="CLUB_ACTIVITY">Kulüp Faaliyeti</option>
                        <option value="SCHOLARSHIP">Burs İlanı</option>
                        <option value="INTERNSHIP">Staj Fırsatı</option>
                        <option value="ERASMUS">Erasmus+ Duyurusu</option>
                        <option value="ANNOUNCEMENT">Genel Duyuru</option>
                      </select>
                    </div>
                  </div>

                  <Input
                    label="Kısa Özet"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Kartlarda görüntülenecek 1-2 cümlelik açıklama..."
                    required
                  />

                  <div className="flex flex-col gap-1.5 w-full">
                    <label className="text-xs font-semibold text-gray-700 dark:text-slate-300 ml-1">Detaylı İçerik (Markdown Destekler)</label>
                    <textarea
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="Etkinlik akışı, şartlar, belgeler ve başvuru yolları..."
                      rows={6}
                      className="px-3 py-2 text-sm rounded-lg bg-white dark:bg-slate-950 border border-gray-300 dark:border-slate-800 focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-600 focus:outline-none transition-all resize-none"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      label="Konum / Adres"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Örn: Evliya Çelebi Kampüsü Kırmızı Salon"
                    />
                    <Input
                      label="Yayıncı / Kaynak Adı"
                      value={sourceName}
                      onChange={(e) => setSourceName(e.target.value)}
                      placeholder={`Örn: ${user.name} ${user.surname} Topluluğu`}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      label="Başvuru / Resmi Detay Linki (URL)"
                      value={sourceUrl}
                      onChange={(e) => setSourceUrl(e.target.value)}
                      placeholder="Örn: https://www.dpu.edu.tr/index/etkinlik/5333..."
                    />
                    <Input
                      label="Kapak Görseli Linki (URL)"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="Örn: https://images.unsplash.com/photo-..."
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Input
                      label="Etkinlik Başlangıç"
                      type="datetime-local"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                    />
                    <Input
                      label="Etkinlik Bitiş"
                      type="datetime-local"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                    />
                    <Input
                      label="Son Başvuru Tarihi"
                      type="datetime-local"
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                    />
                  </div>

                  <div className="flex justify-end gap-3 mt-4">
                    <Button
                      type="submit"
                      variant="primary"
                      isLoading={isLoading}
                      className="font-bold flex items-center gap-2 cursor-pointer px-6"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Fırsat Yayınla</span>
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {activeTab === 'queue' && (
            <Card>
              <CardHeader>
                <CardTitle>Onay Bekleyen İlanlar ({queue.length})</CardTitle>
                <CardDescription>
                  Öğrenci toplulukları tarafından girilen ilanları inceleyin, doğruluğunu onaylayın veya silin.
                </CardDescription>
              </CardHeader>
              
              <CardContent className="flex flex-col gap-4">
                {queueLoading ? (
                  <div className="text-center py-10 text-xs text-slate-400">Yükleniyor...</div>
                ) : queue.length === 0 ? (
                  <div className="text-center py-10 bg-gray-50/50 dark:bg-slate-900/10 rounded-xl border border-dashed border-gray-200 dark:border-slate-800">
                    <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-bold">Denetim kuyruğunda bekleyen ilan yok.</p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3.5">
                    {queue.map(item => (
                      <div 
                        key={item.id}
                        className="glass-panel p-4 rounded-xl border border-gray-200 dark:border-slate-800/80 flex items-center justify-between gap-4"
                      >
                        <div className="min-w-0">
                          <span className="text-[10px] text-slate-400 block mb-0.5">
                            Kategori: {item.type} • Gönderen: {item.sourceName}
                          </span>
                          <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {item.title}
                          </h4>
                          <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                            {item.description}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => handleModerate(item.id, 'verify')}
                            className="p-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500 text-emerald-600 hover:text-white dark:text-emerald-400 transition-colors cursor-pointer"
                            title="Onayla"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleModerate(item.id, 'delete')}
                            className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500 text-red-600 hover:text-white dark:text-red-400 transition-colors cursor-pointer"
                            title="Reddet ve Sil"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {activeTab === 'analytics' && (
            <Card>
              <CardHeader>
                <CardTitle>Topluluk Analitikleri</CardTitle>
                <CardDescription>
                  Yayındaki fırsatlarınızın öğrencilere erişim ve etkileşim özetleri.
                </CardDescription>
              </CardHeader>
              
              <CardContent className="flex flex-col gap-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-gray-50 dark:bg-slate-900 border border-gray-100 dark:border-slate-800">
                    <span className="text-[11px] font-bold text-slate-400 block mb-1">Aylık Toplam Gösterim</span>
                    <span className="text-2xl font-extrabold text-brand-600 dark:text-brand-400">14,280</span>
                    <p className="text-[9px] text-slate-500 mt-1">Son 30 gündeki ilan görüntülenmeleri</p>
                  </div>
                  
                  <div className="p-4 rounded-xl bg-gray-50 dark:bg-slate-900 border border-gray-100 dark:border-slate-800">
                    <span className="text-[11px] font-bold text-slate-400 block mb-1">Aktif Takipçi Öğrenci</span>
                    <span className="text-2xl font-extrabold text-brand-600 dark:text-brand-400">894</span>
                    <p className="text-[9px] text-slate-500 mt-1">İlgi alanı etiketlerinizi takip eden aktif profiller</p>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-900/10 border border-dashed border-slate-300 dark:border-slate-800 text-center">
                  <BarChart3 className="w-8 h-8 text-brand-500/50 mx-auto mb-2" />
                  <span className="text-xs font-bold text-slate-400 block">Detaylı Grafik Raporları</span>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    Premium analitik grafikleri bir sonraki fazda yayına alınacaktır.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

        </div>

        {/* Right Column: Roles & Instructions Facts */}
        <div className="flex flex-col gap-6">
          <Card className="hover:transform-none">
            <CardHeader className="p-5 pb-2">
              <CardTitle className="text-sm font-extrabold flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-brand-500" />
                <span>Erişim Yetkisi</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5 pt-0 text-xs flex flex-col gap-3">
              <div>
                <span className="font-bold text-slate-400 block mb-0.5">Mevcut Rolünüz</span>
                <Badge variant="brand">
                  {user.role === 'SUPER_ADMIN' ? 'Süper Admin (Rektörlük)' : 'Öğrenci Kulüp Yöneticisi'}
                </Badge>
              </div>

              <div className="border-t border-gray-100 dark:border-slate-800 pt-3 flex flex-col gap-2">
                <span className="font-bold text-slate-400 block">Kulüp Yönergesi</span>
                <ul className="list-disc pl-4 flex flex-col gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                  <li>Yayınlayacağınız etkinliklerin DPÜ SKS Daire Başkanlığı onaylı olması gerekir.</li>
                  <li>Duyurularda yanlış, yanıltıcı bilgi verilmesi durumunda topluluk sayfa yetkisi askıya alınacaktır.</li>
                  <li>Yarışma ve burs ilanlarına ait resmi web sitelerini eklemeyi unutmayın.</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
