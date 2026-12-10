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

  // GANTI: unit/bagian kampus yang mengelola aplikasi ini (contoh: UPT TIPD, Kemahasiswaan, Biro AUAK)
  managerName: 'GANTI — nama unit pengelola SIKERANG',
  // GANTI: email resmi untuk pertanyaan, aduan, dan permintaan data pribadi
  contactEmail: 'GANTI-dengan-email-resmi@uingusdur.ac.id',
  // GANTI: nomor WhatsApp admin (format 08xx) — kosongkan ('') bila tidak ingin ditampilkan
  contactWhatsApp: '',
  // GANTI: lokasi layanan/pos pengaduan yang bisa dikunjungi pengguna
  contactPlace: 'GANTI — contoh: Pos Satpam / Ruang Kemahasiswaan, Kampus 2 Rowolaku, Kajen',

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
