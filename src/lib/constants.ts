import type { Campus } from './types';

export const CATEGORIES = [
  { name: 'Elektronik', icon: 'laptop' },
  { name: 'Aksesoris', icon: 'watch' },
  { name: 'Pakaian', icon: 'shirt' },
  { name: 'Tas', icon: 'briefcase' },
  { name: 'Dompet', icon: 'wallet' },
  { name: 'Kartu Identitas', icon: 'id-card' },
  { name: 'Buku & Alat Tulis', icon: 'book-open' },
  { name: 'Kunci', icon: 'key-round' },
  { name: 'Dokumen', icon: 'file-text' },
  { name: 'Lainnya', icon: 'more-horizontal' },
] as const;

export const CATEGORY_NAMES = CATEGORIES.map((c) => c.name) as unknown as readonly [string, ...string[]];

export const CAMPUS_LABEL: Record<Campus, string> = {
  'Kampus 1': 'Kampus 1 (Jl. Kusumabangsa No. 9, Panjang Baru, Pekalongan)',
  'Kampus 2': 'Kampus 2 (Jl. Pahlawan Km. 5 Rowolaku, Kajen / Bojong)',
};
export const CAMPUS_SHORT: Record<Campus, string> = {
  'Kampus 1': 'Kampus 1 (Jl. Kusumabangsa)',
  'Kampus 2': 'Kampus 2 (Kajen / Bojong)',
};
export const CAMPUS_AREA: Record<Campus, string> = { 'Kampus 1': 'Panjang Baru', 'Kampus 2': 'Kajen / Bojong' };
export const CAMPUS_ADDRESS: Record<Campus, string> = {
  'Kampus 1': 'Jl. Kusumabangsa No. 9, Panjang Baru, Pekalongan',
  'Kampus 2': 'Jl. Pahlawan Km. 5 Rowolaku, Kajen',
};

export interface Building {
  name: string;
  pinX: number;
  pinY: number;
}

/** Gedung/zona bertingkat + koordinat pin pada denah (disalin 1:1 dari prototipe). */
export const CAMPUS_BUILDINGS: Record<Campus, Building[]> = {
  'Kampus 1': [
    { name: 'Rektorat', pinX: 398, pinY: 200 },
    { name: 'Gedung B', pinX: 514, pinY: 200 },
    { name: 'Gedung E', pinX: 628, pinY: 44 },
    { name: 'Gedung AKMA', pinX: 630, pinY: 200 },
    { name: 'Auditorium & Aula Utama', pinX: 182, pinY: 228 },
    { name: 'Musholla', pinX: 742, pinY: 84 },
    { name: 'UKM', pinX: 742, pinY: 188 },
    { name: 'Kantin', pinX: 398, pinY: 68 },
    { name: 'Area Parkir', pinX: 306, pinY: 68 },
    { name: 'Gerbang Kampus 1', pinX: 400, pinY: 452 },
  ],
  'Kampus 2': [
    { name: "Rumah Susun Ma'had Al-Jami'ah", pinX: 248, pinY: 56 },
    { name: 'Kantin & Koperasi', pinX: 490, pinY: 56 },
    { name: 'Perpustakaan Kampus', pinX: 732, pinY: 56 },
    { name: 'Gedung FTIK', pinX: 178, pinY: 158 },
    { name: 'Gedung Perkuliahan Terpadu (GPT)', pinX: 398, pinY: 158 },
    { name: 'Gedung FEBI', pinX: 568, pinY: 158 },
    { name: 'Gedung FASYA', pinX: 736, pinY: 158 },
    { name: 'Gedung FUAD', pinX: 192, pinY: 262 },
    { name: 'Gedung Student Centre (GSC)', pinX: 373, pinY: 262 },
    { name: 'Student Centre (UKM & Ormawa)', pinX: 554, pinY: 262 },
    { name: 'Masjid Kampus', pinX: 736, pinY: 262 },
    { name: 'Taman', pinX: 192, pinY: 366 },
    { name: 'Gedung Rektorat & GLT', pinX: 550, pinY: 366 },
    { name: 'Area Parkir Utama', pinX: 736, pinY: 366 },
  ],
};

export function findBuilding(campus: Campus, name: string): Building | undefined {
  return CAMPUS_BUILDINGS[campus]?.find((b) => b.name === name);
}

export const CAMPUS_EMAIL_DOMAINS = ['@mhs.uingusdur.ac.id', '@uingusdur.ac.id'];
export function isCampusEmail(email: string): boolean {
  const e = email.trim().toLowerCase();
  return CAMPUS_EMAIL_DOMAINS.some((d) => e.endsWith(d));
}

/** Satu-satunya akun yang memperoleh akses Panel Admin. */
export const ADMIN_EMAIL = 'moch.nazril.ilham24071@mhs.uingusdur.ac.id';
export function isAdminEmail(email: string): boolean {
  return email.trim().toLowerCase() === ADMIN_EMAIL;
}

export const VOUCHER_POINTS_COST = 200;
export const POINTS_PER_RETURN = 20;
