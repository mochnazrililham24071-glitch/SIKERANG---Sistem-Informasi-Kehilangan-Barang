'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { BadgeCheck, MessageSquare, Moon, Plus, Search, Sun, MapPin } from 'lucide-react';
import type { PublicItem } from '@/lib/types';
import { CATEGORIES } from '@/lib/constants';
import { getBadgeTierInfo } from '@/lib/badges';
import { LatestCard, locationShort } from '../item-cards';
import { CATEGORY_ICON, UserAvatar } from '../ui';
import { OceanWaves } from '../svg/ocean-waves';
import { MemberCardShell, ShellBadge } from '../svg/shell-badge';
import { NotificationBell } from '../notification-bell';
import { useTheme, useUser } from '../providers';

type Filter = 'semua' | 'kehilangan' | 'temuan';

export function BerandaView({ items }: { items: PublicItem[] }) {
  const user = useUser();
  const { isDark, toggle } = useTheme();
  const [filter, setFilter] = useState<Filter>('semua');
  const [query, setQuery] = useState('');

  const info = getBadgeTierInfo(user?.points ?? 0);
  const ThemeIcon = isDark ? Sun : Moon;

  const latest = useMemo(() => {
    const q = query.toLowerCase().trim();
    return items
      .filter((i) => (filter === 'semua' || i.type === filter) && (!q || i.title.toLowerCase().includes(q) || locationShort(i).toLowerCase().includes(q) || i.category.toLowerCase().includes(q)))
      .slice(0, 12);
  }, [items, filter, query]);

  return (
    <main className="app-view flex-1 w-full max-w-[1220px] mx-auto px-5 sm:px-8 py-6 pb-32 lg:pb-10 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-[26px] font-extrabold text-slate-900 tracking-tight">Beranda</h1>
        <div className="flex items-center gap-2.5 sm:gap-3.5">
          <button type="button" onClick={toggle} className="px-3 py-1.5 rounded-full bg-white border border-cardBorder hover:border-cyanBrand text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer" title="Mode Gelap Nyaman Mata">
            <ThemeIcon className="w-3.5 h-3.5 text-cyanBrand-dark" />
            <span className="hidden sm:inline">{isDark ? 'Mode Terang' : 'Mode Gelap'}</span>
          </button>
          <NotificationBell />
          <Link prefetch={true} href="/chat" className="p-2 rounded-full hover:bg-slate-200/70 text-slate-700 transition-colors cursor-pointer" aria-label="Pesan Klaim">
            <MessageSquare className="w-5 h-5" />
          </Link>
          {user ? (
            <Link prefetch={true} href="/profil" id="berandaTopAvatar" aria-label="Profil" className="w-9 h-9 rounded-full bg-[#334155] text-white font-bold text-sm flex items-center justify-center overflow-hidden cursor-pointer hover:opacity-90">
              <UserAvatar user={user} />
            </Link>
          ) : (
            <Link prefetch={true} href="/login" className="px-4 py-2 rounded-full bg-cyanBrand hover:bg-cyanBrand-dark text-white text-xs font-bold cursor-pointer">Masuk</Link>
          )}
        </div>
      </div>

      {/* Banner sambutan + Kartu Anggota */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-8 bg-navyBanner rounded-2xl px-7 py-7 text-white relative overflow-hidden flex flex-col justify-center min-h-[138px] border border-white/10">
          <div className="pointer-events-none absolute -right-8 -bottom-10 w-64 h-48 rounded-full bg-[#26D6E8]/14 blur-2xl" />
          <OceanWaves />
          <div className="relative z-10">
            <p className="text-[22px] sm:text-[26px] font-bold leading-snug tracking-tight">
              Assalamu’alaikum,<br />
              <span id="berandaGreetingName">Halo, {user ? user.name : 'Sahabat Kampus'}.</span>
            </p>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-2xl border border-cardBorder overflow-hidden flex flex-col justify-between relative shadow-xs">
          <div className="bg-cyanBrand px-4 py-2 flex items-center justify-between text-white">
            <span className="text-[10px] font-extrabold tracking-[0.08em] uppercase">KARTU ANGGOTA SIKERANG</span>
            <span className="font-mono text-[10px] font-bold text-white/90">SKR-2026</span>
          </div>
          <div className="px-4 py-3.5 flex-1 flex flex-col justify-between relative z-10">
            {user ? (
              <>
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[16px] font-extrabold text-slate-900 truncate">{user.name}</p>
                    <p className="text-[11.5px] font-semibold text-cyanBrand-dark mt-0.5">Komunitas Amanah Kampus</p>
                  </div>
                  <div className="w-13 h-12 shrink-0 flex items-center justify-center" title="Kerang Kipas Mutiara SIKERANG">
                    <MemberCardShell />
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-coralBrand-soft border border-coralBrand-border text-coralBrand-text text-[10px] font-extrabold tracking-wide uppercase">
                    <BadgeCheck className="w-3 h-3 text-coralBrand-orange" />
                    AKTIF • TERPERCAYA
                  </span>
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-extrabold ${info.tier.pillClass}`}>
                    <ShellBadge tier={info.tier} locked={info.isStarter} className="w-4 h-4 shrink-0" />
                    <span>{info.activeTitle}</span>
                  </span>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[15px] font-extrabold text-slate-900">Gabung Komunitas Amanah</p>
                    <p className="text-[11.5px] font-medium text-slate-600 mt-0.5">Masuk untuk melapor, mengklaim, dan mengumpulkan poin.</p>
                  </div>
                  <div className="w-13 h-12 shrink-0"><MemberCardShell /></div>
                </div>
                <div className="mt-3 flex gap-2">
                  <Link prefetch={true} href="/login" className="px-4 py-2 rounded-xl bg-cyanBrand hover:bg-cyanBrand-dark text-white text-xs font-bold cursor-pointer">Masuk</Link>
                  <Link prefetch={true} href="/register" className="px-4 py-2 rounded-xl border border-cyanBrand text-cyanBrand-dark text-xs font-bold hover:bg-cyanBrand-soft/40 cursor-pointer">Daftar</Link>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Tombol cepat + pencarian */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <Link prefetch={true} href="/laporkan?mode=kehilangan" className="px-5 py-3 rounded-xl bg-coralBrand-orange hover:bg-[#BE4322] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0">
          <Plus className="w-4 h-4" />
          <span>Lapor Kehilangan</span>
        </Link>
        <Link prefetch={true} href="/laporkan?mode=temuan" className="px-5 py-3 rounded-xl bg-white hover:bg-cyanBrand-soft/40 text-cyanBrand-dark border border-cyanBrand font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0">
          <span>Lapor Penemuan</span>
        </Link>
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari barang yang hilang atau..."
            aria-label="Cari barang"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-cardBorder text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-cyanBrand"
          />
        </div>
      </div>

      {/* Jelajahi Kategori */}
      <section className="space-y-3">
        <h2 className="text-[17px] font-extrabold text-slate-900">Jelajahi Kategori</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
          {CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICON[cat.icon];
            return (
              <Link prefetch={true} key={cat.name} href={`/katalog?kategori=${encodeURIComponent(cat.name)}`} className="bg-white hover:border-cyanBrand hover:bg-cyanBrand-soft/30 rounded-xl border border-cardBorder px-3.5 py-2.5 flex items-center gap-2.5 text-left transition-all cursor-pointer group">
                <div className="w-8 h-8 rounded-lg bg-cyanBrand-soft text-cyanBrand-dark flex items-center justify-center shrink-0 group-hover:bg-cyanBrand group-hover:text-white transition-colors">
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-slate-800 truncate">{cat.name}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Laporan Terbaru */}
      <section className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[17px] font-extrabold text-slate-900">Laporan Terbaru</h2>
          <div className="flex items-center gap-2.5">
            <div className="inline-flex items-center bg-white border border-cardBorder rounded-xl p-1 text-xs font-semibold">
              {([['semua', 'Semua'], ['kehilangan', 'Hilang'], ['temuan', 'Ditemukan']] as [Filter, string][]).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  className={filter === key ? 'px-3 py-1 rounded-lg bg-slate-100 text-slate-900 font-bold cursor-pointer' : 'px-3 py-1 rounded-lg text-slate-500 hover:text-slate-800 cursor-pointer'}
                >
                  {label}
                </button>
              ))}
            </div>
            <Link prefetch={true} href="/peta" className="px-3.5 py-2 rounded-xl bg-white border border-cardBorder hover:bg-slate-50 text-xs font-bold text-slate-800 inline-flex items-center gap-1.5 cursor-pointer">
              <MapPin className="w-3.5 h-3.5 text-slate-700" />
              <span>Peta Kampus</span>
            </Link>
          </div>
        </div>

        {latest.length === 0 ? (
          <div className="bg-white rounded-2xl border border-cardBorder p-8 text-center text-xs sm:text-sm text-slate-500">
            {items.length === 0 ? 'Belum ada laporan. Jadilah yang pertama melaporkan barang.' : 'Tidak ada laporan terbaru yang sesuai dengan pencarian Anda.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {latest.map((i) => <LatestCard key={i.id} item={i} />)}
          </div>
        )}
      </section>
    </main>
  );
}
