/**
 * ============================================================================
 *  PUSAT PENGATURAN INFORMASI RESMI — UBAH DI SINI SAJA
 *  Semua nilai bertanda "GANTI" muncul di halaman /tentang & /kebijakan-privasi.
 *  Isi dengan data resmi pengelola SIKERANG sebelum aplikasi dipublikasikan.
 * ============================================================================
 */
export const SITE = {
  appName: 'SIKERANG',
  fullName: 'Sistem Informasi Kehilangan Barang',
  institution: 'UIN K.H. Abdurrahman Wahid Pekalongan (UIN Gus Dur)',

  managerName: 'Moch. Nazril Ilham',
  contactEmail: 'moch.nazril.ilham24071@mhs.uingusdur.ac.id',
  // GANTI: nomor WhatsApp admin (format 08xx) — kosongkan ('') bila tidak ingin ditampilkan
  contactWhatsApp: '',
  contactPlace: 'Pos Satpam / Ruang Kemahasiswaan, Kampus 2 Rowolaku, Kajen',

  campuses: [
    { name: 'Kampus 1', address: 'Jl. Kusumabangsa No. 9, Panjang Baru, Pekalongan' },
    { name: 'Kampus 2', address: 'Jl. Pahlawan Km. 5 Rowolaku, Kajen / Bojong' },
  ],

  version: '1.0.0',
  /** GANTI setiap kali kebijakan privasi direvisi */
  privacyLastUpdated: '9 Desember 2026',

  // Aturan poin & voucher (samakan dengan supabase/schema.sql bila diubah)
  pointsPerReturn: 20,
  voucherCostPoints: 200,
  voucherValueRupiah: 10000,
  voucherValidDays: 30,
} as const;

export const hasPlaceholder = (v: string) => v.startsWith('GANTI');
