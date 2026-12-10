import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';

/** Kepala halaman khusus (breadcrumb + judul + tombol "Kembali ke Profil") — sama dengan prototipe. */
export function InfoPageHeader({ crumb, title }: { crumb: string; title: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="space-y-2">
        <div className="text-xs sm:text-sm font-medium text-slate-500">
          <Link href="/profil" prefetch={true} className="hover:text-slate-800 cursor-pointer">Profil Pengguna</Link>
          <span className="mx-1.5">/</span>
          <span className="font-extrabold text-slate-900">{crumb}</span>
        </div>
        <h1 className="text-[24px] sm:text-[26px] font-extrabold text-slate-900 tracking-tight">{title}</h1>
      </div>
      <Link href="/profil" prefetch={true} className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-xs font-bold text-slate-800 cursor-pointer">
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Kembali ke Profil</span>
      </Link>
    </div>
  );
}

export function InfoMain({ children }: { children: ReactNode }) {
  return <main className="app-view flex-1 w-full max-w-[1140px] mx-auto px-5 sm:px-8 py-6 pb-32 lg:pb-10 space-y-5">{children}</main>;
}
