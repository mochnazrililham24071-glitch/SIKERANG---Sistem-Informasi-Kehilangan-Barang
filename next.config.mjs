import withSerwistInit from '@serwist/next';
import { randomUUID } from 'node:crypto';

// Service Worker (PWA). Dimatikan saat `next dev` agar tidak mengganggu hot reload.
const withSerwist = withSerwistInit({
  swSrc: 'src/app/sw.ts',
  swDest: 'public/sw.js',
  disable: process.env.NODE_ENV === 'development',
  additionalPrecacheEntries: [{ url: '/offline', revision: randomUUID() }],
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  eslint: { ignoreDuringBuilds: true },
  experimental: {
    // Next 15 secara bawaan TIDAK menyimpan halaman dinamis di cache router (dynamic: 0), sehingga hasil prefetch
    // terbuang. Dengan nilai ini, berpindah tab ke halaman yang baru dikunjungi/di-prefetch tampil seketika.
    // Mutasi (laporan, klaim, poin) memakai revalidatePath → cache ini otomatis dibersihkan.
    staleTimes: { dynamic: 30, static: 180 },
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      {
        source: '/sw.js',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' },
          { key: 'Service-Worker-Allowed', value: '/' },
        ],
      },
    ];
  },
};

export default withSerwist(nextConfig);
