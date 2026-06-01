import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Veritabanı tohumlama işlemi başladı...');

  // 1. Clean existing records (Optional, safe order)
  await prisma.bookmark.deleteMany({});
  await prisma.opportunity.deleteMany({});
  await prisma.interestTag.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.scraperLog.deleteMany({});

  console.log('Eski veriler temizlendi.');

  // 2. Create Interest Tags
  const tagsData = [
    // Teknoloji & Mühendislik
    { name: 'Yazılım Geliştirme', slug: 'yazilim-gelistirme', category: 'Teknoloji' },
    { name: 'Yapay Zeka & Veri Bilimi', slug: 'yapay-zeka-veri-bilimi', category: 'Teknoloji' },
    { name: 'Siber Güvenlik', slug: 'siber-guvenlik', category: 'Teknoloji' },
    { name: 'Tasarım & UI/UX', slug: 'tasarim-ui-ux', category: 'Teknoloji' },
    
    // Kariyer & Girişimcilik
    { name: 'Girişimcilik', slug: 'girisimcilik', category: 'Kariyer' },
    { name: 'Staj İlanları', slug: 'staj-ilanlari', category: 'Kariyer' },
    { name: 'Mülakat Teknikleri', slug: 'mulakat-teknikleri', category: 'Kariyer' },
    { name: 'Sektör Buluşmaları', slug: 'sektor-bulusmalari', category: 'Kariyer' },

    // Sosyal & Kültürel
    { name: 'Müzik & Konser', slug: 'muzik-konser', category: 'Sosyal' },
    { name: 'Tiyatro & Sinema', slug: 'tiyatro-sinema', category: 'Sosyal' },
    { name: 'Doğa Sporları', slug: 'doga-sporlari', category: 'Sosyal' },
    { name: 'Fotoğrafçılık', slug: 'fotografcilik', category: 'Sosyal' },

    // Eğitim & Yurtdışı
    { name: 'Erasmus & Yurt Dışı', slug: 'erasmus-yurt-disi', category: 'Eğitim' },
    { name: 'Burs Fırsatları', slug: 'burs-firsatlari', category: 'Eğitim' },
    { name: 'Yabancı Dil', slug: 'yabanci-dil', category: 'Eğitim' },
    { name: 'Gönüllülük Projeleri', slug: 'gonulluluk-projeleri', category: 'Eğitim' },
  ];

  const tags: Record<string, any> = {};
  for (const tag of tagsData) {
    tags[tag.slug] = await prisma.interestTag.create({
      data: tag,
    });
  }
  console.log(`${Object.keys(tags).length} adet ilgi alanı etiketi oluşturuldu.`);

  // 3. Create Users
  const passwordHash = '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92'; // "123456" in SHA-256

  const superAdmin = await prisma.user.create({
    data: {
      email: 'admin@kampusfirsatlari.com',
      passwordHash,
      name: 'Mert',
      surname: 'Yılmaz',
      role: 'SUPER_ADMIN',
      university: 'Kütahya Dumlupınar Üniversitesi',
      department: 'Rektörlük',
      grade: 4,
      bio: 'KampüsFırsatları Platformu Baş Moderatörü',
      avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
    },
  });

  const clubAdmin = await prisma.user.create({
    data: {
      email: 'kulup.yazilim@dpu.edu.tr',
      passwordHash,
      name: 'Aylin',
      surname: 'Kaya',
      role: 'CLUB_ADMIN',
      university: 'Kütahya Dumlupınar Üniversitesi',
      department: 'Bilgisayar Mühendisliği',
      grade: 3,
      bio: 'DPÜ Yazılım ve Yapay Zeka Topluluğu Başkanı',
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
      interests: {
        connect: [
          { id: tags['yazilim-gelistirme'].id },
          { id: tags['yapay-zeka-veri-bilimi'].id },
        ],
      },
    },
  });

  const studentUser = await prisma.user.create({
    data: {
      email: 'ogrenci@dpu.edu.tr',
      passwordHash,
      name: 'Berkan',
      surname: 'Demir',
      role: 'STUDENT',
      university: 'Kütahya Dumlupınar Üniversitesi',
      department: 'Bilgisayar Mühendisliği',
      grade: 2,
      bio: 'Kendimi yapay zeka alanında geliştirmek isteyen 2. sınıf bilgisayar mühendisliği öğrencisiyim.',
      avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150',
      interests: {
        connect: [
          { id: tags['yazilim-gelistirme'].id },
          { id: tags['yapay-zeka-veri-bilimi'].id },
          { id: tags['erasmus-yurt-disi'].id },
          { id: tags['burs-firsatlari'].id },
        ],
      },
    },
  });

  console.log('Kullanıcılar tohumlandı (admin, kulup, ogrenci).');

  // 4. Create Opportunities with highly specific detail URLs
  const opportunities = [
    {
      title: 'DPÜ Bilgisayar Mühendisliği Sektör Buluşmaları - 2026',
      description: 'Türkiye\'nin önde gelen teknoloji firmalarından mühendislerin katılımıyla gerçekleştirilecek olan kariyer zirvesi.',
      content: `DPÜ Bilgisayar Mühendisliği Bölümü ve Yazılım Topluluğu işbirliğiyle düzenlenen **Sektör Buluşmaları '26** etkinliğine davetlisiniz!

Bu etkinlikte;
* Trendyol, Getir ve Aselsan'dan kıdemli mühendisler
* Teknik sunumlar ve canlı kodlama oturumları
* Staj ve iş fırsatları networking alanı yer alacaktır.

**Etkinlik Akışı:**
1. 10:00 - 11:30: Modern Web Teknolojileri ve Ölçeklenebilirlik
2. 13:00 - 14:30: Büyük Veri ve Yapay Zeka Uygulamaları
3. 15:00 - 16:30: Soru-Cevap ve Birebir CV İncelemeleri

*Katılım sertifikalıdır ve ücretsizdir.* Tüm mühendislik ve teknoloji meraklısı öğrencilerimizi bekliyoruz.`,
      type: 'CLUB_ACTIVITY',
      sourceUrl: 'https://www.dpu.edu.tr/index/etkinlik/5330/bilgisayar-muhendisligi-sektor-bulusmalari-2026',
      location: 'DPÜ Mühendislik Fakültesi Konferans Salonu',
      startDate: new Date('2026-06-15T10:00:00'),
      endDate: new Date('2026-06-15T17:00:00'),
      deadline: new Date('2026-06-14T23:59:59'),
      isVerified: true,
      sourceName: 'Yazılım ve Yapay Zeka Topluluğu',
      creatorId: clubAdmin.id,
      imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
      tags: ['yazilim-gelistirme', 'sektor-bulusmalari', 'yapay-zeka-veri-bilimi'],
    },
    {
      title: 'Erasmus+ Öğrenim ve Staj Hareketliliği Başvuruları Başladı!',
      description: '2026-2027 Akademik Yılı Güz ve Bahar dönemleri için Erasmus başvuruları başlamıştır. Son başvuru tarihini kaçırmayın.',
      content: `Değerli Dumlupınar Üniversitesi Öğrencileri,

**2026-2027 Akademik Yılı** Erasmus+ Öğrenim ve Staj Hareketliliği başvuruları resmen açılmıştır. 

Avrupa'nın anlaşmalı seçkin üniversitelerinde 1 veya 2 dönem eğitim alma veya staj yapma fırsatını kaçırmayın!

**Başvuru Şartları:**
* Lisans öğrencileri için en az **2.20 / 4.00** GNO
* Yüksek Lisans / Doktora öğrencileri için en az **2.50 / 4.00** GNO
* DPÜ Yabancı Dil Sınavı'ndan en az **50 / 100** puan almış olmak

**Gerekli Belgeler:**
1. Güncel Not Durum Belgesi (Transcript)
2. Yabancı Dil Sonuç Belgesi
3. Başvuru Formu (Çevrimiçi doldurulacaktır)

*Detaylı bilgi ve kılavuz için DPÜ Dış İlişkiler Koordinatörlüğü web sitesini ziyaret edebilirsiniz.*`,
      type: 'ERASMUS',
      sourceUrl: 'https://www.dpu.edu.tr/index/duyuru/10241/erasmus-ogrenim-ve-staj-hareketliligi-basvurulari-basladi',
      location: 'DPÜ Dış İlişkiler Koordinatörlüğü',
      deadline: new Date('2026-06-30T17:30:00'),
      isVerified: true,
      sourceName: 'DPÜ Dış İlişkiler Ofisi',
      imageUrl: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800',
      tags: ['erasmus-yurt-disi', 'yabanci-dil'],
    },
    {
      title: 'TEV Yükseköğrenim Burs Başvuruları (DPÜ Kota Kontenjanı)',
      description: 'Türk Eğitim Vakfı tarafından üniversitemiz öğrencilerine tahsis edilecek burs başvuruları başlamıştır.',
      content: `Türk Eğitim Vakfı (TEV) 2026-2027 öğretim yılında Kütahya Dumlupınar Üniversitesi öğrencilerine burs desteği sağlayacaktır.

**Burs Kriterleri:**
* T.C. Vatandaşı olmak
* Başarılı olmak (GNO en az **2.50** olmalı ve başarısız dersi bulunmamalıdır)
* Maddi desteğe ihtiyacı olmak
* Başka bir resmi veya özel kurumdan burs almamak (KYK Öğrenim Kredisi hariç)

**Burs Miktarı:** Aylık 4.500 TL (9 ay boyunca ödenecektir)

**Son Başvuru Tarihi:** 25 Haziran 2026 saat 17:00'ye kadar başvuru evraklarının Sağlık Kültür ve Spor Daire Başkanlığı (SKS) bürosuna elden teslim edilmesi gerekmektedir.`,
      type: 'SCHOLARSHIP',
      sourceUrl: 'https://www.tev.org.tr/burs/detay/yuksekogrenim-burs-basvurulari',
      location: 'SKS Daire Başkanlığı - Evliya Çelebi Yerleşkesi',
      deadline: new Date('2026-06-25T17:00:00'),
      isVerified: true,
      sourceName: 'Sağlık Kültür ve Spor Dairesi',
      imageUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800',
      tags: ['burs-firsatlari'],
    },
    {
      title: 'DPÜ Yapay Zeka ile Yenilikçi Fikirler Hackathonu \'26',
      description: '48 saat sürecek yoğun maratonda üretken yapay zekayı kullanarak kampus sorunlarına yenilikçi çözümler üret.',
      content: `Kütahya Dumlupınar Üniversitesi bünyesinde düzenlenecek olan ilk **Yenilikçi Yapay Zeka Hackathonu** için başvurular açıldı!

**Konsept:**
Üniversite öğrencilerinin kampüsteki günlük yaşam kalitesini artıracak, akademik süreçleri kolaylaştıracak veya sürdürülebilir yeşil kampüs hedeflerine hizmet edecek yenilikçi, LLM (Large Language Model) tabanlı uygulamalar geliştirmek.

**Ödüller:**
* 🥇 Birincilik Ödülü: 50.000 TL + Kütahya Teknokent'te Ücretsiz Ofis İmkanı
* 🥈 İkincilik Ödülü: 30.000 TL + Bulut Kredisi
* 🥉 Üçüncülük Ödülü: 15.000 TL

**Takım Kuralları:**
* Ekipler en az 2, en fazla 4 kişiden oluşmalıdır.
* Her ekipte en az 1 DPÜ öğrencisi bulunmalıdır.
* Kendi bilgisayarlarınızla katılım zorunludur. Yemek, içecek ve uyku alanı rektörlüğümüzce karşılanacaktır.`,
      type: 'COMPETITION',
      sourceUrl: 'https://www.dpu.edu.tr/index/etkinlik/5331/dpu-yapay-zeka-yenilikci-fikirler-hackathonu',
      location: 'Kütahya Dumlupınar Tasarım Teknokent Seminer Salonu',
      startDate: new Date('2026-06-19T18:00:00'),
      endDate: new Date('2026-06-21T18:00:00'),
      deadline: new Date('2026-06-16T23:59:59'),
      isVerified: true,
      sourceName: 'Kütahya Tasarım Teknokent',
      imageUrl: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800',
      tags: ['yapay-zeka-veri-bilimi', 'yazilim-gelistirme', 'girisimcilik'],
    },
    {
      title: 'DPÜ Tiyatro Topluluğu - "Kral Lear" Yıl Sonu Gösterimi',
      description: 'DPÜ Tiyatro Topluluğu oyuncularının sergileyeceği Shakespeare şaheseri ücretsiz tiyatro oyununa tüm halkımız davetlidir.',
      content: `DPÜ Tiyatro Topluluğu bu yılın görkemli kapanışını William Shakespeare'in ölümsüz eseri **Kral Lear** ile yapıyor.

Aylarca süren provaların ardından sahnelenecek bu dramatik eseri kaçırmayın!

🎭 **Oyun:** Kral Lear
📅 **Tarih:** 8 Haziran 2026
⏰ **Saat:** 19:30
📍 **Yer:** DPÜ Evliya Çelebi Yerleşkesi Kırmızı Salon

*Girişler ücretsiz ve biletsizdir. Kapılar 19:00'da açılacaktır.*`,
      type: 'CULTURAL',
      sourceUrl: 'https://www.dpu.edu.tr/index/etkinlik/5332/dpu-tiyatro-toplulugu-kral-lear-gosterimi',
      location: 'DPÜ Kırmızı Salon, Evliya Çelebi Kampüsü',
      startDate: new Date('2026-06-08T19:30:00'),
      endDate: new Date('2026-06-08T22:00:00'),
      deadline: new Date('2026-06-08T19:00:00'),
      isVerified: true,
      sourceName: 'DPÜ Tiyatro Topluluğu',
      imageUrl: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800',
      tags: ['tiyatro-sinema', 'muzik-konser'],
    },
    {
      title: 'Kütahya Belediyesi 1. Gençlik ve Doğa Sporları Şenliği',
      description: 'Frig Vadisi Tabiat Parkı\'nda kamp, trekking, tırmanış ve konserlerle dolu eşsiz bir haftasonu etkinliği.',
      content: `Kütahya Belediyesi ve Gençlik Spor İl Müdürlüğü katkılarıyla düzenlenen **Doğa Sporları Şenliği** sizleri bekliyor!

DPÜ öğrencileri için kampüsten ücretsiz servis kalkacaktır.

**Etkinlik İçeriği:**
* Frig Vadisi Tarih Yürüyüşü (7 km)
* Kaya Tırmanışı Başlangıç Eğitimi
* Kamp Ateşi Başında Canlı Müzik
* Kano Yarışları

**Ücretsiz Hizmetler:** Kamp alanı, çadır desteği, akşam yemeği ve ulaşım belediyemizce karşılanacaktır.

**Kayıt:** Kontenjan 150 öğrenci ile sınırlı olduğundan ön kayıt zorunludur.`,
      type: 'EVENT',
      sourceUrl: 'https://www.kutahya.bel.tr/etkinlik/1-genclik-ve-doga-sporlari-senligi-basvurulari',
      location: 'Kütahya Frig Vadisi Tabiat Kamp Alanı',
      startDate: new Date('2026-06-20T08:00:00'),
      endDate: new Date('2026-06-21T18:00:00'),
      deadline: new Date('2026-06-17T17:00:00'),
      isVerified: true,
      sourceName: 'Kütahya Belediyesi',
      imageUrl: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=800',
      tags: ['doga-sporlari', 'muzik-konser', 'gonulluluk-projeleri'],
    },
    {
      title: 'TÜBİTAK 2209-A Üniversite Öğrencileri Araştırma Projeleri Eğitimi',
      description: 'Proje önerisi nasıl yazılır? TÜBİTAK desteği nasıl alınır? Akademisyenler eşliğinde uygulamalı eğitim semineri.',
      content: `Kendi akademik araştırmanızı yapıp TÜBİTAK'tan fon desteği almak ister misiniz?

DPÜ Proje Destek Ofisi ve Mühendislik Fakültesi Dekanlığı ortaklığıyla düzenlenen **TÜBİTAK 2209-A Proje Hazırlama Eğitimi** gerçekleştirilecektir.

**Neler Öğreneceksiniz?**
* Proje Başlığı ve Özet Yazımı
* Özgün Değer ve Metodoloji Yapılandırma
* Bütçe Planlama ve İş-Paketleri Tasarımı
* Hakemlerin Dikkat Ettiği Kritik Kriterler

*Tüm 2. ve 3. sınıf lisans öğrencilerimizin bitirme projelerini fonlandırmak üzere bu eğitime katılmalarını önemle tavsiye ederiz.*`,
      type: 'ACADEMIC',
      sourceUrl: 'https://www.tubitak.gov.tr/tr/burslar/lisans/burs-programlari/icerik-2209-a-universite-ogrencileri-arastirma-projeleri-destekleme-programi',
      location: 'Mühendislik Fakültesi M-2 Amfisi',
      startDate: new Date('2026-06-11T14:00:00'),
      endDate: new Date('2026-06-11T16:30:00'),
      deadline: new Date('2026-06-10T23:59:59'),
      isVerified: true,
      sourceName: 'DPÜ Proje Destek Ofisi',
      imageUrl: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800',
      tags: ['burs-firsatlari', 'sektor-bulusmalari'],
    },
    {
      title: 'DPÜ Engelsiz Kampüs Gönüllü Refakatçi Buluşması',
      description: 'Görme ve bedensel engelli öğrenci arkadaşlarımıza kampüs içi kütüphane, laboratuvar ve sınavlarda destek olmak için gönüllü ol.',
      content: `Değerli Gönüllülerimiz,

DPÜ Engelsiz Öğrenci Birimi olarak, yeni dönemde yerleşkelerimizde engelli arkadaşlarımızın akademik hayatını kolaylaştıracak **Akran Gönüllü Ağı** kuruyoruz.

**Gönüllülük Kapsamı:**
* Kütüphanede sesli kitap okuma ve seslendirme
* Sınavlarda okuyucu-yazıcı desteği sağlama
* Kampüs içi sosyal etkinliklerde eşlik etme

Bu anlamlı projede yer almak, sosyal sorumluluk bilincini artırmak ve Engelsiz Kampüs Gönüllülük Sertifikası almak için ilk oryantasyon toplantımıza bekliyoruz.`,
      type: 'VOLUNTEER',
      sourceUrl: 'https://engelsiz.dpu.edu.tr/index/duyuru/10321/dpu-engelsiz-kampus-gonullu-refakatci-basvurulari',
      location: 'DPÜ Engelsiz Öğrenci Birimi Ofisi (SKS Yanı)',
      startDate: new Date('2026-06-10T11:00:00'),
      endDate: new Date('2026-06-10T13:00:00'),
      deadline: new Date('2026-06-09T17:00:00'),
      isVerified: true,
      sourceName: 'DPÜ Engelsiz Öğrenci Birimi',
      imageUrl: 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=800',
      tags: ['gonulluluk-projeleri'],
    }
  ];

  for (const item of opportunities) {
    const { tags: itemTags, ...oppData } = item;
    
    await prisma.opportunity.create({
      data: {
        ...oppData,
        tags: {
          connect: itemTags.map(slug => ({ id: tags[slug].id })),
        },
      },
    });
  }

  console.log(`${opportunities.length} adet kampüs fırsatı veritabanına başarıyla eklendi.`);
  console.log('Veritabanı başarıyla tohumlandı (Seeding Completed!).');
}

main()
  .catch((e) => {
    console.error('Tohumlama hatası:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
