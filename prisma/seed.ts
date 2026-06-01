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
