// 4 tingkatan Lencana Kerang Kipas — disalin dari BADGE_TIERS prototipe.
export interface BadgeTier {
  id: string;
  min: number;
  max: number;
  rangeLabel: string;
  title: string;
  colorName: string;
  shellTop: string;
  shellMid: string;
  shellDark: string;
  pearlColor: string;
  pillClass: string;
  description: string;
}

export const BADGE_TIERS: BadgeTier[] = [
  {
    id: 'tier-1', min: 20, max: 40, rangeLabel: '20–40 Poin', title: 'Penolong Pertama', colorName: 'Perunggu Terracotta',
    shellTop: '#E58A5C', shellMid: '#C95A2E', shellDark: '#8F3918', pearlColor: '#FFF3EB',
    pillClass: 'bg-coralBrand-soft border-coralBrand-border text-coralBrand-text',
    description: 'Langkah awal kepedulian civitas setelah berhasil membantu mengembalikan 1–2 barang.',
  },
  {
    id: 'tier-2', min: 41, max: 80, rangeLabel: '41–80 Poin', title: 'Sahabat Kampus', colorName: 'Perak Samudra',
    shellTop: '#CBD5E1', shellMid: '#7C8FA6', shellDark: '#475569', pearlColor: '#F1F5F9',
    pillClass: 'bg-slate-100 border-slate-300 text-slate-800',
    description: 'Diakui sebagai rekan terpercaya yang konsisten menjaga keamanan barang di lingkungan kampus.',
  },
  {
    id: 'tier-3', min: 81, max: 140, rangeLabel: '81–140 Poin', title: 'Penjaga Amanah', colorName: 'Teal-Cyan Samudra',
    shellTop: '#26D6E8', shellMid: '#0D8A99', shellDark: '#095E69', pearlColor: '#E3F6F8',
    pillClass: 'bg-cyanBrand-soft border-cyanBrand/35 text-cyanBrand-dark',
    description: 'Teladan kejujuran civitas yang telah membantu 5–7 pengembalian barang terverifikasi.',
  },
  {
    id: 'tier-4', min: 141, max: 200, rangeLabel: '141–200 Poin', title: 'Duta Kejujuran', colorName: 'Emas Mutiara',
    shellTop: '#FBBF24', shellMid: '#D97706', shellDark: '#92400E', pearlColor: '#FFFBEB',
    pillClass: 'bg-amber-50 border-amber-300 text-amber-800',
    description: 'Predikat kehormatan tertinggi SIKERANG atas dedikasi luar biasa menjaga amanah kampus.',
  },
];

export interface BadgeInfo {
  isStarter: boolean;
  tier: BadgeTier;
  nextTier: BadgeTier | null;
  activeTitle: string;
  activeRange: string;
}

export function getBadgeTierInfo(pts: number): BadgeInfo {
  if (pts < 20) {
    return { isStarter: true, tier: BADGE_TIERS[0], nextTier: BADGE_TIERS[0], activeTitle: 'Calon Penolong', activeRange: `${pts} Poin` };
  }
  let current = BADGE_TIERS[0];
  let next: BadgeTier | null = null;
  for (let i = 0; i < BADGE_TIERS.length; i++) {
    if (pts >= BADGE_TIERS[i].min) {
      current = BADGE_TIERS[i];
      next = BADGE_TIERS[i + 1] ?? null;
    }
  }
  return { isStarter: false, tier: current, nextTier: next, activeTitle: current.title, activeRange: current.rangeLabel };
}
