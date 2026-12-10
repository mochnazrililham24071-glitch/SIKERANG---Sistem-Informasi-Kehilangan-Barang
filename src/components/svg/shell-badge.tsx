'use client';

import { useId } from 'react';
import type { BadgeTier } from '@/lib/badges';

const SHELL_PATH =
  'M60 6 C50 6 43 12 41 19 C30 16 19 22 17 33 C8 37 5 50 11 61 L37 92 C44 99 52 102 60 102 C68 102 76 99 83 92 L109 61 C115 50 112 37 103 33 C101 22 90 16 79 19 C77 12 70 6 60 6 Z';

/** Lencana Kerang Kipas berwarna sesuai tingkatan (terkunci → abu-abu transparan). */
export function ShellBadge({ tier, locked = false, className = 'w-12 h-11' }: { tier: BadgeTier; locked?: boolean; className?: string }) {
  const uid = useId().replace(/:/g, '');
  const top = locked ? '#94A3B8' : tier.shellTop;
  const mid = locked ? '#64748B' : tier.shellMid;
  const dark = locked ? '#475569' : tier.shellDark;
  const pearl = locked ? '#E2E8F0' : tier.pearlColor;
  return (
    <svg viewBox="0 0 120 106" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" opacity={locked ? 0.48 : undefined} aria-hidden="true">
      <defs>
        <linearGradient id={`g${uid}`} x1="20" y1="10" x2="100" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={top} />
          <stop offset="55%" stopColor={mid} />
          <stop offset="100%" stopColor={dark} />
        </linearGradient>
        <radialGradient id={`p${uid}`} cx="38%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor={pearl} />
          <stop offset="100%" stopColor={top} />
        </radialGradient>
      </defs>
      <path d={SHELL_PATH} fill={`url(#g${uid})`} />
      <path d="M60 100 L41 19 M60 100 L18 34 M60 100 L79 19 M60 100 L102 34 M60 100 L60 8" stroke="#FFFFFF" strokeOpacity="0.34" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="60" cy="60" r="16" fill="#0B192C" fillOpacity="0.22" />
      <circle cx="60" cy="59" r="12.5" fill={`url(#p${uid})`} stroke="#FFFFFF" strokeWidth="1.5" />
    </svg>
  );
}

/** Kerang kipas pada Kartu Anggota (beranda). */
export function MemberCardShell() {
  return (
    <svg viewBox="0 0 120 106" className="w-13 h-12 drop-shadow-xs" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="memberCardShellGrad" x1="20" y1="8" x2="100" y2="98" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#26D6E8" />
          <stop offset="55%" stopColor="#0D8A99" />
          <stop offset="100%" stopColor="#095E69" />
        </linearGradient>
        <radialGradient id="memberCardPearlGrad" cx="38%" cy="34%" r="65%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="60%" stopColor="#E3F6F8" />
          <stop offset="100%" stopColor="#67E8F9" />
        </radialGradient>
      </defs>
      <path d={SHELL_PATH} fill="url(#memberCardShellGrad)" />
      <path d="M60 100 L41 19 M60 100 L18 34 M60 100 L79 19 M60 100 L102 34 M60 100 L60 8" stroke="#FFFFFF" strokeOpacity="0.36" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="60" cy="59" r="18" fill="#0B192C" fillOpacity="0.24" />
      <circle cx="60" cy="58" r="14" fill="url(#memberCardPearlGrad)" stroke="#FFFFFF" strokeWidth="1.6" />
      <circle cx="55.5" cy="53.5" r="3" fill="#FFFFFF" fillOpacity="0.9" />
    </svg>
  );
}

/** Bingkai foto profil: Kerang Kipas Mutiara (satu warna teal-cyan). */
export function ProfileShellFrame() {
  return (
    <svg viewBox="0 0 120 106" className="absolute inset-0 w-full h-full pointer-events-none drop-shadow-sm transition-transform duration-300 group-hover:scale-105" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="profilShellGrad" x1="20" y1="10" x2="100" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#26D6E8" />
          <stop offset="50%" stopColor="#0D8A99" />
          <stop offset="100%" stopColor="#0A6E7A" />
        </linearGradient>
        <radialGradient id="profilPearlCore" cx="50%" cy="42%" r="55%">
          <stop offset="0%" stopColor="#15324B" />
          <stop offset="70%" stopColor="#0B192C" />
          <stop offset="100%" stopColor="#081220" />
        </radialGradient>
      </defs>
      <path d={SHELL_PATH} fill="url(#profilShellGrad)" />
      <path d="M60 100 L41 19 M60 100 L18 34 M60 100 L79 19 M60 100 L102 34 M60 100 L60 8" stroke="#FFFFFF" strokeOpacity="0.28" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="60" cy="56" r="29" fill="#E3F6F8" fillOpacity="0.95" />
      <circle cx="60" cy="56" r="25.5" fill="url(#profilPearlCore)" />
    </svg>
  );
}
