import type { Metadata, Viewport } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import { Providers } from '@/components/providers';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], variable: '--font-jakarta', display: 'swap' });
const inter = Inter({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], variable: '--font-inter', display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'SIKERANG — Sistem Informasi Kehilangan Barang', template: '%s · SIKERANG' },
  description: 'Lapor, cari, dan klaim barang hilang atau temuan di lingkungan UIN K.H. Abdurrahman Wahid Pekalongan (UIN Gus Dur).',
  applicationName: 'SIKERANG',
  appleWebApp: { capable: true, title: 'SIKERANG', statusBarStyle: 'black-translucent' },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: '#0B192C',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

// Pasang class "dark" sebelum render pertama agar tidak berkedip (preferensi tersimpan / mengikuti sistem)
const themeScript = `try{var t=localStorage.getItem('sikerang-theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning className={`${jakarta.variable} ${inter.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="bg-pageBg text-slate-900 font-sans antialiased selection:bg-cyanBrand selection:text-white transition-colors duration-200">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
