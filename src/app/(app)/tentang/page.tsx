import { Compass, Gift, LayoutGrid, MapPin, MessageSquare, Moon, ShieldCheck, Sparkles, type LucideIcon } from 'lucide-react';
import { SITE, hasPlaceholder } from '@/lib/site-config';
import { SikerangMark } from '@/components/svg/sikerang-mark';
import { InfoMain, InfoPageHeader } from '@/components/info-page';

export const metadata = { title: 'Tentang Aplikasi' };

const FEATURES: { Icon: LucideIcon; box: string; title: string; text: string }[] = [
  { Icon: LayoutGrid, box: 'bg-cyanBrand-soft text-cyanBrand-dark', title: 'Katalog & Filter 10 Kategori', text: 'Pencarian cepat berdasarkan nama barang, kawasan kampus, status kehilangan/temuan, dan 10 kategori barang.' },
  { Icon: MapPin, box: 'bg-cyanBrand-soft text-cyanBrand-dark', title: 'Denah Interaktif Kampus 1 & 2', text: 'Pemetaan visual seluruh gedung UIN Gus Dur lengkap dengan lokasi bertingkat 3 level hingga detail ruangan.' },
  { Icon: ShieldCheck, box: 'bg-coralBrand-soft text-coralBrand-orange', title: 'Verifikasi Ciri Rahasia', text: 'Detail rahasia barang disembunyikan dari publik dan hanya dicocokkan saat pemilik sah mengajukan klaim.' },
  { Icon: MessageSquare, box: 'bg-cyanBrand-soft text-cyanBrand-dark', title: 'Chat Real-Time Pelapor', text: 'Ruang percakapan langsung pada setiap barang untuk memudahkan koordinasi waktu dan titik serah terima.' },
  { Icon: Gift, box: 'bg-amber-50 text-amber-700', title: 'Poin Amanah & Voucher Kantin', text: 'Apresiasi +20 poin setiap pengembalian barang, 4 tingkatan Lencana Kerang Kipas, serta Voucher Makan Rp 10.000.' },
  { Icon: Moon, box: 'bg-slate-100 text-slate-800', title: 'Mode Gelap Anti-Silau & PWA', text: 'Tampilan nyaman di mata siang maupun malam, serta dapat dipasang ke layar utama HP Android & iOS.' },
];

export default function TentangPage() {
  return (
    <InfoMain>
      <InfoPageHeader crumb="Tentang Aplikasi" title="Tentang Aplikasi SIKERANG" />

      {/* Hero identitas */}
      <div className="bg-navyBanner rounded-2xl p-6 sm:p-7 text-white relative overflow-hidden border border-white/10">
        <div className="pointer-events-none absolute -right-12 -bottom-12 w-72 h-72 rounded-full bg-[#26D6E8]/15 blur-2xl" />
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-white/10 border border-white/15 p-2.5 flex items-center justify-center shrink-0">
            <SikerangMark />
          </div>
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-[#26D6E8]/20 text-[#67F3FF] text-[10.5px] font-extrabold uppercase tracking-wider">Versi {SITE.version} • PWA Ready</span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-slate-200 text-[10.5px] font-bold">UIN K.H. Abdurrahman Wahid Pekalongan</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">SIKERANG — Sistem Informasi Kehilangan Barang</h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-3xl">
              Platform digital terpadu yang dirancang khusus untuk memudahkan mahasiswa, dosen, tenaga kependidikan, serta tamu kampus <strong className="text-white">UIN Gus Dur Pekalongan</strong> dalam
              melaporkan barang hilang, mengumumkan barang temuan, memetakan lokasi kejadian, dan mengembalikan barang secara aman serta terverifikasi.
            </p>
          </div>
        </div>
      </div>

      {/* Latar belakang & filosofi logo */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-cardBorder p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-cyanBrand-soft text-cyanBrand-dark flex items-center justify-center shrink-0"><Compass className="w-5 h-5" /></div>
            <h3 className="text-base font-extrabold text-slate-900">Latar Belakang &amp; Misi Kampus Amanah</h3>
          </div>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            Di lingkungan kampus dengan mobilitas tinggi seperti <strong>Kampus 1 (Jl. Kusumabangsa)</strong> dan <strong>Kampus 2 (Kajen / Bojong)</strong>, informasi barang tertinggal sering kali tersebar di berbagai grup
            pesan sehingga sulit dilacak kembali oleh pemiliknya.
          </p>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            <strong>SIKERANG</strong> hadir menyatukan seluruh laporan kehilangan dan penemuan dalam satu katalog terpusat yang dilengkapi pemetaan gedung kampus, verifikasi ciri rahasia anti-klaim palsu, serta sistem
            apresiasi <strong>Poin Amanah</strong> untuk menumbuhkan budaya jujur dan saling tolong-menolong di kalangan civitas akademika.
          </p>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-cardBorder p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-coralBrand-soft text-coralBrand-orange flex items-center justify-center shrink-0"><Sparkles className="w-5 h-5" /></div>
            <h3 className="text-base font-extrabold text-slate-900">Filosofi Identitas SIKERANG</h3>
          </div>
          <ul className="space-y-2.5 text-xs text-slate-700 leading-relaxed">
            <li className="flex items-start gap-2"><span className="w-2 h-2 rounded-full bg-cyanBrand mt-1.5 shrink-0" /><span><strong>Cangkang Kerang Simetris:</strong> Melambangkan perlindungan amanah—menjaga barang titipan orang lain dengan penuh tanggung jawab layaknya kerang menjaga mutiara di dalamnya.</span></li>
            <li className="flex items-start gap-2"><span className="w-2 h-2 rounded-full bg-coralBrand-orange mt-1.5 shrink-0" /><span><strong>Perpaduan Cyan &amp; Coral:</strong> Warna Cyan mencerminkan ketenangan, transparansi, dan kepercayaan; sedangkan Coral melambangkan kepedulian cepat tanggap antar-mahasiswa.</span></li>
            <li className="flex items-start gap-2"><span className="w-2 h-2 rounded-full bg-slate-800 mt-1.5 shrink-0" /><span><strong>Pin Lokasi Bercahaya:</strong> Menegaskan akurasi titik lokasi penemuan dan titik serah terima di setiap gedung UIN Gus Dur.</span></li>
          </ul>
        </div>
      </div>

      {/* Fitur unggulan */}
      <section className="bg-white rounded-2xl border border-cardBorder p-5 sm:p-6 space-y-4">
        <div>
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900">Fitur Unggulan SIKERANG</h3>
          <p className="text-xs text-slate-600 mt-0.5">Dirancang responsif untuk browser desktop maupun dipasang langsung sebagai aplikasi HP (PWA).</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {FEATURES.map(({ Icon, box, title, text }) => (
            <div key={title} className="rounded-xl border border-cardBorder p-4 space-y-1.5">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${box}`}><Icon className="w-4 h-4" /></div>
              <h4 className="text-xs sm:text-sm font-extrabold text-slate-900">{title}</h4>
              <p className="text-xs text-slate-600 leading-relaxed">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Cakupan wilayah */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-cardBorder p-5 space-y-2">
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-cyanBrand-soft text-cyanBrand-dark text-[10.5px] font-extrabold uppercase">Kawasan Kampus 1</span>
          <h4 className="text-sm font-extrabold text-slate-900">Jl. Kusumabangsa No. 9, Panjang Baru, Pekalongan</h4>
          <p className="text-xs text-slate-600 leading-relaxed">Mencakup area Rektorat, Gedung B, Gedung E (Laboratorium), Gedung AKMA, Auditorium &amp; Aula Utama, Musholla, UKM, Kantin Kampus 1, Area Parkir, serta Gerbang Kampus 1.</p>
        </div>
        <div className="bg-white rounded-2xl border border-cardBorder p-5 space-y-2">
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-coralBrand-soft text-coralBrand-text text-[10.5px] font-extrabold uppercase">Kawasan Kampus 2</span>
          <h4 className="text-sm font-extrabold text-slate-900">Jl. Pahlawan Km. 5 Rowolaku, Kajen / Bojong</h4>
          <p className="text-xs text-slate-600 leading-relaxed">Mencakup Gedung Rektorat &amp; GLT, Gedung Perkuliahan Terpadu (GPT), FTIK, FEBI, FASYA, FUAD, Gedung Student Centre (GSC), Student Centre (UKM &amp; Ormawa), Perpustakaan Kampus, Masjid Kampus, Rumah Susun Ma&apos;had Al-Jami&apos;ah, Kantin &amp; Koperasi, Taman, dan Area Parkir Utama.</p>
        </div>
      </div>

      {/* Kontak pengelola (diatur di src/lib/site-config.ts) */}
      <section className="bg-white rounded-2xl border border-cardBorder p-5 sm:p-6 space-y-1.5 text-xs sm:text-[13px] text-slate-700">
        <h3 className="text-base font-extrabold text-slate-900 mb-1">Kontak Pengelola</h3>
        <p>Dikelola oleh <b>{SITE.managerName}</b></p>
        <p>Email: <b>{SITE.contactEmail}</b>{SITE.contactWhatsApp ? <> • WhatsApp: <b>{SITE.contactWhatsApp}</b></> : null}</p>
        <p>Layanan tatap muka: {SITE.contactPlace}</p>
        {(hasPlaceholder(SITE.managerName) || hasPlaceholder(SITE.contactEmail)) && (
          <p className="text-[11px] font-bold text-coralBrand-text">Catatan pengembang: data kontak belum diisi — ubah di src/lib/site-config.ts.</p>
        )}
      </section>
    </InfoMain>
  );
}
