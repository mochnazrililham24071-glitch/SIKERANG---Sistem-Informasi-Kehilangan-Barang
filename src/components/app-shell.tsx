'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { ChevronLeft, History, Home, LayoutGrid, MapPin, Moon, PlusSquare, ShieldCheck, Sun, User, X, type LucideIcon } from 'lucide-react';
import { SikerangMark } from './svg/sikerang-mark';
import { UserAvatar } from './ui';
import { useTheme, useUser } from './providers';

interface NavItem {
  key: string;
  href: string;
  label: string;
  fanLabel: string;
  icon: LucideIcon;
  // posisi kipas (px) relatif terhadap tombol kerang — sama persis dengan prototipe
  fanX: number;
  fanY: number;
}

const NAV: NavItem[] = [
  { key: 'beranda', href: '/', label: 'Beranda', fanLabel: 'Beranda', icon: Home, fanX: -124, fanY: -36 },
  { key: 'katalog', href: '/katalog', label: 'Katalog Barang', fanLabel: 'Katalog', icon: LayoutGrid, fanX: -88, fanY: -92 },
  { key: 'laporkan', href: '/laporkan', label: 'Laporkan Barang', fanLabel: 'Laporkan', icon: PlusSquare, fanX: -32, fanY: -124 },
  { key: 'aktivitas', href: '/aktivitas', label: 'Aktivitas Saya', fanLabel: 'Aktivitas', icon: History, fanX: 32, fanY: -124 },
  { key: 'peta', href: '/peta', label: 'Peta Kampus', fanLabel: 'Peta', icon: MapPin, fanX: 88, fanY: -92 },
  { key: 'profil', href: '/profil', label: 'Profil Pengguna', fanLabel: 'Profil', icon: User, fanX: 124, fanY: -36 },
];

const ADMIN_NAV: NavItem = { key: 'admin', href: '/admin', label: 'Panel Admin', fanLabel: 'Admin', icon: ShieldCheck, fanX: 0, fanY: -170 };

// Halaman turunan Profil: tab Profil tetap menyala
const PROFIL_CHILDREN = ['/poin-hadiah', '/tentang', '/kebijakan-privasi'];

function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/';
  if (href === '/profil' && PROFIL_CHILDREN.some((c) => pathname === c)) return true;
  return pathname === href || pathname.startsWith(href + '/');
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useUser();
  const { isDark, toggle } = useTheme();

  const [collapsed, setCollapsed] = useState(false);
  const [fanOpen, setFanOpen] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem('sikerang-sidebar') === '1') setCollapsed(true);
    } catch {}
  }, []);

  useEffect(() => {
    setFanOpen(false);
  }, [pathname]);

  // Pemanasan: begitu shell tampil, prefetch semua tab utama agar perpindahan terasa instan
  useEffect(() => {
    NAV.forEach((n) => router.prefetch(n.href));
  }, [router]);

  const toggleSidebar = useCallback(() => {
    setCollapsed((c) => {
      const next = !c;
      try {
        localStorage.setItem('sikerang-sidebar', next ? '1' : '0');
      } catch {}
      return next;
    });
  }, []);

  const ThemeIcon = isDark ? Sun : Moon;
  const activeNav = NAV.find((n) => isActive(pathname, n.href));
  const TriggerIcon = fanOpen ? X : (activeNav?.icon ?? Home);

  return (
    <>
      <div className="min-h-screen flex flex-col lg:flex-row">
        {/* ===================== SIDEBAR DESKTOP (Navy, lipat + logo berputar 90°) ===================== */}
        <aside
          id="desktopSidebar"
          data-collapsed={collapsed ? 'true' : 'false'}
          className={
            collapsed
              ? 'hidden lg:flex lg:w-[86px] lg:shrink-0 lg:flex-col lg:justify-between bg-navySidebar text-white px-3 py-7 sticky top-0 h-screen select-none z-30 relative'
              : 'hidden lg:flex lg:w-[250px] lg:shrink-0 lg:flex-col lg:justify-between bg-navySidebar text-white px-5 py-7 sticky top-0 h-screen select-none z-30 relative'
          }
        >
          <button
            type="button"
            id="desktopSidebarToggleBtn"
            onClick={toggleSidebar}
            title="Tutup / Buka Sidebar"
            aria-label="Tutup atau Buka Sidebar"
            aria-expanded={!collapsed}
            className="absolute -right-3.5 top-9 z-40 w-7 h-7 rounded-full bg-navySidebar hover:bg-cyanBrand text-cyanBrand-bright hover:text-white border border-white/25 shadow-md flex items-center justify-center transition-colors duration-200 cursor-pointer focus:outline-none"
          >
            <ChevronLeft id="desktopSidebarToggleIcon" className="w-4 h-4 transition-transform duration-300" style={{ transform: collapsed ? 'rotate(180deg)' : 'rotate(0deg)' }} />
          </button>

          <div>
            <Link
              href="/"
              prefetch={true}
              id="desktopSidebarBrandBtn"
              title="SIKERANG — Beranda"
              className={`w-full flex flex-col items-center text-center ${collapsed ? 'mb-6' : 'mb-8'} group cursor-pointer focus:outline-none`}
            >
              <div id="desktopSidebarLogoSvg" className={collapsed ? 'w-[54px] h-[52px] mb-0' : 'w-[88px] h-[84px] mb-2'}>
                <div className="w-full h-full transition-transform duration-300 group-hover:scale-105">
                  <SikerangMark variant="glow" />
                </div>
              </div>
              <div
                id="desktopSidebarBrandText"
                className={
                  collapsed
                    ? 'flex flex-col items-center max-h-0 opacity-0 pointer-events-none overflow-hidden'
                    : 'flex flex-col items-center max-h-20 opacity-100 overflow-hidden'
                }
              >
                <span className="text-[25px] font-extrabold tracking-[0.04em] text-white leading-none">SIKERANG</span>
                <span className="text-[8.2px] font-bold tracking-[0.06em] uppercase text-[#26D6E8] mt-1.5 leading-tight">SISTEM INFORMASI KEHILANGAN BARANG</span>
              </div>
            </Link>

            <nav className="space-y-2" aria-label="Navigasi Utama">
              {NAV.filter((n) => n.key !== 'profil').map((n) => (
                <DesktopNavLink key={n.key} item={n} active={isActive(pathname, n.href)} collapsed={collapsed} />
              ))}
            </nav>
          </div>

          <div className="pt-4 border-t border-white/10">
            {NAV.filter((n) => n.key === 'profil').map((n) => (
              <DesktopNavLink key={n.key} item={n} active={isActive(pathname, n.href)} collapsed={collapsed} />
            ))}
            {user?.isAdmin && <DesktopNavLink item={ADMIN_NAV} active={isActive(pathname, ADMIN_NAV.href)} collapsed={collapsed} />}
          </div>
        </aside>

        {/* ===================== AREA KERJA UTAMA ===================== */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top bar HP */}
          <header className="lg:hidden sticky top-0 z-30 bg-navySidebar text-white px-4 py-3 flex items-center justify-between shadow-sm">
            <Link href="/" prefetch={true} className="flex items-center gap-2.5 cursor-pointer">
              <SikerangMark variant="flat" className="w-[42px] h-[40px] shrink-0" />
              <div className="text-left">
                <span className="block font-extrabold text-sm tracking-wide leading-none">SIKERANG</span>
                <span className="block text-[6.5px] font-bold tracking-[0.05em] uppercase text-[#26D6E8] mt-0.5 leading-none">SISTEM INFORMASI KEHILANGAN BARANG</span>
              </div>
            </Link>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggle}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                title="Ganti Mode Gelap / Terang"
                aria-label="Ganti Mode Gelap / Terang"
              >
                <ThemeIcon className="w-4 h-4" />
              </button>
              {user ? (
                <Link href="/profil" prefetch={true} id="mobileTopAvatar" aria-label="Profil" className="w-8 h-8 rounded-full bg-cyanBrand text-white font-bold text-xs flex items-center justify-center overflow-hidden cursor-pointer">
                  <UserAvatar user={user} />
                </Link>
              ) : (
                <Link prefetch={true} href="/login" className="px-3 h-8 rounded-full bg-cyanBrand hover:bg-cyanBrand-dark text-white font-bold text-xs flex items-center cursor-pointer">
                  Masuk
                </Link>
              )}
            </div>
          </header>

          {children}
        </div>
      </div>

      {/* ===================== KERANG KIPAS (NAVBAR HP) ===================== */}
      <div
        id="mobileFanBackdrop"
        onClick={() => setFanOpen(false)}
        className={`lg:hidden ${fanOpen ? '' : 'hidden'} fixed inset-0 z-30 bg-slate-950/40 backdrop-blur-[2px] transition-opacity duration-300`}
      />

      <div
        id="mobileFanRoot"
        data-open={fanOpen ? 'true' : 'false'}
        className="lg:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[76px] h-[68px] select-none"
      >
        {/* Aura kipas kerang yang membuka */}
        <div
          id="mobileFanShellBackplate"
          className={`pointer-events-none absolute left-1/2 bottom-[6px] -translate-x-1/2 w-[332px] h-[196px] ${fanOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.25]'}`}
        >
          <svg viewBox="0 0 340 200" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M170 184 L20 142 C10 112 24 84 52 78 L170 184 Z" fill="#0D8A99" fillOpacity="0.22" stroke="#26D6E8" strokeOpacity="0.55" strokeWidth="1.5" />
            <path d="M170 184 L52 78 C58 46 86 28 114 34 L170 184 Z" fill="#0D8A99" fillOpacity="0.26" stroke="#26D6E8" strokeOpacity="0.6" strokeWidth="1.5" />
            <path d="M170 184 L114 34 C132 12 156 10 170 22 L170 184 Z" fill="#0D8A99" fillOpacity="0.30" stroke="#26D6E8" strokeOpacity="0.65" strokeWidth="1.5" />
            <path d="M170 184 L170 22 C184 10 208 12 226 34 L170 184 Z" fill="#0D8A99" fillOpacity="0.30" stroke="#26D6E8" strokeOpacity="0.65" strokeWidth="1.5" />
            <path d="M170 184 L226 34 C254 28 282 46 288 78 L170 184 Z" fill="#0D8A99" fillOpacity="0.26" stroke="#26D6E8" strokeOpacity="0.6" strokeWidth="1.5" />
            <path d="M170 184 L288 78 C316 84 330 112 320 142 L170 184 Z" fill="#0D8A99" fillOpacity="0.22" stroke="#26D6E8" strokeOpacity="0.55" strokeWidth="1.5" />
            <path d="M126 184 C126 158 145 140 170 140 C195 140 214 158 214 184 Z" fill="#0B192C" fillOpacity="0.45" />
          </svg>
        </div>

        {/* 6 tombol menu lingkaran penuh */}
        <nav aria-label="Navigasi Kerang Kipas HP" className="absolute inset-0">
          {NAV.map((n) => {
            const active = isActive(pathname, n.href);
            const Icon = n.icon;
            return (
              <Link
                key={n.key}
                href={n.href}
                prefetch={true}
                draggable={false}
                data-nav-mobile={n.key}
                aria-label={n.label}
                aria-current={active ? 'page' : undefined}
                tabIndex={fanOpen ? 0 : -1}
                onClick={() => setFanOpen(false)}
                style={{ '--fan-x': `${n.fanX}px`, '--fan-y': `${n.fanY}px` } as React.CSSProperties}
                className="fan-menu-item nav-item-mobile flex flex-col items-center gap-1 cursor-pointer focus:outline-none group"
              >
                <div
                  className={
                    active
                      ? 'fan-shell-petal is-active-shell w-[50px] h-[50px] rounded-full bg-cyanBrand text-white border-2 border-white shadow-[0_8px_22px_rgba(13,138,153,0.5)] flex flex-col items-center justify-center relative overflow-hidden transition-transform duration-200 group-active:scale-90'
                      : 'fan-shell-petal w-[50px] h-[50px] rounded-full bg-white text-slate-800 border-2 border-cyanBrand/60 flex flex-col items-center justify-center relative overflow-hidden transition-transform duration-200 group-active:scale-90'
                  }
                >
                  <Icon className="w-[19px] h-[19px] shrink-0 relative z-10" />
                </div>
                <span
                  className={
                    active
                      ? 'fan-shell-label is-active-shell-label px-2 py-0.5 rounded-full bg-cyanBrand text-white border border-white/80 shadow-sm text-[10px] font-extrabold leading-[1.3] whitespace-nowrap'
                      : 'fan-shell-label px-2 py-0.5 rounded-full bg-white/95 text-slate-900 border border-cyanBrand/55 shadow-sm text-[10px] font-bold leading-[1.3] whitespace-nowrap'
                  }
                >
                  {n.fanLabel}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Tombol kerang di tengah bawah layar */}
        <button
          type="button"
          id="mobileFanTrigger"
          onClick={() => setFanOpen((o) => !o)}
          aria-label={fanOpen ? 'Tutup Menu Kerang Kipas' : 'Buka Menu Kerang Kipas'}
          aria-expanded={fanOpen}
          className="relative z-10 w-[76px] h-[68px] flex items-center justify-center cursor-pointer focus:outline-none active:scale-95"
        >
          <svg viewBox="0 0 112 98" className="absolute inset-0 w-full h-full pointer-events-none" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M56 6 C46 6 39 12 37 18 C27 15 17 21 15 31 C6 35 3 47 9 57 L34 86 C41 93 48 95 56 95 C64 95 71 93 78 86 L103 57 C109 47 106 35 97 31 C95 21 85 15 75 18 C73 12 66 6 56 6 Z" fill="#FFFFFF" />
            <path d="M56 10 C47 10 41 15 39 22 C30 19 21 24 19 34 C11 37 8 47 13 56 L36 82 C42 89 49 91 56 91 C63 91 70 89 76 82 L99 56 C104 47 101 37 93 34 C91 24 82 19 73 22 C71 15 65 10 56 10 Z" fill="#0B192C" />
            <path d="M56 10 C47 10 41 15 39 22 C30 19 21 24 19 34 C11 37 8 47 13 56 L36 82 C42 89 49 91 56 91 C63 91 70 89 76 82 L99 56 C104 47 101 37 93 34 C91 24 82 19 73 22 C71 15 65 10 56 10 Z" fill="#0D8A99" fillOpacity="0.34" />
            <path d="M56 90 L39 22 M56 90 L20 35 M56 90 L73 22 M56 90 L92 35" stroke="#26D6E8" strokeOpacity="0.28" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="56" cy="54" r="22" fill="#0B192C" stroke="#26D6E8" strokeOpacity="0.65" strokeWidth="1.5" />
          </svg>
          <span id="mobileFanTriggerIcon" className="relative z-10 mt-1 flex items-center justify-center transition-transform duration-300">
            <TriggerIcon className="w-5 h-5 text-white" />
          </span>
        </button>
      </div>
    </>
  );
}

function DesktopNavLink({ item, active, collapsed }: { item: NavItem; active: boolean; collapsed: boolean }) {
  const Icon = item.icon;
  const layout = collapsed ? 'justify-center px-0' : 'gap-3.5 px-4';
  return (
    <Link
      href={item.href}
      prefetch={true}
      data-nav={item.key}
      title={item.label}
      aria-current={active ? 'page' : undefined}
      className={
        active
          ? `nav-item-desktop w-full flex items-center ${layout} py-3 rounded-xl text-[14px] font-bold bg-cyanBrand text-white transition-all duration-200 cursor-pointer`
          : `nav-item-desktop w-full flex items-center ${layout} py-3 rounded-xl text-[14px] font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-all duration-200 cursor-pointer`
      }
    >
      <Icon className="w-[18px] h-[18px] shrink-0" />
      {!collapsed && <span className="sidebar-text-label truncate">{item.label}</span>}
    </Link>
  );
}
