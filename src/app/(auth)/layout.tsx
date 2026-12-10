import Link from 'next/link';
import { SikerangMark } from '@/components/svg/sikerang-mark';
import { OceanWaves } from '@/components/svg/ocean-waves';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen lg:grid lg:grid-cols-12">
      {/* Panel merek navy */}
      <section className="lg:col-span-5 bg-navySidebar text-white relative overflow-hidden px-8 py-8 lg:py-12 flex lg:flex-col items-center lg:justify-center gap-4 lg:gap-6 text-center">
        <div className="absolute inset-0 pointer-events-none opacity-80"><OceanWaves /></div>
        <Link prefetch={true} href="/" className="relative z-10 flex lg:flex-col items-center gap-3 lg:gap-4" aria-label="SIKERANG — Beranda">
          <div className="w-[56px] h-[54px] lg:w-[132px] lg:h-[126px]"><SikerangMark variant="glow" /></div>
          <div className="text-left lg:text-center">
            <span className="block text-xl lg:text-[34px] font-extrabold tracking-[0.04em] leading-none">SIKERANG</span>
            <span className="block text-[7px] lg:text-[10px] font-bold tracking-[0.06em] uppercase text-[#26D6E8] mt-1 lg:mt-2">SISTEM INFORMASI KEHILANGAN BARANG</span>
          </div>
        </Link>
        <p className="relative z-10 hidden lg:block text-sm text-slate-300 max-w-xs leading-relaxed">
          Lapor, cari, dan kembalikan barang di lingkungan UIN K.H. Abdurrahman Wahid Pekalongan — Kampus 1 dan Kampus 2.
        </p>
      </section>

      {/* Formulir */}
      <section className="lg:col-span-7 flex items-center justify-center px-5 py-8 sm:px-8">
        <div className="w-full max-w-[440px]">
          {children}
          <p className="mt-4 text-center text-[11px] font-semibold text-slate-500">
            <Link prefetch={true} href="/tentang" className="hover:text-cyanBrand-dark hover:underline">Tentang Aplikasi</Link>
            <span className="mx-2">•</span>
            <Link prefetch={true} href="/kebijakan-privasi" className="hover:text-cyanBrand-dark hover:underline">Kebijakan Privasi</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
