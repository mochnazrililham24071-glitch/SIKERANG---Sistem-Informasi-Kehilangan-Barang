'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import type { Campus, ItemType, PublicItem } from '@/lib/types';
import { CATEGORY_NAMES } from '@/lib/constants';
import { CatalogCard, locationShort } from '../item-cards';

export function KatalogView({ items, initialCategory }: { items: PublicItem[]; initialCategory: string }) {
  const [query, setQuery] = useState('');
  const [campus, setCampus] = useState<'all' | Campus>('all');
  const [type, setType] = useState<'semua' | ItemType>('semua');
  const [category, setCategory] = useState(CATEGORY_NAMES.includes(initialCategory) ? initialCategory : 'Semua');

  const list = useMemo(() => {
    const q = query.toLowerCase().trim();
    return items.filter((i) => {
      if (type !== 'semua' && i.type !== type) return false;
      if (category !== 'Semua' && i.category !== category) return false;
      if (campus !== 'all' && i.campus !== campus) return false;
      if (!q) return true;
      return [i.title, i.public_description, i.public_characteristic ?? '', locationShort(i), i.category].some((s) => s.toLowerCase().includes(q));
    });
  }, [items, query, campus, type, category]);

  return (
    <main className="app-view flex-1 w-full max-w-[1220px] mx-auto px-5 sm:px-8 py-6 pb-32 lg:pb-10 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-extrabold text-slate-900 tracking-tight">Katalog Barang</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">Telusuri daftar barang hilang dan temuan di lingkungan kampus.</p>
        </div>
        <Link prefetch={true} href="/laporkan" className="px-4 py-2.5 rounded-xl bg-cyanBrand hover:bg-cyanBrand-dark text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer">
          <Plus className="w-4 h-4" />
          <span>Laporkan Barang</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-7 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Cari barang" placeholder="Cari nama barang, merek, atau ciri khusus..." className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-cardBorder text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-cyanBrand" />
        </div>
        <div className="md:col-span-5 relative">
          <select value={campus} onChange={(e) => setCampus(e.target.value as 'all' | Campus)} aria-label="Filter kawasan" className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-cardBorder text-xs sm:text-sm font-medium text-slate-800 focus:outline-none focus:border-cyanBrand">
            <option value="all">Semua Kawasan (Kampus 1, Kampus 2 Kajen/Bojong)</option>
            <option value="Kampus 2">Kampus 2 (Kajen / Bojong)</option>
            <option value="Kampus 1">Kampus 1 (Panjang Baru)</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex items-center gap-1.5">
          {([['semua', 'Semua'], ['kehilangan', 'Kehilangan'], ['temuan', 'Temuan']] as [typeof type, string][]).map(([k, label]) => (
            <button key={k} type="button" onClick={() => setType(k)} className={type === k ? 'px-3.5 py-1.5 rounded-full text-xs font-bold bg-cyanBrand text-white cursor-pointer' : 'px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white border border-cardBorder text-slate-700 cursor-pointer'}>
              {label}
            </button>
          ))}
        </div>
        <span className="h-5 w-px bg-slate-300 mx-1 hidden sm:inline-block" />
        <div className="flex flex-wrap items-center gap-1.5">
          {['Semua', ...CATEGORY_NAMES].map((c) => (
            <button key={c} type="button" onClick={() => setCategory(c)} className={`px-3.5 py-1.5 rounded-full text-xs ${category === c ? 'font-bold bg-white border-2 border-slate-900 text-slate-900' : 'font-semibold bg-white border border-cardBorder text-slate-700 hover:border-slate-400'} cursor-pointer`}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <div className="bg-white rounded-2xl border border-cardBorder p-10 text-center text-sm text-slate-500">Tidak ada barang yang sesuai dengan filter pencarian.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {list.map((i) => <CatalogCard key={i.id} item={i} />)}
        </div>
      )}
    </main>
  );
}
