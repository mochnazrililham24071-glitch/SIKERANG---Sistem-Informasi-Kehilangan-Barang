'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Compass, MapPin } from 'lucide-react';
import type { PublicItem } from '@/lib/types';
import { CAMPUS_ADDRESS } from '@/lib/constants';
import { formatDateShort } from '@/lib/format';
import { buildCampusMapSvg, buildPinSvg, getMapTheme } from '@/lib/campus-map';
import { ItemThumb, TypeBadge } from '../ui';
import { locationShort } from '../item-cards';
import { useTheme } from '../providers';

type Filter = 'semua' | 'kehilangan' | 'temuan';

export function PetaView({ items }: { items: PublicItem[] }) {
  const { isDark } = useTheme();
  const [campus, setCampus] = useState<'Kampus 1' | 'Kampus 2'>('Kampus 2');
  const [filter, setFilter] = useState<Filter>('semua');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);

  const campusItems = useMemo(() => items.filter((i) => i.campus === campus && (filter === 'semua' || i.type === filter)), [items, campus, filter]);
  const selected = campusItems.find((i) => i.id === selectedId) ?? campusItems[0] ?? null;

  const mapHtml = useMemo(() => {
    // geser pin yang berbagi koordinat gedung yang sama
    const groups = new Map<string, PublicItem[]>();
    campusItems.forEach((i) => {
      const k = `${i.pin_x},${i.pin_y}`;
      groups.set(k, [...(groups.get(k) ?? []), i]);
    });
    const pins = campusItems
      .map((i) => {
        const g = groups.get(`${i.pin_x},${i.pin_y}`)!;
        const x = i.pin_x + (g.indexOf(i) - (g.length - 1) / 2) * 22;
        return buildPinSvg(i.id, i.type, x, i.pin_y, !!selected && i.id === selected.id);
      })
      .join('');
    return buildCampusMapSvg(campus === 'Kampus 2', getMapTheme(isDark), pins);
  }, [campusItems, selected, campus, isDark]);

  const onMapClick = (e: React.MouseEvent) => {
    const el = (e.target as Element).closest('[data-pin-id]');
    if (el) setSelectedId(el.getAttribute('data-pin-id'));
  };

  const campusBtn = (on: boolean) =>
    on ? 'px-4 py-1.5 rounded-full text-xs font-bold bg-cyanBrand text-white transition-colors cursor-pointer' : 'px-4 py-1.5 rounded-full text-xs font-bold text-slate-700 transition-colors cursor-pointer';
  const filterBtn = (on: boolean) =>
    on ? 'px-3.5 py-1.5 rounded-full text-xs font-bold bg-cyanBrand text-white cursor-pointer' : 'px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white border border-cardBorder text-slate-700 cursor-pointer';

  return (
    <main className="app-view flex-1 w-full max-w-[1220px] mx-auto px-5 sm:px-8 py-6 pb-32 lg:pb-10 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-[26px] font-extrabold text-slate-900 tracking-tight">Peta &amp; Denah Kampus</h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">Denah interaktif <span className="font-bold text-slate-800">UIN K.H. Abdurrahman Wahid Pekalongan</span> — pantau titik barang hilang dan temuan.</p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyanBrand-soft border border-cyanBrand/30 text-cyanBrand-dark text-[11px] font-bold">
          <MapPin className="w-3.5 h-3.5" />
          <span>{CAMPUS_ADDRESS[campus]}</span>
        </span>
      </div>

      <div className="inline-flex flex-wrap items-center bg-white border border-cardBorder rounded-2xl sm:rounded-full p-1 gap-1">
        <button type="button" onClick={() => setCampus('Kampus 1')} className={campusBtn(campus === 'Kampus 1')}>Kampus 1 (Jl. Kusumabangsa)</button>
        <button type="button" onClick={() => setCampus('Kampus 2')} className={campusBtn(campus === 'Kampus 2')}>Kampus 2 (Kajen / Bojong)</button>
      </div>

      <div className="flex items-center gap-2">
        {([['semua', 'Semua Titik'], ['kehilangan', 'Kehilangan'], ['temuan', 'Temuan']] as [Filter, string][]).map(([k, l]) => (
          <button key={k} type="button" onClick={() => setFilter(k)} className={filterBtn(filter === k)}>{l}</button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-8 bg-white rounded-2xl border border-cardBorder p-2.5 sm:p-3 relative overflow-hidden min-h-[450px] flex items-center justify-center">
          <div className="absolute top-4 left-4 z-10 w-9 h-9 rounded-full bg-white/95 border border-slate-300 flex flex-col items-center justify-center text-[9px] font-extrabold text-slate-800 shadow-sm">
            <span>U</span>
            <Compass className="w-3.5 h-3.5 text-cyanBrand-dark" />
          </div>

          <div className="absolute top-4 right-4 z-10 flex flex-col bg-white rounded-lg border border-slate-300 overflow-hidden shadow-sm">
            <button type="button" onClick={() => setZoom((z) => Math.min(1.45, z + 0.12))} title="Perbesar Denah" aria-label="Perbesar Denah" className="w-8 h-8 flex items-center justify-center hover:bg-slate-100 text-slate-800 font-bold border-b border-slate-200 cursor-pointer">+</button>
            <button type="button" onClick={() => setZoom((z) => Math.max(0.85, z - 0.12))} title="Perkecil Denah" aria-label="Perkecil Denah" className="w-8 h-8 flex items-center justify-center hover:bg-slate-100 text-slate-800 font-bold cursor-pointer">&minus;</button>
          </div>

          <div
            id="petaMapViewport"
            onClick={onMapClick}
            style={{ transform: `scale(${zoom})` }}
            className="w-full h-full pt-8 pb-12 px-1 flex items-center justify-center transition-transform duration-200"
            dangerouslySetInnerHTML={{ __html: mapHtml }}
          />

          {selected && (
            <div className="absolute bottom-3.5 right-3.5 z-20 bg-white/95 backdrop-blur-xs rounded-xl border border-slate-300 shadow-lg px-3.5 py-2.5 flex items-center gap-3 max-w-[280px]">
              <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 border border-slate-200"><ItemThumb item={selected} /></div>
              <div className="min-w-0 flex-1 text-left">
                <p className="text-xs font-extrabold text-slate-900 leading-tight truncate">{selected.title}</p>
                <p className="text-[10.5px] text-slate-600 mt-0.5 truncate">{locationShort(selected)}</p>
                <Link prefetch={true} href={`/katalog/${selected.id}`} className="text-[10.5px] font-extrabold text-cyanBrand-dark hover:underline mt-0.5 cursor-pointer">Lihat Detail &rarr;</Link>
              </div>
            </div>
          )}

          <div className="absolute bottom-3.5 left-3.5 z-10 bg-white/95 border border-slate-300 rounded-xl px-3 py-1.5 flex items-center gap-3.5 text-[11px] font-extrabold text-slate-800 shadow-sm">
            <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-coralBrand-orange inline-block" />Kehilangan</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-cyanBrand inline-block" />Temuan</span>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-2xl border border-cardBorder overflow-hidden flex flex-col">
          <div className="h-1.5 bg-coralBrand-orange w-full" />
          <div className="p-4 space-y-3 flex-1">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-slate-900">Laporan di Area Ini</h2>
              <span className="text-[11px] font-bold text-cyanBrand-dark">{campusItems.length} Titik</span>
            </div>
            <div className="space-y-2.5 max-h-[420px] overflow-y-auto">
              {campusItems.length === 0 && <p className="text-xs text-slate-500 text-center py-6">Belum ada laporan di kawasan ini.</p>}
              {campusItems.map((item) => (
                <div key={item.id} onClick={() => setSelectedId(item.id)} className={`rounded-xl border ${selected?.id === item.id ? 'border-cyanBrand bg-cyanBrand-soft/30' : 'border-cardBorder hover:border-cyanBrand/60'} p-2.5 flex items-center gap-3 transition-colors cursor-pointer`}>
                  <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-slate-200"><ItemThumb item={item} /></div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <TypeBadge type={item.type} size="sm" />
                    <p className="text-xs font-extrabold text-slate-900 leading-tight truncate">{locationShort(item)}</p>
                    <p className="text-[10.5px] text-slate-500">{formatDateShort(item.incident_time)}</p>
                    <Link prefetch={true} href={`/katalog/${item.id}`} onClick={(e) => e.stopPropagation()} className="text-[11px] font-bold text-slate-800 underline hover:text-cyanBrand-dark cursor-pointer">Lihat Detail</Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
