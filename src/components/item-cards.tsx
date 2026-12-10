import Link from 'next/link';
import { Calendar, MapPin } from 'lucide-react';
import type { PublicItem } from '@/lib/types';
import { formatDateShort, formatDateTimeFull } from '@/lib/format';
import { ItemThumb, TypeBadge } from './ui';

export const locationShort = (i: PublicItem) => (i.room_detail ? `${i.building_zone} (${i.room_detail})` : i.building_zone);

/** Kartu "Laporan Terbaru" (Beranda) */
export function LatestCard({ item }: { item: PublicItem }) {
  return (
    <Link prefetch={true} href={`/katalog/${item.id}`} className="bg-white hover:border-cyanBrand/60 rounded-2xl border border-cardBorder p-4 flex items-center gap-4 transition-all cursor-pointer">
      <div className="w-[76px] h-[76px] rounded-xl overflow-hidden shrink-0 border border-slate-200">
        <ItemThumb item={item} />
      </div>
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex items-center justify-between gap-2">
          <TypeBadge type={item.type} />
          <span className="text-[11px] font-bold text-cyanBrand-dark hover:underline">Detail &rarr;</span>
        </div>
        <h3 className="text-[14px] font-extrabold text-slate-900 leading-snug truncate">{item.title}</h3>
        <p className="text-[11px] text-slate-600 truncate">Lokasi: {locationShort(item)}</p>
        <p className="text-[11px] text-slate-500 truncate">Waktu: {formatDateTimeFull(item.incident_time)}</p>
      </div>
    </Link>
  );
}

/** Kartu katalog */
export function CatalogCard({ item }: { item: PublicItem }) {
  return (
    <div className="bg-white rounded-2xl border border-cardBorder p-4 flex flex-col justify-between hover:border-cyanBrand/60 transition-all">
      <div>
        <div className="flex items-start gap-3">
          <div className="w-[74px] h-[74px] rounded-xl overflow-hidden shrink-0 border border-slate-200">
            <ItemThumb item={item} />
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <h3 className="text-[14px] font-extrabold text-slate-900 leading-snug">{item.title}</h3>
            <div><TypeBadge type={item.type} /></div>
            <p className="text-[11px] text-slate-600 flex items-center gap-1">
              <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
              <span className="truncate">{locationShort(item)}</span>
            </p>
            <p className="text-[11px] text-slate-500 flex items-center gap-1">
              <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
              <span>{formatDateShort(item.incident_time)}</span>
            </p>
          </div>
        </div>
        <p className="text-xs text-slate-700 mt-3 line-clamp-2 leading-relaxed">{item.public_description}</p>
      </div>
      <div className="mt-3 pt-2.5 border-t border-slate-100 text-right">
        <Link prefetch={true} href={`/katalog/${item.id}`} className="text-xs font-extrabold text-slate-900 hover:text-cyanBrand-dark cursor-pointer">
          Lihat Detail
        </Link>
      </div>
    </div>
  );
}
