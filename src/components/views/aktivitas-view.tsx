'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Calendar, Plus, User } from 'lucide-react';
import type { PublicItem } from '@/lib/types';
import { CAMPUS_AREA } from '@/lib/constants';
import { formatDateTimeFull } from '@/lib/format';
import { ItemThumb, StatusBadge, TypeBadge } from '../ui';
import { ItemIllustration, illustrationForCategory } from '../svg/item-illustration';
import { useUser } from '../providers';

export interface MyClaim {
  id: string;
  status: 'MENUNGGU' | 'DISETUJUI' | 'DITOLAK';
  created_at: string;
  item: { id: string; title: string; type: 'kehilangan' | 'temuan'; category: string; photo_url: string | null } | null;
}

type Filter = 'semua' | 'kehilangan' | 'temuan' | 'dicari' | 'selesai';

export function AktivitasView({ items, pendingClaims, myClaims }: { items: PublicItem[]; pendingClaims: Record<string, number>; myClaims: MyClaim[] }) {
  const user = useUser();
  const [tab, setTab] = useState<'laporan' | 'klaim'>('laporan');
  const [filter, setFilter] = useState<Filter>('semua');

  const stats = useMemo(
    () => ({
      total: items.length,
      hilang: items.filter((i) => i.type === 'kehilangan').length,
      temuan: items.filter((i) => i.type === 'temuan').length,
      proses: items.filter((i) => i.status !== 'SELESAI').length,
    }),
    [items],
  );

  const list = useMemo(
    () =>
      items.filter((i) => {
        if (tab === 'klaim') return i.status === 'SELESAI';
        if (filter === 'kehilangan') return i.type === 'kehilangan';
        if (filter === 'temuan') return i.type === 'temuan';
        if (filter === 'dicari') return i.status !== 'SELESAI';
        if (filter === 'selesai') return i.status === 'SELESAI';
        return true;
      }),
    [items, tab, filter],
  );

  const tabCls = (on: boolean) =>
    on ? 'pb-2.5 text-sm font-extrabold text-slate-900 border-b-2 border-cyanBrand cursor-pointer' : 'pb-2.5 text-sm font-semibold text-slate-500 border-b-2 border-transparent hover:text-slate-800 cursor-pointer';

  return (
    <main className="app-view flex-1 w-full max-w-[1220px] mx-auto px-5 sm:px-8 py-6 pb-32 lg:pb-10 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-extrabold text-slate-900 tracking-tight">Aktivitas Saya</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">Pantau riwayat laporan kehilangan, penemuan, dan status pengajuan klaim Anda.</p>
        </div>
        <Link prefetch={true} href="/laporkan" className="px-4 py-2.5 rounded-xl bg-cyanBrand hover:bg-cyanBrand-dark text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer">
          <Plus className="w-4 h-4" />
          <span>Buat Laporan Baru</span>
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Stat label="Total Laporan" value={stats.total} cls="text-slate-900" />
        <Stat label="Kehilangan" value={stats.hilang} cls="text-coralBrand" />
        <Stat label="Temuan" value={stats.temuan} cls="text-cyanBrand-dark" />
        <Stat label="Dalam Proses" value={stats.proses} cls="text-amber-700" />
      </div>

      <div className="flex items-center gap-6 border-b border-cardBorder">
        <button type="button" onClick={() => setTab('laporan')} className={tabCls(tab === 'laporan')}>Laporan Saya</button>
        <button type="button" onClick={() => setTab('klaim')} className={tabCls(tab === 'klaim')}>Riwayat Klaim &amp; Selesai</button>
      </div>

      {tab === 'laporan' && (
        <div className="flex flex-wrap items-center gap-2">
          {([['semua', 'Semua'], ['kehilangan', 'Kehilangan'], ['temuan', 'Temuan'], ['dicari', 'Aktif / Dicari'], ['selesai', 'Selesai']] as [Filter, string][]).map(([k, label]) => (
            <button key={k} type="button" onClick={() => setFilter(k)} className={filter === k ? 'px-3.5 py-1.5 rounded-full text-xs font-bold bg-cyanBrand text-white cursor-pointer' : 'px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white border border-cardBorder text-slate-700 cursor-pointer'}>
              {label}
            </button>
          ))}
        </div>
      )}

      <div className="space-y-3">
        {list.length === 0 ? (
          <div className="bg-white rounded-2xl border border-cardBorder p-8 text-center text-xs sm:text-sm text-slate-500">Belum ada data aktivitas pada filter ini.</div>
        ) : (
          list.map((item) => (
            <Link prefetch={true} key={item.id} href={`/katalog/${item.id}`} className="bg-white hover:border-cyanBrand/60 rounded-2xl border border-cardBorder p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4 transition-all cursor-pointer">
              <div className="w-24 h-24 rounded-xl overflow-hidden shrink-0 border border-slate-200"><ItemThumb item={item} /></div>
              <div className="min-w-0 flex-1 space-y-1.5">
                <h3 className="text-[16px] font-extrabold text-slate-900">{item.title}</h3>
                <div className="flex flex-wrap items-center gap-1.5">
                  <TypeBadge type={item.type} />
                  <StatusBadge status={item.status} />
                  {(pendingClaims[item.id] ?? 0) > 0 && (
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-300 text-amber-800 text-[10px] font-extrabold uppercase">{pendingClaims[item.id]} klaim masuk</span>
                  )}
                </div>
                <p className="text-xs text-slate-700 leading-relaxed line-clamp-2">{item.public_description}</p>
                <div className="pt-0.5 space-y-1 text-[11px] text-slate-500">
                  <p className="flex items-center gap-1.5"><User className="w-3.5 h-3.5 text-slate-400" /><span>{user?.name} &bull; {item.campus} ({CAMPUS_AREA[item.campus]})</span></p>
                  <p className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-slate-400" /><span>{formatDateTimeFull(item.incident_time).replace(' WIB', '')}</span></p>
                </div>
              </div>
            </Link>
          ))
        )}

        {tab === 'klaim' && myClaims.length > 0 && (
          <>
            <h2 className="pt-2 text-xs font-extrabold uppercase tracking-wider text-slate-600">Klaim yang saya ajukan</h2>
            {myClaims.map((c) =>
              c.item ? (
                <Link prefetch={true} key={c.id} href={`/katalog/${c.item.id}`} className="bg-white hover:border-cyanBrand/60 rounded-2xl border border-cardBorder p-4 flex items-center gap-4 transition-all cursor-pointer">
                  <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-slate-200">
                    {c.item.photo_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={c.item.photo_url} alt={c.item.title} className="w-full h-full object-cover" />
                    ) : (
                      <ItemIllustration kind={illustrationForCategory(c.item.category)} />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <h3 className="text-sm font-extrabold text-slate-900 truncate">{c.item.title}</h3>
                    <p className="text-[11px] text-slate-500">Diajukan {formatDateTimeFull(c.created_at).replace(' WIB', '')}</p>
                  </div>
                  <ClaimPill status={c.status} />
                </Link>
              ) : null,
            )}
          </>
        )}
      </div>
    </main>
  );
}

function Stat({ label, value, cls }: { label: string; value: number; cls: string }) {
  return (
    <div className="bg-white rounded-2xl border border-cardBorder p-4">
      <p className="text-[11px] font-bold text-slate-500 uppercase">{label}</p>
      <p className={`text-2xl font-extrabold ${cls} mt-1 tabular-nums`}>{value}</p>
    </div>
  );
}

function ClaimPill({ status }: { status: MyClaim['status'] }) {
  if (status === 'DISETUJUI') return <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-extrabold uppercase">DISETUJUI</span>;
  if (status === 'DITOLAK') return <span className="px-2.5 py-0.5 rounded-full bg-coralBrand-soft border border-coralBrand-border text-coralBrand-text text-[10px] font-extrabold uppercase">DITOLAK</span>;
  return <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-300 text-amber-800 text-[10px] font-extrabold uppercase">MENUNGGU</span>;
}
