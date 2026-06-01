import type { Metadata } from 'next';
import { Inter, Outfit } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/context/theme-context';
import { AuthProvider } from '@/context/auth-context';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'KampüsFırsatları | Üniversite Öğrencileri için Akıllı Fırsat Platformu',
  description: 'DPÜ ve Türkiye genelindeki tüm üniversite öğrencilerinin etkinlikler, burslar, stajlar, kulüp faaliyetleri ve Erasmus duyurularını tek bir yerden takip edebileceği akıllı entegrasyon platformu.',
  keywords: 'kampüs, üniversite, dpu, kütahya dumlupınar üniversitesi, burs, staj, erasmus, kulüp etkinlikleri, öğrenci, akıllı eşleştirme',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className={`${inter.variable} ${outfit.variable}`} suppressHydrationWarning>
      <body className="font-sans antialiased text-gray-900 bg-gray-50 dark:bg-gray-950 dark:text-gray-100 transition-colors duration-200 min-h-screen flex flex-col">
        <ThemeProvider>
          <AuthProvider>
            {children}
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
