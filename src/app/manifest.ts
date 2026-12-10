import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'SIKERANG — Sistem Informasi Kehilangan Barang',
    short_name: 'SIKERANG',
    description: 'Lapor, cari, dan klaim barang hilang atau temuan di UIN K.H. Abdurrahman Wahid Pekalongan.',
    id: '/',
    start_url: '/?source=pwa',
    scope: '/',
    display: 'standalone', // layar penuh tanpa address bar; status bar HP tetap terlihat
    orientation: 'portrait',
    background_color: '#0B192C',
    theme_color: '#0B192C',
    lang: 'id',
    categories: ['education', 'utilities'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Lapor Kehilangan', url: '/laporkan?mode=kehilangan', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
      { name: 'Lapor Penemuan', url: '/laporkan?mode=temuan', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
      { name: 'Peta Kampus', url: '/peta', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
    ],
  };
}
