import { SikerangMark } from '@/components/svg/sikerang-mark';

export const metadata = { title: 'Offline' };

export default function OfflinePage() {
  return (
    <main className="min-h-screen bg-navySidebar text-white flex flex-col items-center justify-center text-center px-6 gap-4">
      <div className="w-24 h-24"><SikerangMark /></div>
      <h1 className="text-2xl font-extrabold">Anda sedang offline</h1>
      <p className="text-sm text-slate-300 max-w-xs">SIKERANG membutuhkan koneksi internet untuk menampilkan laporan terbaru. Periksa jaringan Anda lalu muat ulang halaman ini.</p>
    </main>
  );
}
